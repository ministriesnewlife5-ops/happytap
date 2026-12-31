<?php
// The way out for every email. sendmail() in ht.php writes the email and hands it to mailput(); here it waits in line and leaves a few at a time,
// through the mailbox of the site when its password is saved (admin panel, Connections), else by the plain mail() of the server. An email that does not get through is tried again.
declare(strict_types=1);if(basename($_SERVER['SCRIPT_FILENAME']??'')==='mailq.php'){http_response_code(404);exit;}
const MAILWAIT=[1,3,10,30,60,180,360,720]; // minutes until the next try
function smtpkeys():array{$k=keys();return['user'=>(string)($k['mail_user']??''),'pass'=>(string)($k['mail_pass']??''),'day'=>max(20,min(5000,(int)($k['mail_day']??100)))];}
function smtpon():bool{return smtpkeys()['pass']!=='';}
// st: 0 waiting, 1 sent, 2 given up, 3 on its way. pri: 0 sign-in codes, 1 orders and everything a person waits for, 2 mailings
function mailpri(string $k):int{return $k==='code'?0:(in_array($k,['campaign','near1','near2','near3','cart_rem'],true)?2:1);}
// how many may leave now. The day is kept for the emails that matter: mailings stop at 70%, the last tenth is for sign-in codes
function mailroom(int $pri):int{$on=smtpon();$min=$on?20:9;$day=$on?smtpkeys()['day']:95;$t=nowms();$m=(int)val('SELECT COUNT(*) FROM mout WHERE sent>?',[$t-62000]);$d=(int)val('SELECT COUNT(*) FROM mout WHERE sent>?',[$t-DAYMS]);return min($min-$m,(int)floor($day*[1,.9,.7][$pri])-$d);}
function maillog(int $uid,string $kind,string $to,string $sub,bool $ok):void{q('INSERT INTO mails(at,uid,kind,addr,sub,ok) VALUES(?,?,?,?,?,?)',[nowms(),$uid,$kind,$to,$kind==='code'?'Sign-in code':$sub,(int)$ok]);}
function mailput(string $to,string $subj,array $hd,string $msg,string $kind,int $uid,string $sub,bool $now=false):bool{$t=nowms();
  // a person is waiting for a code, and a backup is too large to keep in line: these go at once
  if($now){if(mailroom(0)<1)return false;[$ok,,$e]=mailgo($to,$subj,$hd,$msg);if($ok)q('INSERT INTO mout(at,nxt,sent,st,pri,kind,uid,addr) VALUES(?,0,?,1,0,?,?,?)',[$t,nowms(),$kind,$uid,$to]);maillog($uid,$kind,$to,$sub,$ok);return $ok;}
  q('INSERT INTO mout(at,nxt,pri,kind,uid,addr,sub,subj,hd,msg) VALUES(?,?,?,?,?,?,?,?,?,?)',[$t,$t,mailpri($kind),$kind,$uid,$to,$sub,$subj,js($hd),$msg]);return true;}
// one round of the line: as many as the minute and the day allow
function mailflush(int $secs=8):int{$n=0;$f=@fopen(PRIV.'/mailq.lock','c');if(!$f||!flock($f,LOCK_EX|LOCK_NB))return 0;$end=time()+$secs;$bad=0;
  try{q('UPDATE mout SET st=0 WHERE st=3');q("DELETE FROM mout WHERE st IN(1,2) AND at<?",[nowms()-7*DAYMS]);
    while(time()<$end){$r=row('SELECT * FROM mout WHERE st=0 AND nxt<=? ORDER BY pri,id LIMIT 1',[nowms()]);if(!$r||mailroom((int)$r['pri'])<1)break;q('UPDATE mout SET st=3,tries=tries+1 WHERE id=?',[$r['id']]);
      [$ok,$no,$e]=mailgo($r['addr'],$r['subj'],(array)json_decode($r['hd'],true),$r['msg']);$tr=(int)$r['tries']+1;
      if($ok){q("UPDATE mout SET st=1,sent=?,msg='',err='' WHERE id=?",[nowms(),$r['id']]);maillog((int)$r['uid'],$r['kind'],$r['addr'],$r['sub'],true);$n++;}
      elseif($no||$tr>count(MAILWAIT)){q("UPDATE mout SET st=2,msg='',err=? WHERE id=?",[$e,$r['id']]);maillog((int)$r['uid'],$r['kind'],$r['addr'],$r['sub'],false);}
      else{q('UPDATE mout SET st=0,nxt=?,err=? WHERE id=?',[nowms()+MAILWAIT[$tr-1]*60000,$e,$r['id']]);if(str_starts_with($e,'!')||++$bad>2)break;}}
  }finally{smtpend();flock($f,LOCK_UN);fclose($f);}return $n;}
// sends one email: [sent, never try again, what the mail server said]
function mailgo(string $to,string $subj,array $hd,string $msg):array{
  if(smtpon()){$k=smtpkeys();try{smtpsend($k['user'],$k['pass'],$to,$subj,['From'=>'HappyTap <'.$k['user'].'>']+$hd,$msg);if(meta('mailerr','')!=='')setmeta('mailerr','');return[true,false,''];}
    catch(MailNo $e){return[false,$e->getCode()>=500&&$e->getCode()!==554&&$e->getCode()!==552,mb_substr($e->getMessage(),0,300)];}
    catch(Throwable $e){smtpend();setmeta('mailerr',mb_substr($e->getMessage(),0,200));if($e->getCode()!==535)return[false,false,'!'.mb_substr($e->getMessage(),0,300)];}}
  // no mailbox saved, or its password was changed: the server's own way, which takes 10 in a minute and 100 in a day
  if(getenv('HT_LINE'))return[false,false,'!no mailbox'];$ok=@mail($to,$subj,$msg,$hd,'-fhello@happytap.in');return[$ok,false,$ok?'':'the server did not take it'];}
