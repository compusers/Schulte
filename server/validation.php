<?php
declare(strict_types=1);

function dayValid(mixed $d): bool {
    return is_string($d) && preg_match('/\A(\d{4})-(\d{2})-(\d{2})\z/D', $d, $m)
        && checkdate((int)$m[2], (int)$m[3], (int)$m[1]);
}

function cleanRow(mixed $r): ?array {
    if (!is_array($r) || !isset($r['id'], $r['date'], $r['day'], $r['size'], $r['mode'], $r['score'], $r['errors'], $r['elapsed']) || !array_key_exists('daily', $r)) return null;
    if (!is_string($r['id']) || !preg_match('/\A[-a-zA-Z0-9_]{1,100}\z/D', $r['id']) ||
        !is_string($r['date']) || !preg_match('/\A\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z\z/D', $r['date']) ||
        strtotime($r['date']) === false || !dayValid($r['day'])) return null;

    $n = $r['size']; $mode = $r['mode']; $s = $r['score']; $e = $r['errors'];
    $t = $r['elapsed']; $daily = $r['daily']; $limit = $r['limit'] ?? 25;
    $modes = ['asc','desc','letters','mixed','gorbov','memory','math'];
    if (!is_int($n) || $n < 3 || $n > 9 || !in_array($mode, $modes, true) ||
        ($mode === 'letters' && $n > 5) || ($mode === 'mixed' && $n > 7) ||
        !is_int($limit) || !in_array($limit, [0,25,40,60,90,120], true) ||
        !is_int($s) || $s < 0 || $s > $n*$n || !is_int($e) || $e < 0 || $e > 100000 ||
        (!is_float($t) && !is_int($t)) || !is_finite((float)$t) || $t < 0 || $t > ($limit ?: 3600) ||
        ($s !== $n*$n && ($limit === 0 || $t != $limit)) ||
        ($daily !== null && (!dayValid($daily) || $daily > $r['day'] || $n !== 5 || $limit !== 25 || !in_array($mode,['asc','desc','letters'],true)))) return null;

    $samples = [];
    if (isset($r['samples'])) {
        if (!is_array($r['samples']) || !array_is_list($r['samples']) || count($r['samples']) > $s) return null;
        $seen = [];
        foreach ($r['samples'] as $v) {
            if (!is_array($v) || !array_is_list($v) || count($v) !== 2 ||
                !is_int($v[0]) || $v[0] < 0 || $v[0] >= $n*$n || isset($seen[$v[0]]) ||
                !is_int($v[1]) || $v[1] < 0 || $v[1] > 3600000) return null;
            $seen[$v[0]] = true; $samples[] = $v;
        }
    }
    $misses = [];
    if (isset($r['misses'])) {
        if (!is_array($r['misses']) || !array_is_list($r['misses']) || count($r['misses']) > $n*$n) return null;
        $seen = []; $count = 0;
        foreach ($r['misses'] as $v) {
            if (!is_array($v) || !array_is_list($v) || count($v) !== 2 ||
                !is_int($v[0]) || $v[0] < 0 || $v[0] >= $n*$n || isset($seen[$v[0]]) ||
                !is_int($v[1]) || $v[1] < 1 || $v[1] > $e || ($count += $v[1]) > $e) return null;
            $seen[$v[0]] = true; $misses[] = $v;
        }
    }
    return ['id'=>$r['id'],'date'=>$r['date'],'day'=>$r['day'],'size'=>$n,'mode'=>$mode,
        'score'=>$s,'errors'=>$e,'elapsed'=>$t,'daily'=>$daily,'limit'=>$limit,'samples'=>$samples,'misses'=>$misses];
}
