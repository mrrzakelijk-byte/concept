<?php
declare(strict_types=1);require __DIR__.'/common.php';
try {
 if($_SERVER['REQUEST_METHOD']!=='POST')respond(['error'=>'Methode niet toegestaan'],405);
 $d=json_decode(file_get_contents('php://input'),true);if(!is_array($d))respond(['error'=>'Ongeldige aanvraag'],400);
 $email=trim(strtolower((string)($d['email']??'')));$phone=preg_replace('/[^0-9+]/','',(string)($d['phone']??''));
 if(!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($phone)<8)respond(['error'=>'Vul je e-mail en telefoonnummer in'],422);
 $postcode=strtoupper(preg_replace('/\s+/','',(string)($d['postal']??'')));
 $number=trim((string)($d['house_number']??''));$addition=trim((string)($d['addition']??''));
 $address=($d['delivery']??'')==='bezorgen' && preg_match('/^[1-9][0-9]{3}[A-Z]{2}$/',$postcode) && preg_match('/^\d+[A-Za-z]?$/',$number)?identityHash($postcode.'|'.$number.'|'.strtolower($addition)):null;
 $stmt=db()->prepare('SELECT status,discount_cents,created FROM orders WHERE email_hash=? OR phone_hash=? OR (address_hash IS NOT NULL AND address_hash=?)');$stmt->execute([identityHash($email),identityHash($phone),$address??'']);
 $eligible=true;foreach($stmt->fetchAll(PDO::FETCH_ASSOC) as $row){if($row['status']==='simulated_paid'||($row['status']==='awaiting_selection' && (int)$row['created']>time()-1800)){$eligible=false;break;}}
 respond(['eligible'=>$eligible]);
}catch(Throwable $e){error_log($e->getMessage());respond(['error'=>'Kortingcontrole niet beschikbaar'],503);}
