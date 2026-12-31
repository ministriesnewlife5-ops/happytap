<?php
// How the automatic emails look. The words come from cat.php or from the Emails page in the admin panel; this file only dresses them.
// The picture on top is drawn here from ready layers (em/), with the customer's own card and profile laid between them.
declare(strict_types=1);
// true: everyone gets the designed emails. false: only our own addresses, everyone else the plain email.
const ARTON=true;
const INKC='#14160F';const CO=['lime'=>'#C3E86D','orange'=>'#FF9A4D','blue'=>'#8FC1FF','pink'=>'#FF9EBB','peach'=>'#FFB8A6','yellow'=>'#FFC72C','violet'=>'#CDBBFF','teal'=>'#9ADBD2'];
const GEO=['order_h'=>['h'=>336,'card'=>[100,44,400,-6],'at'=>[[0,0],[850,394]],'bg'=>'#C3E86D'],'print_h'=>['h'=>316,'card'=>[114,50,372,0],'clip'=>100,'at'=>[[0,0],[120,56]],'bg'=>'#FF9A4D'],'ship_h'=>['h'=>352,'card'=>[158,24,320,4],'label'=>[272,226,216],'at'=>[[0,0],[30,192]],'bg'=>'#8FC1FF'],'deliv_h'=>['h'=>390,'card'=>[158,22,270,-5],'prof'=>[195,105,210],'at'=>[[0,0],[246,13]],'bg'=>'#FF9EBB'],'co_h'=>['h'=>356,'card'=>[150,70,340,11],'count'=>[98,276],'at'=>[[0,0],[78,434]],'bg'=>'#CDBBFF'],'refund_h'=>['h'=>300,'card'=>[120,40,360,-4],'at'=>[[0,0],[224,55]],'bg'=>'#9ADBD2'],'order_v'=>['h'=>336,'card'=>[204,20,190,-6],'at'=>[[0,0],[726,410]],'bg'=>'#C3E86D'],'print_v'=>['h'=>344,'card'=>[195,-14,210,0],'clip'=>100,'at'=>[[0,0],[120,56]],'bg'=>'#FF9A4D'],'ship_v'=>['h'=>352,'card'=>[222,4,176,5],'label'=>[272,226,216],'at'=>[[0,0],[30,192]],'bg'=>'#8FC1FF'],'deliv_v'=>['h'=>390,'card'=>[120,24,150,-8],'prof'=>[195,105,210],'at'=>[[0,0],[159,24]],'bg'=>'#FF9EBB'],'co_v'=>['h'=>356,'card'=>[212,34,186,10],'count'=>[98,276],'at'=>[[0,0],[78,434]],'bg'=>'#CDBBFF'],'refund_v'=>['h'=>300,'card'=>[210,16,176,-4],'at'=>[[0,0],[400,20]],'bg'=>'#9ADBD2'],'live'=>['h'=>360,'prof'=>[175,35,250],'pill'=>[74,282,452,54],'at'=>[[0,0],[132,548]],'bg'=>'#FFC72C'],'page'=>['h'=>330,'prof'=>[175,35,250],'at'=>[[0,0]],'bg'=>'#FFC72C'],'box'=>['h'=>290,'label'=>[272,154,216],'at'=>[[0,0]],'bg'=>'#C3E86D']];
// kind => scene (or i_icon), colour, headline (| starts a new line), step 0 to 3, words at the top right, button, where the button goes
const ART=[
'welcome'=>['i_user','yellow','Welcome to|HappyTap',null,'Your account','Open my account','#my'],
'signin_help'=>['i_key','peach','How to|sign in',null,'Sign in','Sign in','#my'],
'code'=>['code','peach','Your sign-in code',null,'Sign in','',''],
'emp_login'=>['page','yellow','Your card is|being made',null,'','See my profile',''],
'order'=>['order','lime','Order|confirmed',0,'','See my order','T'],
'processing'=>['order','lime','In the queue|to print',0,'','See my order','T'],
'printing'=>['print','orange','Your card is|being printed',1,'','See my order','T'],
'shipped'=>['ship','blue','Your card is|on its way',2,'','Track my parcel','T'],
'out'=>['ship','blue','Your card|arrives today',2,'','Track my parcel','T'],
'delivered'=>['deliv','pink','Your card|has arrived',3,'','Open my profile','P'],
'cancelled'=>['refund','teal','Your order|is cancelled',null,'','See my order','T'],
'co_received'=>['co','violet','We have your|team order',0,'','See my order','#my'],
'co_approved'=>['co','violet','Your team order|is approved',1,'','See the bill','#my'],
'co_shipped'=>['ship','blue','Your cards are|on their way',2,'','See my order','#my'],
'co_delivered'=>['deliv','pink','Your cards|have arrived',3,'','Open my dashboard','#my'],
'co_remind'=>['i_bill','violet','Your bill|is due soon',null,'','See the bill','#my'],
'co_paid'=>['i_tick','violet','Payment|received',null,'','See my orders','#my'],
'order_shop'=>['box','lime','Order|confirmed',0,'','Follow my order','T'],
'order_hand'=>['box','lime','Your order|is placed',0,'','Follow my order','T'],
'gift_code'=>['i_gift','pink','Your gift card|is ready',null,'Gift card','See my gift card',''],
'book_new'=>['i_cal','teal','You have a|new booking',null,'Bookings','Open my bookings','#my'],
'book_moved'=>['i_cal','teal','A booking|has moved',null,'Bookings','Open my bookings','#my'],
'book_gone'=>['i_calx','teal','A booking|is cancelled',null,'Bookings','Open my bookings','#my'],
'book_ok'=>['i_calok','teal','You are|booked',null,'Booking','Change or cancel',''],
'book_wait'=>['i_cal','teal','Your request|has gone',null,'Booking','Change or cancel',''],
'book_no'=>['i_calx','teal','That time|is taken',null,'Booking','Choose another time',''],
'book_remind'=>['i_bell','teal','See you|tomorrow',null,'Booking','Change or cancel',''],
'addon_paid'=>['i_tick','yellow','Bookings|are on',null,'Add-ons','Set my hours','#my'],
'addon_due'=>['i_bell','yellow','Keep your|bookings on',null,'Add-ons','Keep it on','#my'],
'addon_end'=>['i_pause','yellow','Bookings|have ended',null,'Add-ons','Bring it back','#my'],
'lead_new'=>['i_user','yellow','You have a|new lead',null,'My HappyTap','See all my leads','#my'],
'enq_new'=>['i_chat','yellow','You have a|new message',null,'My HappyTap','Open My HappyTap','#my'],
'appt_new'=>['i_cal','yellow','Someone wants|to meet you',null,'My HappyTap','Confirm or decline','#my'],
'plan_start'=>['live','yellow','Your page|is live',null,'Free profile','Open my page','P'],
'plan_ending'=>['live','yellow','Your free days|end soon',null,'Your profile','Keep my page','#my'],
'plan_ended'=>['i_pause','yellow','Your page|is resting',null,'Your profile','Bring it back','#my'],
'plan_lock'=>['i_pause','peach','Your page|is locked',null,'Your profile','Open it again','#my'],
'plan_wipe'=>['i_bell','peach','Your page will|be deleted',null,'Your profile','Keep my page','#my'],
'plan_gone'=>['i_user','yellow','Your free page|is deleted',null,'Free profile','Make a new page','#home'],
'plan_due'=>['live','yellow','Time to renew|your page',null,'Your profile','Renew my page','#my'],
'plan_paid'=>['live','yellow','Your page|is paid',null,'Your profile','Open my page','P'],
'card_paused'=>['i_pause','peach','Your card|is paused',null,'Your card','Resume my card','#my'],
'design_asked'=>['i_pen','violet','We have your|design request',null,'Design','Open My HappyTap','#my'],
'design_mock'=>['i_pen','violet','Your mock-up|is ready',null,'Design','Check my mock-up','#my'],
'ret_ok'=>['i_back','teal','We accepted|your request',null,'','See my order','T'],
'ret_no'=>['i_back','teal','About your|request',null,'','See my order','T'],
'ret_refund'=>['refund','teal','Your refund|is on its way',null,'','See my order','T'],
'cart_rem'=>['i_cart','lime','Your cart is|still here',null,'Your cart','Finish my order',''],
'pay_fail'=>['i_cart','peach','Your payment did|not go through',null,'Your cart','Try again',''],
'near1'=>['live','yellow','Three quick|things to do',null,'Free profile','Open my page',''],
'near2'=>['deliv','pink','One tap opens|your page',null,'HappyTap cards','Choose my card',''],
'near3'=>['live','yellow','Who opened|your page?',null,'Your profile','See my numbers',''],
'staff_invite'=>['i_user','violet','You are on|the team',null,'HappyTap admin','Open the admin panel','admin'],
'low_stock'=>['i_stock','orange','Stock is|running low',null,'HappyTap admin','Open Products','admin'],
'design_ok'=>['i_pen','violet','A design|is approved',null,'HappyTap admin','Open the admin panel','admin'],
'ret_asked'=>['i_back','teal','A customer|has a problem',null,'HappyTap admin','Open Returns','admin'],
];
const STEPS=['Ordered','Printing','On the way','Delivered'];
const EMB=__DIR__.'/em/';

