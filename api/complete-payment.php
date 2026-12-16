<?php
declare(strict_types=1);require __DIR__.'/common.php';
try {
 if($_SERVER['REQUEST_METHOD']!=='POST')respond(['error'=>'Methode niet toegestaan'],405);
 $data=json_decode(file_get_contents('php://input'),true);if(!is_array($data))respond(['error'=>'Ongeldige aanvraag'],400);
 $_REQUEST['order']=$data['order']??'';$_REQUEST['token']=$data['token']??'';
 [$db,$order]=authenticatedOrder();
 $methods=['iDEAL','PayPal','Visa','Mastercard','Bancontact','American Express','Apple Pay','Google Pay','Bankoverschrijving','Contant'];
 $method=(string)($data['method']??'');if(!in_array($method,$methods,true))respond(['error'=>'Kies een betaalmethode'],422);
 if($order['status']==='awaiting_selection'){
  $stmt=$db->prepare("UPDATE orders SET status='simulated_paid',method=?,updated=? WHERE id=? AND status='awaiting_selection'");$stmt->execute([$method,time(),$order['id']]);
 }
 respond(['ok'=>true,'status'=>'simulated_paid','method'=>$method,'message'=>'De betaling is gesimuleerd. Er is geen geld afgeschreven.']);
}catch(Throwable $e){error_log($e->getMessage());respond(['error'=>'Betalingssimulatie tijdelijk niet beschikbaar'],503);}
