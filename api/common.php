<?php
declare(strict_types=1);
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
function respond(array $data,int $code=200): never { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); echo json_encode($data,JSON_UNESCAPED_UNICODE); exit; }
function db(): PDO {
    $path=getenv('YUME_DB_PATH') ?: dirname(__DIR__).'/private-data/orders.sqlite';
    $dir=dirname($path); if(!is_dir($dir))mkdir($dir,0700,true);
    $pdo=new PDO('sqlite:'.$path,null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $pdo->exec('PRAGMA busy_timeout=5000');
    $pdo->exec('CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, token_hash TEXT NOT NULL, email_hash TEXT NOT NULL, phone_hash TEXT NOT NULL, address_hash TEXT, first_name TEXT NOT NULL, items TEXT NOT NULL, subtotal_cents INTEGER NOT NULL, discount_cents INTEGER NOT NULL, delivery_cents INTEGER NOT NULL, total_cents INTEGER NOT NULL, method TEXT, status TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL)');
    return $pdo;
}
function identitySecret(): string {
    $s=getenv('YUME_IDENTITY_SECRET');if($s && strlen($s)>=20)return $s;
    $path=dirname(__DIR__).'/private-data/.identity-secret';
    if(!is_file($path)){ $s=bin2hex(random_bytes(32)); if(file_put_contents($path,$s,LOCK_EX)===false) throw new RuntimeException('Secret cannot be saved'); chmod($path,0600); }
    return trim(file_get_contents($path));
}
function identityHash(string $v): string {return hash_hmac('sha256',strtolower(trim($v)),identitySecret());}
function getOrder(PDO $db,string $id): ?array {$stmt=$db->prepare('SELECT * FROM orders WHERE id=?');$stmt->execute([$id]);$o=$stmt->fetch(PDO::FETCH_ASSOC);return $o?:null;}
function authenticatedOrder(): array {
    $id=(string)($_REQUEST['order']??'');$token=(string)($_REQUEST['token']??'');
    if(!preg_match('/^YR[A-F0-9]{10}$/',$id)||!preg_match('/^[a-f0-9]{48}$/',$token))respond(['error'=>'Ongeldige bestelling'],400);
    $db=db();$order=getOrder($db,$id);
    if(!$order || !hash_equals($order['token_hash'],hash('sha256',$token))) respond(['error'=>'Bestelling niet gevonden'],404);
    return [$db,$order];
}
function statusText(string $state): string {
    return match($state){'simulated_paid'=>'Betaling gesimuleerd — geen geld afgeschreven','awaiting_selection'=>'Kies een betaalmethode',default=>'Bestelling wordt verwerkt'};
}