// ---------- the customer's own pictures ----------
// the browser sends its drawing of the card with an order and of the profile when it is saved; both are redrawn by pic() before they are kept
function mpkeep(int $uid,$mp,string $no=''):void{if(!is_object($mp))return;try{$c=pic($mp->card??'',1024);$f=pic($mp->prof??'',1290);if(!str_starts_with((string)($mp->card??''),'data:'))$c='';if(!str_starts_with((string)($mp->prof??''),'data:'))$f='';if($c===''&&$f==='')return;
  $M=doc('u'.$uid,'mpic',new stdClass);if($c!==''){$M->card=$c;if($no!==''){if(!is_object($M->o??null))$M->o=new stdClass;$M->o->$no=$c;if(count((array)$M->o)>60)$M->o=(object)array_slice((array)$M->o,-60,null,true);}}if($f!=='')$M->prof=$f;putdoc('u'.$uid,'mpic',$M);}catch(Throwable $e){@file_put_contents(PRIV.'/errors.log',date('c ').'mail picture: '.$e->getMessage()."\n",FILE_APPEND);}}
// whose email is it: the order, else the address
function mwhose(string $to,array $v,int $uid):array{if(isset($GLOBALS['MTEST']))return $GLOBALS['MTEST'];$no=(string)($v['order']??'');$o=null;if($no!==''){if($r=row('SELECT uid,v FROM orders WHERE no=?',[$no])){if($uid&&$uid!==(int)$r['uid'])$no='';else{$uid=(int)$r['uid'];$o=un($r['v']);}}elseif(!$uid)foreach(q("SELECT scope,v FROM docs WHERE k='team'")->fetchAll() as $x)if(str_contains($x['v'],'"'.$no.'"')){$uid=(int)substr($x['scope'],1);break;}}
  if(!$uid)$uid=(int)val('SELECT id FROM users WHERE email=?',[$to]);$M=$uid?doc('u'.$uid,'mpic',new stdClass):new stdClass;$p=$uid?row("SELECT slug,v FROM profiles WHERE uid=? AND kind='me'",[$uid]):null;
  return['uid'=>$uid,'o'=>$o,'card'=>(string)($no!==''?($M->o->$no??($o||!isset($M->o)?($M->card??''):'')):($M->card??'')),'prof'=>(string)($M->prof??''),'slug'=>(string)($p['slug']??'')];}

