<?php
declare(strict_types=1);require __DIR__.'/common.php';
try {
 if($_SERVER['REQUEST_METHOD']!=='POST')respond(['error'=>'Methode niet toegestaan'],405);
 $d=json_decode(file_get_contents('php://input'),true);if(!is_array($d))respond(['error'=>'Ongeldige aanvraag'],400);
 $first=trim((string)($d['first']??''));$email=strtolower(trim((string)($d['email']??'')));
 $phone=preg_replace('/[^0-9+]/','',(string)($d['phone']??''));$type=($d['delivery']??'')==='afhalen'?'afhalen':'bezorgen';
 if(!$first||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($phone)<8||strlen($phone)>20)respond(['error'=>'Controleer je naam, e-mail en telefoonnummer'],422);
 $postcode=strtoupper(preg_replace('/\s+/','',(string)($d['postal']??'')));
 $street=trim((string)($d['street']??''));$number=trim((string)($d['house_number']??''));$city=trim((string)($d['city']??''));$addition=trim((string)($d['addition']??''));
 if($type==='bezorgen' && (!preg_match('/^[1-9][0-9]{3}[A-Z]{2}$/',$postcode)||!preg_match('/^\d+[A-Za-z]?$/',$number)||!$street||!$city))respond(['error'=>'Controleer je bezorgadres'],422);
 $prices=[1=>1450,2=>1350,3=>1400,4=>650,5=>350,6=>550];$clean=[];$subtotal=0;
 if(!is_array($d['items']??null)||count($d['items'])>30)respond(['error'=>'Winkelwagen ongeldig'],422);
 foreach($d['items'] as $item){if(!is_array($item))respond(['error'=>'Ongeldig product'],422);
  $id=filter_var($item['id']??null,FILTER_VALIDATE_INT);$qty=filter_var($item['aantal']??null,FILTER_VALIDATE_INT);
  if(!$id||!isset($prices[$id])||!$qty||$qty<1||$qty>30)respond(['error'=>'Controleer je winkelwagen'],422);
  $clean[]=['id'=>$id,'aantal'=>$qty];$subtotal+=$prices[$id]*$qty;
 }
 if(!$clean||$subtotal>150000)respond(['error'=>'Winkelwagen ongeldig'],422);
 $eh=identityHash($email);$ph=identityHash($phone);
 $ah=$type==='bezorgen'?identityHash($postcode.'|'.$number.'|'.strtolower($addition)):null;
 $db=db();$db->exec('BEGIN IMMEDIATE TRANSACTION');
 $q=$db->prepare("SELECT id FROM orders WHERE (email_hash=? OR phone_hash=? OR (address_hash IS NOT NULL AND address_hash=?)) AND (status='simulated_paid' OR (status='awaiting_selection' AND created > ?)) LIMIT 1");
 $q->execute([$eh,$ph,$ah??'',time()-1800]);$eligible=$q->fetchColumn()===false;
 $discount=$eligible?(int)round($subtotal*.15):0;$delivery=$type==='bezorgen'?250:0;$total=$subtotal-$discount+$delivery;
 $id='YR'.strtoupper(bin2hex(random_bytes(5)));$token=bin2hex(random_bytes(24));$now=time();
 $db->prepare('INSERT INTO orders (id,token_hash,email_hash,phone_hash,address_hash,first_name,items,subtotal_cents,discount_cents,delivery_cents,total_cents,status,created,updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')->execute([$id,hash('sha256',$token),$eh,$ph,$ah,$first,json_encode($clean),$subtotal,$discount,$delivery,$total,'awaiting_selection',$now,$now]);
 $db->commit();
 // local redirect relative to HTML checkout, never to an external payment gateway
 respond(['checkoutUrl'=>'betaalkeuze.html?'.http_build_query(['order'=>$id,'token'=>$token]),'order'=>$id,'token'=>$token,'total'=>$total/100,'discount'=>$discount/100]);
}catch(Throwable $e){if(isset($db)&&$db->inTransaction())$db->rollBack();error_log($e->getMessage());respond(['error'=>'Bestelling kon niet worden aangemaakt. Controleer PHP en SQLite.'],503);}