class MailNo extends Exception{}
// ---------- the talk with the mail server ----------
function &smtpline(){static $c=null;return $c;}
function smtpsay(?string $l,array $want){$c=&smtpline();if($l!==null&&@fwrite($c,$l."\r\n")===false)throw new Exception('The mail server closed the line.');$s='';do{$x=fgets($c,2000);if($x===false)throw new Exception('The mail server did not answer.');$s.=$x;}while(isset($x[3])&&$x[3]==='-');$n=(int)$s;if(!in_array($n,$want,true))throw new MailNo(trim($s),$n);return $s;}
function smtpopen(string $u,string $p):void{$c=&smtpline();if($c&&!feof($c))return;$h=getenv('HT_SMTP')?:'ssl://smtp.hostinger.com:465';$c=@stream_socket_client($h,$e,$m,12,STREAM_CLIENT_CONNECT,stream_context_create(['ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]));if(!$c)throw new Exception('The mail server could not be reached.');stream_set_timeout($c,15);
  try{smtpsay(null,[220]);smtpsay('EHLO happytap.in',[250]);}catch(MailNo $e){throw new Exception('The mail server is busy.');}
  try{smtpsay('AUTH LOGIN',[334]);smtpsay(base64_encode($u),[334]);smtpsay(base64_encode($p),[235]);}catch(MailNo $e){smtpend();throw new Exception($e->getCode()===535?'The mail server did not accept this mailbox and password.':'The mail server could not sign in just now.',$e->getCode()===535?535:0);}}
function smtpend():void{$c=&smtpline();if($c){@fwrite($c,"QUIT\r\n");@fclose($c);}$c=null;}
function smtpsend(string $u,string $p,string $to,string $subj,array $hd,string $msg):void{smtpopen($u,$p);
  try{smtpsay("MAIL FROM:<$u>",[250]);smtpsay("RCPT TO:<$to>",[250,251]);smtpsay('DATA',[354]);}catch(MailNo $e){smtpend();throw $e;}
  $x='Date: '.date('r')."\r\nTo: <$to>\r\nSubject: $subj\r\n";foreach($hd as $a=>$b)$x.="$a: $b\r\n";$x=preg_replace('/^\./m','..',preg_replace('/\r\n|\r|\n/',"\r\n",$x."\r\n".$msg));$c=&smtpline();for($i=0,$n=strlen($x);$i<$n;){$w=@fwrite($c,substr($x,$i,65536));if(!$w)throw new Exception('The mail server closed the line.');$i+=$w;}
  try{smtpsay("\r\n.",[250]);}catch(MailNo $e){smtpend();throw $e;}}
// ---------- the owner's side ----------
function mailinfo():array{$k=smtpkeys();$t=nowms();return['user'=>$k['user']?:'hello@happytap.in','on'=>$k['pass']!=='','day'=>$k['pass']!==''?$k['day']:100,'sent'=>(int)val('SELECT COUNT(*) FROM mout WHERE sent>?',[$t-DAYMS]),'wait'=>(int)val('SELECT COUNT(*) FROM mout WHERE st IN(0,3)'),'lost'=>(int)val('SELECT COUNT(*) FROM mout WHERE st=2'),'err'=>(string)meta('mailerr','')];}
function mailqcalls():array{return[
'keys/mail'=>function($d){$u=must();if(role($u)!=='owner')throw new Stop('Only the owner can do this.',403);limit('km:'.$u['id'],15,3600);$k=keys();$m=strtolower(trim((string)($d->user??'')));$p=(string)($d->pass??'');
  if(!empty($d->off)){unset($k['mail_user'],$k['mail_pass']);savekeys($k);setmeta('mailerr','');return mailinfo();}
  if(!preg_match('/^[\w.+-]+@happytap\.in$/',$m))throw new Stop('Type a mailbox that ends in @happytap.in');$old=(string)($k['mail_user']??'');if($p===''&&($m!==$old||($k['mail_pass']??'')===''))throw new Stop('Type the password of this mailbox.');if($p==='')$p=(string)$k['mail_pass'];
  smtpend();try{smtpopen($m,$p);}catch(Throwable $e){throw new Stop($e->getMessage().($e->getCode()===535?' Check both and try again.':' Nothing was changed. Try again in a minute.'));}smtpend();
  $k['mail_user']=$m;$k['mail_pass']=$p;$k['mail_day']=max(20,min(5000,(int)($d->day??100)));savekeys($k);setmeta('mailerr','');return mailinfo();},
'keys/mailtest'=>function(){$u=must();if(role($u)!=='owner')throw new Stop('Only the owner can do this.',403);limit('kt:'.$u['id'],10,3600);sendmail($u['email'],'Test from your HappyTap site',"Hi ".first($u['name']).",\n\nThis email came through ".(smtpon()?smtpkeys()['user']:'the server, without a mailbox').". Sending works.",'test',(int)$u['id']);mailflush(12);return mailinfo();},
];}
