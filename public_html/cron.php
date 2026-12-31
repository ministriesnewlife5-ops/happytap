<?php
// Started by the server every minute (Hostinger, Cron jobs). It sends the emails that wait in line and does the hourly jobs, also when nobody visits the site.
declare(strict_types=1);if(isset($_SERVER['REQUEST_METHOD'])){http_response_code(404);exit;}
$_SERVER['HTTP_HOST']=basename(dirname(__DIR__));require __DIR__.'/ht.php';
try{tick(45);}catch(Throwable $e){@file_put_contents(PRIV.'/errors.log',date('c ').'cron: '.$e->getMessage()."\n",FILE_APPEND);}
