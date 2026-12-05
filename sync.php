<?php
declare(strict_types=1);
// Optional server-side history synchronization. A random 256-bit bearer key is the credential.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function reply(int $code, array $data): never { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE); exit; }
function fail(int $code,string $message): never { reply($code,['ok'=>false,'error'=>$message]); }
$https = !empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off';
$dev = PHP_SAPI === 'cli-server' && getenv('SCHULTE_ALLOW_HTTP') === '1' && in_array($_SERVER['REMOTE_ADDR']??'', ['127.0.0.1','::1'],true);
if (!$https && !$dev) fail(403,'Se requiere HTTPS.');
if (($_SERVER['REQUEST_METHOD']??'') !== 'POST') {header('Allow: POST');fail(405,'Método no permitido.');}
$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
if (!preg_match('/\ABearer ([a-f0-9]{64})\z/D',$auth,$m)) fail(401,'Clave no válida.');
$maxBytes=5*1024*1024;$maxRows=10000;
if ((int)($_SERVER['CONTENT_LENGTH']??0)>$maxBytes) fail(413,'Solicitud demasiado grande.');
$raw=file_get_contents('php://input',false,null,0,$maxBytes+1);if($raw===false||strlen($raw)>$maxBytes)fail(413,'Solicitud demasiado grande.');
$data=json_decode($raw,true,32);if(!is_array($data)||!in_array($data['action']??'', ['merge','delete'],true))fail(400,'Solicitud inválida.');
function dayValid(mixed $d):bool {return is_string($d)&&preg_match('/\A(\d{4})-(\d{2})-(\d{2})\z/D',$d,$m)&&checkdate((int)$m[2],(int)$m[3],(int)$m[1]);}
function cleanRow(mixed $r):?array {
 if(!is_array($r)||!isset($r['id'],$r['date'],$r['day'],$r['size'],$r['mode'],$r['score'],$r['errors'],$r['elapsed'])||!array_key_exists('daily',$r))return null;
 if(!is_string($r['id'])||!preg_match('/\A[-a-zA-Z0-9_]{1,100}\z/D',$r['id'])||!is_string($r['date'])||!preg_match('/\A\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z\z/D',$r['date'])||strtotime($r['date'])===false||!dayValid($r['day']))return null;
 $n=$r['size'];$mode=$r['mode'];$s=$r['score'];$e=$r['errors'];$t=$r['elapsed'];$daily=$r['daily'];
 if(!is_int($n)||$n<3||$n>7||!in_array($mode,['asc','desc','letters'],true)||($mode==='letters'&&$n>5)||!is_int($s)||$s<0||$s>$n*$n||!is_int($e)||$e<0||$e>100000||(!is_float($t)&&!is_int($t))||!is_finite((float)$t)||$t<0||$t>25||($s!==$n*$n&&$t!=25)||($daily!==null&&($daily!==$r['day']||$n!==5)))return null;
 return ['id'=>$r['id'],'date'=>$r['date'],'day'=>$r['day'],'size'=>$n,'mode'=>$mode,'score'=>$s,'errors'=>$e,'elapsed'=>$t,'daily'=>$daily];
}
$incoming=[];if($data['action']==='merge'){if(!isset($data['rows'])||!is_array($data['rows'])||!array_is_list($data['rows'])||count($data['rows'])>$maxRows)fail(400,'Historial inválido o demasiado grande.');foreach($data['rows'] as $r){$v=cleanRow($r);if($v===null)fail(422,'Una partida contiene datos inválidos.');$incoming[]=$v;}}
// Keep all files outside the document root. Configure an absolute private path if necessary.
$doc=realpath($_SERVER['DOCUMENT_ROOT']??'');if($doc===false)fail(500,'Raíz web no disponible.');
$dir=getenv('SCHULTE_SYNC_DIR')?:dirname($doc).DIRECTORY_SEPARATOR.'schulte-private';
if(!is_dir($dir)&&!@mkdir($dir,0700,true)&&!is_dir($dir))fail(503,'Almacenamiento privado no disponible.');
$real=realpath($dir);if($real===false||$real===$doc||str_starts_with($real,$doc.DIRECTORY_SEPARATOR)||!is_writable($real))fail(503,'Configura una carpeta privada fuera de la raíz web.');
$hash=hash('sha256',$m[1]);$path=$real.DIRECTORY_SEPARATOR.$hash.'.json';$lockPath=$real.DIRECTORY_SEPARATOR.$hash.'.lock';
$lock=@fopen($lockPath,'c');if(!$lock||!flock($lock,LOCK_EX))fail(503,'No se pudo bloquear el historial.');@chmod($lockPath,0600);
if($data['action']==='delete'){if(is_file($path)&&!@unlink($path))fail(503,'No se pudo borrar.');flock($lock,LOCK_UN);fclose($lock);reply(200,['ok'=>true]);}
$map=[];if(is_file($path)){if(filesize($path)>$maxBytes)fail(503,'Historial remoto demasiado grande.');$saved=json_decode((string)file_get_contents($path),true);if(!is_array($saved)||!array_is_list($saved))fail(503,'Historial remoto no legible.');foreach($saved as $r){$v=cleanRow($r);if($v!==null)$map[$v['id']]=$v;}}
foreach($incoming as $r){if(!isset($map[$r['id']]))$map[$r['id']]=$r;}$rows=array_values($map);usort($rows,fn($a,$b)=>strcmp($a['date'],$b['date'])?:strcmp($a['id'],$b['id']));$rows=array_slice($rows,-$maxRows);
$json=json_encode($rows,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);$tmp=tempnam($real,'schulte-');if(!$tmp)fail(503,'No se pudo preparar el historial.');@chmod($tmp,0600);if(file_put_contents($tmp,$json)!==strlen($json)||!@rename($tmp,$path)){@unlink($tmp);fail(503,'No se pudo guardar el historial.');}
flock($lock,LOCK_UN);fclose($lock);reply(200,['ok'=>true,'rows'=>$rows]);