// ---------- drawing ----------
function mhex($im,string $c,int $a=0){return imagecolorallocatealpha($im,hexdec(substr($c,1,2)),hexdec(substr($c,3,2)),hexdec(substr($c,5,2)),$a);}
function mwide(string $f,float $s,string $t):float{$b=imagettfbbox($s,0,EMB.$f,$t.'.');$d=imagettfbbox($s,0,EMB.$f,'.');return($b[2]-$b[0])-($d[2]-$d[0]);}
// text with its letters set closer, as in the design; sizes are pixels at 2x
function mtext($im,string $f,float $px,float $x,float $y,string $t,int $c,string $al='l',float $track=0,float $max=0):void{$s=$px*.75;$w=fn($s)=>mwide($f,$s,$t)+$track*$px*(mb_strlen($t)-1);if($max>0&&$w($s)>$max){$k=$max/$w($s);$s*=$k;$px*=$k;}$W=$w($s);$x-=$al==='c'?$W/2:($al==='r'?$W:0);if(!$track){imagettftext($im,$s,0,(int)round($x),(int)round($y),$c,EMB.$f,$t);return;}
  $n=mb_strlen($t);for($i=0;$i<$n;$i++)imagettftext($im,$s,0,(int)round($x+($i?mwide($f,$s,mb_substr($t,0,$i)):0)+$i*$track*$px),(int)round($y),$c,EMB.$f,mb_substr($t,$i,1));}
