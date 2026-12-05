<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function reply(int $code,array $data): never { http_response_code($code); echo json_encode($data,JSON_INVALID_UTF8_SUBSTITUTE|JSON_UNESCAPED_UNICODE); exit; }
function fail(int $code,string $message): never { reply($code,['ok'=>false,'error'=>$message]); }
$https=!empty($_SERVER['HTTPS'])&&strtolower((string)$_SERVER['HTTPS'])!=='off';
$dev=PHP_SAPI==='cli-server'&&getenv('SCHULTE_ALLOW_HTTP')==='1'&&in_array($_SERVER['REMOTE_ADDR']??'',['127.0.0.1','::1'],true);
if(!$https&&!$dev)fail(403,'Se requiere HTTPS.');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'){header('Allow: POST');fail(405,'Método no permitido.');}
if(getenv('SCHULTE_SYNC_ENABLED')!=='1')fail(503,'Sincronización remota deshabilitada.');
if(strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]))!=='application/json')fail(415,'Se requiere JSON.');
if(($_SERVER['HTTP_SEC_FETCH_SITE']??'')==='cross-site')fail(403,'Origen no permitido.');
$maxBytes=5*1024*1024;$maxRows=10000;$maxHistories=1000;$maxTotal=128*1024*1024;
if((int)($_SERVER['CONTENT_LENGTH']??0)>$maxBytes)fail(413,'Solicitud demasiado grande.');
$doc=realpath($_SERVER['DOCUMENT_ROOT']??'');$dir=getenv('SCHULTE_SYNC_DIR');
$real=$dir&&str_starts_with($dir,DIRECTORY_SEPARATOR)?realpath($dir):false;
if($doc===false||$real===false||$real===$doc||str_starts_with($real,$doc.DIRECTORY_SEPARATOR)||!is_dir($real)||!is_writable($real)||(fileperms($real)&0077)!==0)fail(503,'Almacenamiento privado no configurado.');
umask(0077);
function atomicWrite(string $path,string $data):void {
 $tmp=tempnam(dirname($path),'schulte-');if($tmp===false)fail(503,'Almacenamiento no disponible.');
 @chmod($tmp,0600);
 if(file_put_contents($tmp,$data)!==strlen($data)||!@rename($tmp,$path)){@unlink($tmp);fail(503,'No se pudo guardar.');}
}
function safeFile(string $p):bool {return !is_link($p)&&is_file($p);}
function eventLog(string $dir,string $event):void {
 $path=$dir.'/security.log';
 if(is_link($path))return;
 $line=gmdate('c').' '.$event."\n";
 if(is_file($path)&&filesize($path)>=262144){@rename($path,$dir.'/security.previous.log');}
 @file_put_contents($path,$line,FILE_APPEND);
}
$lockPath=$real.'/service.lock';
if(is_link($lockPath))fail(503,'Almacenamiento no disponible.');
$lock=@fopen($lockPath,'c');if(!$lock||!flock($lock,LOCK_EX|LOCK_NB))fail(503,'Servicio ocupado; vuelve a intentar.');
// One fixed lock covers quota, rate, rotation and writes; no file per attempted credential.
$ratePath=$real.'/rate.json';$window=intdiv(time(),60);
$rate=['window'=>$window,'total'=>0,'ips'=>[]];
if(is_link($ratePath))fail(503,'Almacenamiento no disponible.');
if(safeFile($ratePath)){
 if(filesize($ratePath)>65536)fail(503,'Control de solicitudes no disponible.');
 $prior=json_decode((string)file_get_contents($ratePath),true);
 if(!is_array($prior))fail(503,'Control de solicitudes no disponible.');
 if(($prior['window']??null)===$window)$rate=$prior;
}
$ip=hash('sha256',$_SERVER['REMOTE_ADDR']??'unknown');
if(($rate['total']??0)>=120||($rate['ips'][$ip]??0)>=12){header('Retry-After: '.(60-time()%60));fail(429,'Límite de solicitudes alcanzado.');}
$rate['total']++;$rate['ips'][$ip]=($rate['ips'][$ip]??0)+1;
atomicWrite($ratePath,json_encode($rate,JSON_THROW_ON_ERROR));
$raw=file_get_contents('php://input',false,null,0,$maxBytes+1);
if($raw===false||strlen($raw)>$maxBytes)fail(413,'Solicitud demasiado grande.');
$data=json_decode($raw,true,32);$action=$data['action']??null;
if(!is_array($data)||!in_array($action,['register','merge','delete','rotate'],true))fail(400,'Solicitud inválida.');
$auth=$_SERVER['HTTP_AUTHORIZATION']??$_SERVER['REDIRECT_HTTP_AUTHORIZATION']??'';
$key=null;$path=null;
if($action!=='register'){
 if(!preg_match('/\ABearer ([a-f0-9]{64})\z/D',$auth,$m))fail(401,'Clave no válida.');
 $key=$m[1];$path=$real.'/'.hash('sha256',$key).'.json';
 if(!safeFile($path))fail(404,'Historial no disponible.'); 
}
function dayValid(mixed $d):bool {return is_string($d)&&preg_match('/\A(\d{4})-(\d{2})-(\d{2})\z/D',$d,$m)&&checkdate((int)$m[2],(int)$m[3],(int)$m[1]);}
function cleanRow(mixed $r):?array {
 if(!is_array($r)||!isset($r['id'],$r['date'],$r['day'],$r['size'],$r['mode'],$r['score'],$r['errors'],$r['elapsed'])||!array_key_exists('daily',$r))return null;
 if(!is_string($r['id'])||!preg_match('/\A[-a-zA-Z0-9_]{1,100}\z/D',$r['id'])||!is_string($r['date'])||!preg_match('/\A\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z\z/D',$r['date'])||strtotime($r['date'])===false||!dayValid($r['day']))return null;
 $n=$r['size'];$mode=$r['mode'];$s=$r['score'];$e=$r['errors'];$t=$r['elapsed'];$daily=$r['daily'];
 if(!is_int($n)||$n<3||$n>7||!in_array($mode,['asc','desc','letters'],true)||($mode==='letters'&&$n>5)||!is_int($s)||$s<0||$s>$n*$n||!is_int($e)||$e<0||$e>100000||(!is_float($t)&&!is_int($t))||!is_finite((float)$t)||$t<0||$t>25||($s!==$n*$n&&$t!=25)||($daily!==null&&($daily!==$r['day']||$n!==5)))return null;
 return ['id'=>$r['id'],'date'=>$r['date'],'day'=>$r['day'],'size'=>$n,'mode'=>$mode,'score'=>$s,'errors'=>$e,'elapsed'=>$t,'daily'=>$daily];
}

