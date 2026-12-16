<?php
declare(strict_types=1);require __DIR__.'/common.php';
try {[$db,$order]=authenticatedOrder();respond(['number'=>$order['id'],'status'=>$order['status'],'statusText'=>statusText($order['status']),'total'=>$order['total_cents']/100,'discount'=>$order['discount_cents']/100,'method'=>$order['method'],'items'=>json_decode($order['items'],true)]);}
catch(Throwable $e){error_log($e->getMessage());respond(['error'=>'Statuscontrole tijdelijk niet beschikbaar'],503);}
