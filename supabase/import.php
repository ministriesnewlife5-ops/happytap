<?php
// Brings existing data into an empty Supabase database. Run it from a terminal, after schema.sql and private/supabase.json are in place:
//   php supabase/import.php private/ht.sqlite                                  the old SQLite database (needs pdo_sqlite)
//   php supabase/import.php private/backups/happytap-2026-12-31.jsonl.gz       a backup this site made
// Everything goes in as one transaction: if anything fails, nothing is changed.
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
ini_set('memory_limit','1G');
require dirname(__DIR__).'/public_html/ht.php';
ini_set('display_errors','1');
const TABLES=['users','docs','items','orders','profiles','hits','pics','bookings','mails','mq','meta']; // users first, the others point to it

$f=$argv[1]??'';
if($f===''||!is_file($f)){fwrite(STDERR,"Usage: php supabase/import.php <ht.sqlite or backup.jsonl.gz>\n");exit(1);}

// gives [table, row] one at a time
function source(string $f):Generator{
  if(str_ends_with($f,'.gz')){
    $z=gzopen($f,'rb');
    while(($l=gzgets($z))!==false){
      $x=json_decode($l,true,512,JSON_THROW_ON_ERROR);
      if(isset($x['end']))return;
      if(in_array($x['t'],TABLES,true))yield[$x['t'],$x['r']];
    }
    throw new Exception('The backup file is cut off: its last line is missing.');
  }
  $s=new PDO('sqlite:'.$f,null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
  $have=$s->query("SELECT name FROM sqlite_master WHERE type='table'")->fetchAll(PDO::FETCH_COLUMN);
  foreach(TABLES as $t)if(in_array($t,$have,true))foreach($s->query("SELECT * FROM $t") as $r)yield[$t,$r];
}

if((int)val('SELECT COUNT(*) FROM users')||(int)val('SELECT COUNT(*) FROM orders')){fwrite(STDERR,"This Supabase database already has users or orders. Import only into an empty one.\n");exit(1);}

$type=[];
foreach(q("SELECT table_name t,column_name c,data_type d FROM information_schema.columns WHERE table_schema='public'")->fetchAll() as $x)$type[$x['t']][$x['c']]=$x['d'];

$n=array_fill_keys(TABLES,0);
try{tx(function()use($f,$type,&$n){
  // no users yet, so these can only hold counters made by the first visits
  foreach(array_reverse(TABLES) as $t)q("DELETE FROM $t");
  foreach(source($f) as [$t,$r]){
    $r=array_intersect_key($r,$type[$t]);
    foreach($r as $c=>$v){
      if(in_array($type[$t][$c],['bigint','integer'],true))$r[$c]=(int)$v;
      elseif($v===null)$r[$c]='';
    }
    try{q("INSERT INTO $t(".implode(',',array_keys($r)).') VALUES('.implode(',',array_fill(0,count($r),'?')).')',array_values($r));}
    catch(PDOException $e){throw new Exception("$t, row ".js(array_map(fn($v)=>is_string($v)?mb_substr($v,0,60):$v,$r)).': '.$e->getMessage());}
    $n[$t]++;
  }
  // new rows must be numbered after the imported ones
  foreach(['users','mails','mq'] as $t)q("SELECT setval(pg_get_serial_sequence('public.$t','id'),(SELECT COALESCE(MAX(id),0)+1 FROM $t),false)");
});}catch(Throwable $e){fwrite(STDERR,"Nothing was imported. ".$e->getMessage()."\n");exit(1);}
foreach($n as $t=>$c)echo str_pad($t,10).$c."\n";
echo "Done. Copy the pictures too: public_html/u/, and private/secret and private/keys.json.\n";