function mplain(string $t):bool{return !preg_match('/[^\x{20}-\x{17F}\x{2010}-\x{2026}]/u',$t);}
// a picture with round corners, turned, laid at its place
function mlay($im,string $file,array $g,float $rad,int $clip=0,int $end=99999):void{$s=@imagecreatefromstring((string)@file_get_contents($file));if(!$s)return;$sw=imagesx($s);$sh=imagesy($s);$W=(int)round($g[2]*2);$H=(int)round($W*$sh/$sw);$m=6;$t=imagecreatetruecolor($W+2*$m,$H+2*$m);imagealphablending($t,false);imagesavealpha($t,true);$no=imagecolorallocatealpha($t,255,255,255,127);imagefill($t,0,0,$no);imagecopyresampled($t,$s,$m,$m,0,0,$W,$H,$sw,$sh);
  // round corners, and an edge colour of its own around them so turning leaves no pale rim
  $r=$rad*2;for($y=0;$y<$r;$y++)for($x=0;$x<$r;$x++){$d=hypot($r-$x-.5,$r-$y-.5)-$r;$a=max(0,min(1,$d+.5));if($a<=0)continue;foreach([[$m+$x,$m+$y],[$m+$W-1-$x,$m+$y],[$m+$x,$m+$H-1-$y],[$m+$W-1-$x,$m+$H-1-$y]] as [$X,$Y]){$c=imagecolorat($t,$X,$Y);imagesetpixel($t,$X,$Y,imagecolorallocatealpha($t,($c>>16)&255,($c>>8)&255,$c&255,(int)round(127*$a)));}}
  $cx=$g[0]*2+$W/2;$cy=$g[1]*2+$H/2;if(!empty($g[3])){imagesetinterpolation($t,IMG_BICUBIC);$q=imagerotate($t,-$g[3],$no);if($q){imagesavealpha($q,true);$t=$q;}}
  $w=imagesx($t);$h=imagesy($t);$x=(int)round($cx-$w/2);$y=(int)round($cy-$h/2);$cut=max(0,$clip-$y);imagealphablending($im,true);imagecopy($im,$t,$x,$y+$cut,0,$cut,$w,max(1,min($h-$cut,$end-$y-$cut)));}
// the picture on top: kept under a name nobody can guess, drawn once
function mpicture(string $scene,string $bg,string $head,string $tag,array $o):?array{if(!function_exists('imagettftext'))return null;$own=!empty($o['card']);$f=$own?PUB.$o['card']:EMB.'card.jpg';if($own&&!is_file($f)){$f=EMB.'card.jpg';}$z=@getimagesize($f);$v=$z&&$z[1]>$z[0];$S=$scene;if(isset(GEO[$scene.'_h']))$S=$scene.($v?'_v':'_h');$G=GEO[$S]??null;$pf=!empty($o['prof'])&&is_file(PUB.$o['prof'])?PUB.$o['prof']:EMB.'prof.jpg';
  $L=array_filter(explode('|',$head));$ok=mplain($head);$top=68;$sh=$G?$G['h']:($scene==='bar'||$scene==='head'?0:132);if($scene==='head')$top=0;$hh=$scene==='bar'||!$ok?($scene==='bar'?0:24):count($L)*55+($scene==='head'?26:58);$H=$top+$sh+$hh;
  $key=js([4,$S,$bg,$head,$tag,basename($f),basename($pf),$o['label']??[],$o['count']??0,$o['pill']??'']);$n='/u/'.substr(hash_hmac('sha256',$key,secret()),0,24).'.jpg';if(is_file(PUB.$n))return[$n,$H];
  $im=imagecreatetruecolor(1200,$H*2);if(!$im)return null;imagefilledrectangle($im,0,0,1200,$H*2,mhex($im,$bg));$ink=mhex($im,INKC);$put=function(string $a,int $x,int $y)use($im){$p=@imagecreatefromstring((string)@file_get_contents(EMB.$a));if($p){imagealphablending($im,true);imagecopy($im,$p,$x,$y,0,0,imagesx($p),imagesy($p));}};
  if($scene!=='head'){$put('logo.png',64,48);if($tag!==''&&mplain($tag))mtext($im,'arial-Bold.ttf',36,1136,96,$tag,$ink,'r',0,620);}
  $Y=$top*2;if($G){$at=fn($g)=>[$g[0],$g[1]+$top,$g[2],$g[3]??0];$put($S.'0.jpg',0,$Y);if(isset($G['prof']))mlay($im,$pf,$at($G['prof']),25,0,($top+$sh)*2);
    // the layer between carries the shadow and the marks that lie under or beside the card
    $under=isset($G['card'],$G['prof']);if($under)$put($S.'1.png',$G['at'][1][0],$G['at'][1][1]+$Y);if(isset($G['card'])){[$cw]=[$G['card'][2]];mlay($im,$f,$at($G['card']),max($cw,$v?$cw*1.585:$cw)*.04,isset($G['clip'])?($G['clip']+$top)*2:0);}if(!$under)for($i=1;$i<count($G['at']);$i++)$put($S.$i.'.png',$G['at'][$i][0],$G['at'][$i][1]+$Y);
    if(isset($G['label'])){[$x,$y,$w]=$G['label'];$q=array_values(array_filter($o['label']??[],fn($t)=>$t!==''&&mplain($t)));if(!$q)$q=['Packed for you'];foreach(array_slice($q,0,3) as $i=>$t)mtext($im,$i?'arial-Regular.ttf':'arial-Bold.ttf',32,($x+18)*2,($y+$top+31+$i*21)*2-(count($q)<3?-14:0),$t,$ink,'l',0,($w-28)*2);}
    if(isset($G['count'])){$t=(string)max(1,(int)($o['count']??1));mtext($im,'head.ttf',92,$G['count'][0]*2,($G['count'][1]+$top)*2+32,$t,$ink,'c',-.02,150);}
    if(isset($G['pill'])){[$x,$y,$w,$h]=$G['pill'];mtext($im,'arial-Bold.ttf',44,($x+$w/2)*2,($y+$top+$h/2)*2+15,$o['pill']??host(),$ink,'c',0,($w-44)*2);}
  }elseif($sh)$put($scene.'.png',480,$Y+12);
  if($hh>30)foreach(array_values($L) as $i=>$t)mtext($im,'head.ttf',112,600,($top+$sh+($scene==='head'?46:66)+$i*55)*2,$t,$ink,'c',-.035,1130);
  if(!is_dir(PUB.'/u'))mkdir(PUB.'/u',0755);if(!imagejpeg($im,PUB.$n,86))return null;if(str_starts_with($pf,PUB.'/u/')){$q='mpc:'.basename($pf);setmeta($q,trim((string)meta($q,'').' '.basename($n)));}return[$n,$H];}

