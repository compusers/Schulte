<?php
declare(strict_types=1);
require_once __DIR__.'/../server/validation.php';
function check(bool $ok,string $label):void { if(!$ok)throw new RuntimeException($label); }
$r=['id'=>'a','date'=>'2026-12-04T12:00:00.000Z','day'=>'2026-12-04','size'=>9,'mode'=>'math','score'=>81,'errors'=>3,'elapsed'=>78,'daily'=>null,'limit'=>90,'samples'=>[[0,200]],'misses'=>[[1,2]]];
check(cleanRow($r)===$r,'v3 record');
check(cleanRow(array_replace($r,['misses'=>[[1,4]]]))===null,'error total');
check(cleanRow(array_replace($r,['samples'=>[[0,200],[0,400]]]))===null,'duplicate position');
check(cleanRow(array_replace($r,['limit'=>13]))===null,'invalid time');
check(cleanRow(array_replace($r,['mode'=>'letters']))===null,'invalid size');
$legacy=['id'=>'legacy','date'=>$r['date'],'day'=>$r['day'],'size'=>5,'mode'=>'asc','score'=>25,'errors'=>0,'elapsed'=>18,'daily'=>null];
check(cleanRow($legacy)['limit']===25,'legacy limit');
echo "Validation checks passed\n";