$incoming=[];
if($action==='merge'){
 if(!isset($data['rows'])||!is_array($data['rows'])||!array_is_list($data['rows'])||count($data['rows'])>$maxRows)fail(400,'Historial inválido.');
 foreach($data['rows'] as $r){$v=cleanRow($r);if($v===null)fail(422,'Una partida contiene datos inválidos.');$incoming[]=$v;}
}
if($action==='delete'){if(!@unlink($path))fail(503,'No se pudo borrar.');eventLog($real,'delete');reply(200,['ok'=>true]);}
$ttl=(int)(getenv('SCHULTE_SYNC_TTL_DAYS')?:0);$ttl=max(0,min(3650,$ttl));
$count=0;$total=0;
foreach(new DirectoryIterator($real) as $file){
 if($file->isDot()||!preg_match('/\A[a-f0-9]{64}\.json\z/D',$file->getFilename()))continue;
 if($file->isLink()||!$file->isFile())fail(503,'Almacenamiento no disponible.');
 if($ttl>0&&$file->getMTime()<time()-86400*$ttl&&$file->getPathname()!==$path){if(!@unlink($file->getPathname()))fail(503,'No se pudo aplicar la retención.');continue;}
 $count++;$total+=$file->getSize();
 // Bound the scan even if an older release left excessive data.
 if($count>$maxHistories||$total>$maxTotal)fail(507,'Cuota global alcanzada; requiere mantenimiento.');
}
if($path!==null&&$ttl>0&&filemtime($path)<time()-86400*$ttl){if(!@unlink($path))fail(503,'No se pudo aplicar la retención.');fail(404,'Historial no disponible.');}
function newCredential(string $dir):array {
 do{$key=bin2hex(random_bytes(32));$p=$dir.'/'.hash('sha256',$key).'.json';}while(file_exists($p)||is_link($p));return [$key,$p];
}
if($action==='register'){
 if(getenv('SCHULTE_SYNC_REGISTER')!=='1')fail(403,'Alta de historiales deshabilitada.');
 if($count>=$maxHistories||$total+2>$maxTotal)fail(507,'Cuota global alcanzada.');
 [$new,$target]=newCredential($real);atomicWrite($target,'[]');eventLog($real,'register');reply(201,['ok'=>true,'key'=>$new]);
}
if($action==='rotate'){
 [$new,$target]=newCredential($real);if(!@rename($path,$target))fail(503,'No se pudo rotar la clave.');
 eventLog($real,'rotate');reply(200,['ok'=>true,'key'=>$new]);
}
$size=filesize($path);if($size>$maxBytes)fail(503,'Historial remoto demasiado grande.');
$saved=json_decode((string)file_get_contents($path),true);
if(!is_array($saved)||!array_is_list($saved))fail(503,'Historial remoto no legible.');
$map=[];foreach($saved as $r){$v=cleanRow($r);if($v!==null)$map[$v['id']]=$v;}
foreach($incoming as $r){if(!isset($map[$r['id']]))$map[$r['id']]=$r;}
$rows=array_values($map);usort($rows,fn($a,$b)=>strcmp($a['date'],$b['date'])?:strcmp($a['id'],$b['id']));$rows=array_slice($rows,-$maxRows);
$json=json_encode($rows,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
if(strlen($json)>$maxBytes||$total-$size+strlen($json)>$maxTotal)fail(507,'Cuota de almacenamiento alcanzada.');
atomicWrite($path,$json);eventLog($real,'merge');reply(200,['ok'=>true,'rows'=>$rows,'verified'=>false]);