// ---------- the email ----------
function mcolour(string $k):string{return CO[(ART[$k]??['','lime'])[1]];}
// the email as a web page. Null: this one stays plain.
function mailart(string $k,string $to,string $sub,string $body,array $v,int $uid,?array $cta,bool $test=false):?string{
  $own=in_array($to,OWNERS,true)||$to==='hello@happytap.in';if(!ARTON&&!$own&&!$test)return null;$e=fn($s)=>htmlspecialchars((string)$s,ENT_QUOTES);$H='https://'.host();
  $A=ART[$k]??[in_array($k,['campaign','campaign_test'],true)?'i_bell':'i_tick',$k==='staff'||$k==='backup'?'violet':'lime','',null,$k==='staff'||$k==='backup'?'HappyTap admin':'HappyTap','',''];[$sc,$cn,$hd,$st,$tag,$bl,$bp]=$A;$bg=CO[$cn];$W=mwhose($to,$v,$uid);$o=$W['o'];$no=(string)($v['order']??'');if($tag===''&&$no!=='')$tag='Order '.$no;
  // the owner's own subject takes the place of the headline
  $m=doc('site','mail',new stdClass);if(isset(ART[$k])&&g($m,"text.$k.sub",'')!==''&&!in_array($k,['campaign'],true))$hd='';if($hd==='')$hd='';
  $sh=$o->ship??null;$nm=(string)($sh->name??($o->who->name??''));$city=trim(implode(' ',array_filter([(string)($sh->city??''),(string)($sh->pin??'')])));
  // rows of facts under the text
  $F=[];$add=function($a,$b)use(&$F){if(trim((string)$b)!=='')$F[]=[$a,(string)$b];};$V=fn($x)=>(string)($v[$x]??'');$lk='';$ll='';
  $body=str_replace("\r",'',$body);$P=[];$stop='';foreach(preg_split('/\n{2,}/',trim($body)) as $p){$keep=[];foreach(explode("\n",$p) as $l){$l=trim($l);if($l==='')continue;
      if(preg_match('#^(.*?)\s*Stop these emails: (\S+)$#',$l,$x)){$stop=trim($x[1]);$lk2=$x[2];$stopu=preg_match('#^https?://#',$lk2)?$lk2:"https://$lk2";continue;}
      if(preg_match('#^([^:]{2,40}): ((?:https?://)?'.preg_quote(host(),'#').'[^\s<]*?)[.]?$#',$l,$x)&&$lk===''){$lk=str_starts_with($x[2],'http')?$x[2]:"https://$x[2]";$ll=$x[1];continue;}
      if(preg_match('/^(Tracking number|Mobile|Email|Company|Phone|Total|Booking code|New time): ?(.*)$/',$l,$x)){$add($x[1],$x[2]);continue;}
      if(preg_match('/^Booking code (\S+)$/',$l,$x)){$add('Booking code',$x[1]);continue;}$keep[]=$l;}if($keep)$P[]=$keep;}
  $card='';foreach($o->lines??[] as $l)if(in_array($l->k??'',['card','replace','more'],true)){$card=(string)$l->name;break;}
  if(in_array($k,['order','processing','printing','shipped','out'],true)){if($k==='shipped')array_unshift($F,['Courier',$V('courier')]);$add('Card',$card?:$V('card'));if($k==='order')$add('Paid',$V('amount'));$add('Goes to',$city);}
  if($k==='delivered'){$add('iPhone','Hold the card near the top edge');$add('Android','Turn on NFC and touch the back');if($W['slug']!=='')$add('Your page',host().'/'.$W['slug']);}
  if($k==='order_shop'||$k==='order_hand'){$add('Total',$V('amount'));$add('Goes to',$city);}
  if($k==='co_received'||$k==='co_shipped'||$k==='co_delivered'){$add('Company',$V('company'));$add('Cards',$V('n'));if($k==='co_shipped')$add('Courier',$V('courier'));}
  if(in_array($k,['co_approved','co_remind','co_paid'],true)){$add('Bill',$V('bill'));$add('Amount',$V('amount').($k==='co_approved'&&$V('days')!==''?', on '.$V('days').' days of credit':''));if($k!=='co_paid')$add('Please pay by',$V('due'));}
  if($k==='ret_refund'){$add('Refund',$V('amount'));$add('Goes back',ucfirst($V('how')));}
  if($k==='gift_code'){$add('Amount',$V('amount'));$add('Use it by',$V('until'));}
  if(in_array($k,['plan_ending','plan_due','plan_paid','addon_paid','addon_due','addon_end'],true)){$add($k==='addon_end'?'Ended on':($k==='plan_ending'?'Free until':($k==='addon_due'?'Runs until':'Paid until')),$V('date'));$add($k==='plan_paid'||$k==='addon_paid'?'Paid':'One year',$V('price'));}
  if($k==='plan_lock'||$k==='plan_wipe'){$add('Locked since',$V('date'));$add('Deleted on',$V('gone'));$add('One year',$V('price'));}
  $F=array_values(array_filter($F,fn($x)=>trim($x[1])!==''));
  // the button
  if($lk!==''&&!in_array($k,['delivered'],true)){$url=$lk;if(!isset(ART[$k])||in_array($k,['emp_login'],true)===false&&$bl==='')$bl=$ll;}elseif($cta){$url=$cta['url'];$bl=$cta['label'];}
  elseif($bp==='T')$url=$no!==''?"$H/track/$no":"$H/#my";elseif($bp==='P')$url=$W['slug']!==''?"$H/{$W['slug']}":($lk?:"$H/#my");elseif($bp!=='')$url="$H/".$bp;else{$url='';if($bl!==''&&preg_match('#(?<![@\w.])((?:https?://)?'.preg_quote(host(),'#').'/[^\s<]*[^\s<.,])#',$body,$x))$url=str_starts_with($x[1],'http')?$x[1]:"https://$x[1]";}
  if($k==='pay_fail'&&$url==='')$url="$H/#cart";
  // the picture
  $first=trim((string)($P[0][0]??''));$ho=$hd!==''?str_replace('|',' ',$hd):$sub;$pick=['card'=>$W['card'],'prof'=>$W['prof'],'label'=>array_filter([$nm,(string)($sh->city??''),trim(($sh->state??'').' '.($sh->pin??''))]),'count'=>$V('n'),'pill'=>host().'/'.$W['slug']];if($sc==='live'&&$W['slug']==='')$sc='page';if($k==='co_shipped')$pick['label']=[$V('company'),$V('n').' cards'];
  $img=function(array $r,string $alt,string $u)use($H,$bg,$e){[$n,$h]=$r;$i='<img src="'.$H.$n.'" width="600" alt="'.$e($alt).'" style="display:block;width:100%;height:auto;border:0;font:bold 30px/1.15 Arial,Helvetica,sans-serif;color:'.INKC.';text-align:center;background-color:'.$bg.'">';return $u!==''?'<a href="'.$e($u).'" style="text-decoration:none;color:'.INKC.'">'.$i.'</a>':$i;};
  if($k==='code'){$c=preg_match('/\b\d{6}\b/',$body,$x)?$x[0]:'';$r=mpicture('bar',$bg,'',$tag,[]);$r2=mpicture('head',$bg,$hd?:'Your sign-in code','',[]);if(!$r||!$r2||$c==='')return null;$d='';foreach(str_split($c) as $i=>$z)$d.=($i?'<td width="'.($i===3?18:8).'" style="font-size:1px">&nbsp;</td>':'').'<td class="dg" align="center" bgcolor="#FFFFFF" width="62" height="82" style="background-color:#FFFFFF;border-radius:14px;font:bold 46px/82px Arial,Helvetica,sans-serif;color:'.INKC.'">'.$z.'</td>';
    $tp=$img($r,'HappyTap','').'<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto"><tr><td height="26" colspan="11" style="font-size:1px">&nbsp;</td></tr><tr>'.$d.'</tr><tr><td height="14" colspan="11" style="font-size:1px">&nbsp;</td></tr></table>'.$img($r2,$ho,'');
    foreach($P as $i=>$q){$q=array_values(array_filter($q,fn($l)=>!preg_match('/\b\d{6}\b/',$l)||mb_strlen($l)>60));if($q)$P[$i]=$q;else unset($P[$i]);}}
  else{$short=$hd!==''?$hd:(mb_strlen($sub)>22?mwrap($sub):$sub);$r=mpicture($sc,$bg,$short,$tag,$pick);if(!$r)return null;$tp=$img($r,$ho,$url).(mplain($short)?'':'<h1 style="margin:0;padding:0 24px 30px;font:bold 32px/1.2 Arial,Helvetica,sans-serif;text-align:center;color:'.INKC.'">'.$e($ho).'</h1>');}
  // text, steps, facts, button
  $link=fn($s)=>str_replace('href="https://http','href="http',(string)preg_replace('#(?<![@\w])((?:https?://)?(?:'.preg_quote(host(),'#').')(?:/(?:[^\s<]*[^\s<.,])?)?)#','<a href="https://$1" style="color:'.INKC.';font-weight:bold">$1</a>',$e($s)));
  $T='';if($st!==null){$T.='<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 26px"><tr>';foreach(STEPS as $i=>$s){$on=$i<=$st;$T.='<td width="25%" valign="top" style="padding-right:'.($i<3?6:0).'px"><div style="height:8px;line-height:8px;font-size:1px;border-radius:9px;background-color:'.($on?$bg:'#E9EDDC').';border:1px solid '.($on?INKC:'#E9EDDC').'">&nbsp;</div><div class="st" style="padding-top:8px;font:'.($i===$st?'bold ':'').'14px/1.25 Arial,Helvetica,sans-serif;color:'.($on?INKC:'#565C4B').'">'.($i<$st||($st===3&&$on)?'&#10003;&nbsp;':'').$s.'</div></td>';}$T.='</tr></table>';}
  foreach($P as $q){$li=[];$tx=[];foreach($q as $l){if(preg_match('/^(\d)\. (.+)$/',$l,$x))$li[]=[$x[1],$x[2]];else $tx[]=$link($l);}if($tx)$T.='<p style="margin:0 0 16px;font:17px/1.55 Arial,Helvetica,sans-serif;color:'.INKC.'">'.implode('<br>',$tx).'</p>';
    if($li){$T.='<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px">';foreach($li as [$n,$l])$T.='<tr><td width="42" valign="top" style="padding:7px 0"><div style="width:30px;height:30px;border-radius:50%;background-color:'.$bg.';font:bold 16px/30px Arial,Helvetica,sans-serif;text-align:center;color:'.INKC.'">'.$n.'</div></td><td style="padding:10px 0;font:17px/1.45 Arial,Helvetica,sans-serif;color:'.INKC.'">'.$link($l).'</td></tr>';$T.='</table>';}}
  if($F){$T.='<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 10px">';foreach($F as [$a,$b])$T.='<tr><td valign="top" style="padding:13px 16px 13px 0;border-top:1px solid #DDE2CC;font:15px/1.4 Arial,Helvetica,sans-serif;color:#565C4B;white-space:nowrap">'.$e($a).'</td><td align="right" valign="top" style="padding:13px 0;border-top:1px solid #DDE2CC;font:bold 15px/1.4 Arial,Helvetica,sans-serif;color:'.INKC.'">'.$link($b).'</td></tr>';$T.='</table>';}
  if($cta&&!empty($cta['yt']))$T.='<a href="'.$e($url).'"><img src="https://i.ytimg.com/vi/'.$cta['yt'].'/hqdefault.jpg" width="536" alt="'.$e($bl).'" style="display:block;width:100%;height:auto;border:0;border-radius:14px;margin:6px 0 8px"></a>';
  if($url!==''&&$bl!=='')$T.='<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:14px 0 0"><tr><td align="center" bgcolor="'.$bg.'" style="background-color:'.$bg.';border:2px solid '.INKC.';border-radius:99px"><a href="'.$e($url).'" style="display:block;padding:16px 20px;font:bold 17px/20px Arial,Helvetica,sans-serif;color:'.INKC.';text-decoration:none">'.$e($bl).'</a></td></tr></table>';
  $pre=$first!==''&&isset($P[1])?implode(' ',$P[1]):$first;
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>'.$e($sub).'</title><style>@media(max-width:480px){.pg{padding:10px 8px!important}.in{padding:24px 20px 24px!important}.st{font-size:12px!important}.dg{width:42px!important;height:58px!important;font-size:32px!important;line-height:58px!important;border-radius:10px!important}}</style></head><body style="margin:0;padding:0;background-color:#E6EAD9"><div style="display:none;max-height:0;overflow:hidden;font-size:1px;color:#E6EAD9">'.$e(mb_substr($pre,0,120)).'</div>'.
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#E6EAD9" style="background-color:#E6EAD9"><tr><td class="pg" align="center" style="padding:20px 12px"><!--[if mso]><table width="600"><tr><td><![endif]--><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;margin:0 auto"><tr><td bgcolor="#FFFFFF" style="background-color:#FFFFFF;border-radius:24px;overflow:hidden"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="'.$bg.'" style="background-color:'.$bg.';background-image:linear-gradient('.$bg.','.$bg.');border-radius:24px 24px 0 0;overflow:hidden">'.$tp.'</td></tr><tr><td class="in" style="padding:28px 32px 32px">'.$T.'</td></tr></table></td></tr>'.
  '<tr><td align="center" style="padding:20px 12px 8px;font:14px/1.5 Arial,Helvetica,sans-serif;color:#4A503F">'.($stop!==''||isset($stopu)?$e($stop).' <a href="'.$e($stopu??'').'" style="color:#4A503F">Stop these emails</a><br>':'').'Questions? Reply to this email.<br>HappyTap is a brand of Red Circles.<br>1/1 First Street Extension, Nandanam, Chennai 600035, Tamil Nadu</td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>';}
// a long subject on two lines
function mwrap(string $s):string{$s=mb_substr($s,0,60);$h=mb_strlen($s)/2;$b=null;foreach(preg_split('//u',$s,-1,PREG_SPLIT_NO_EMPTY) as $i=>$c)if($c===' '&&($b===null||abs($i-$h)<abs($b-$h)))$b=$i;return $b?mb_substr($s,0,$b).'|'.mb_substr($s,$b+1):$s;}
// the test set for the owner: sent once for every number in ARTTEST, to our own address only
const ARTTEST='';const TESTTO=['happytapnow@gmail.com'];
function mailtests():void{if(ARTTEST===''||meta('arttest','')===ARTTEST||!is_file(EMB.'t1.jpg'))return;setmeta('arttest',ARTTEST);
  $O=fn($n,$c,$p,$card)=>(object)['who'=>(object)['name'=>$n],'ship'=>(object)['name'=>$n,'city'=>$c,'state'=>'Tamil Nadu','pin'=>$p],'lines'=>[(object)['k'=>'card','name'=>$card]]];$B=['uid'=>0,'o'=>$O('Balamohan','Chennai','600035','Red Circles'),'card'=>'/em/t1.jpg','prof'=>'/em/t2.jpg','slug'=>'bala-mohan'];$M=['uid'=>0,'o'=>$O('Meera Nair','Chennai','600004','Horn OK'),'card'=>'/em/t3.jpg','prof'=>'/em/t4.jpg','slug'=>'sample'];
  $v=['first'=>'Balamohan','order'=>'HT10234','amount'=>'₹749','card'=>'Red Circles','courier'=>'the courier','awb'=>'TEST123456','link'=>'','profile'=>host().'/bala-mohan','date'=>'26 January 2027','price'=>'₹350'];
  foreach([['co_approved',$B,['order'=>'HT-T2101','n'=>24,'company'=>'Red Circles','bill'=>'HTB-118','amount'=>'₹17,976','days'=>30,'due'=>'26 January 2027']+$v],['ret_refund',$B,['how'=>'back to how you paid']+$v],['printing',$M,['first'=>'Meera','order'=>'HT10262','card'=>'Horn OK']+$v]] as [$k,$w,$x]){$GLOBALS['MTEST']=$w;$t=mailtpl($k,$x);if($t)foreach(TESTTO as $to)sendmail($to,'Test: '.$t[0],$t[1],$k,0,null,null,'',$x);}
  $GLOBALS['MTEST']=['uid'=>0,'o'=>null,'card'=>'','prof'=>'','slug'=>''];foreach(TESTTO as $to)sendmail($to,'Test: Your HappyTap sign-in code',"Your HappyTap code is 482913\n\nType it on the page where you asked for it. It works for 10 minutes. If you did not ask for it, ignore this email.",'code');unset($GLOBALS['MTEST']);}
