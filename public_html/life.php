<?php
// The life of a free profile (decided 28 Dec 2026): free for 30 days, then locked, then deleted for good 90 days after it was made.
// Only a profile that was never paid for. A bought card or a paid year stops all of this. Orders, bills and the sign-in are never touched.
declare(strict_types=1);if(basename($_SERVER['SCRIPT_FILENAME']??'')==='life.php'){http_response_code(404);exit;}
// the day a free profile is deleted, 0 when it is not a free one. Never sooner than 14 days after it was locked
function wipeat(array $u):int{return !$u['pstart']||$u['pkind']!=='trial'?0:max((int)$u['pstart']+max(1,(int)biz('plan.wipe'))*DAYMS,(int)$u['puntil']+14*DAYMS);}
// when the 7-day warning was sent: no page is deleted without it
function wipewarned(array $u):int{return preg_match('/,w7@(\d+)/',(string)$u['pnote'],$m)?(int)$m[1]:0;}
// kept even when it is due: staff, someone with a paid add-on, someone who is paying at this moment
function wipekeep(array $u):bool{$id=(int)$u['id'];if(role($u)!=='')return true;$a=adddoc($id);if($a->start&&$a->kind!=='trial'&&nowms()<=$a->until)return true;
  return (bool)val("SELECT 1 FROM orders WHERE uid=? AND paid=0 AND rzp!='' AND at>?",[$id,nowms()-2*DAYMS]);}
// once an hour: the warnings 30 days, 7 days and 1 day before, and then the deletion, at most 20 in one round
function wipetick():void{$n=nowms();$done=0;foreach(q("SELECT * FROM users WHERE pkind='trial' AND pstart>0 AND puntil<?",[$n])->fetchAll() as $u)try{$id=(int)$u['id'];if(wipekeep($u))continue;$at=wipeat($u);$w=wipewarned($u);
    if($w)$at=max($at,$w+7*DAYMS);$left=($at-$n)/DAYMS;
    if($left<=0&&$w){if($done++<20)wipeme($id);continue;}
    if(!$w&&$left<=7){$k='w7';$at=max($at,$n+7*DAYMS);}elseif($left<=1)$k='w1';elseif($left>7&&$left<=30)$k='w30';else continue;if(str_contains($u['pnote'],",$k"))continue;
    $cp=array_filter(array_map(fn($c)=>(int)($c[0]??0),cat()['cards']??[]));if(!post('plan_wipe',$u['email'],['first'=>first($u['name']),'date'=>dayt((int)$u['puntil']),'gone'=>dayt($at),'price'=>rs(biz('plan.price')),'card'=>rs($cp?min($cp):749)],$id))continue;
    q('UPDATE users SET pnote=? WHERE id=?',[$u['pnote'].",$k@$n",$id]);
  }catch(Throwable $e){@file_put_contents(PRIV.'/errors.log',date('c ').'free profile: '.$e->getMessage()."\n",FILE_APPEND);}}
// deletes one free profile: page, link, photos, numbers, leads, bookings and drafts. A company's staff list and its designs stay
function wipeme(int $id):bool{$r=tx(function()use($id){$u=row('SELECT * FROM users WHERE id=?',[$id]);if(!$u||$u['pkind']!=='trial'||!wipewarned($u)||nowms()<max(wipeat($u),wipewarned($u)+7*DAYMS)||wipekeep($u))return null;$sc='u'.$id;$ord=(bool)val('SELECT 1 FROM orders WHERE uid=? AND paid=1',[$id]);$co=(bool)val("SELECT 1 FROM docs WHERE scope=? AND k IN('team','coprof')",[$sc])||(bool)val("SELECT 1 FROM profiles WHERE uid=? AND kind='emp'",[$id]);
    $M=doc($sc,'mpic');$prof=is_object($M)?(string)($M->prof??''):'';$del=['draft','own','addon'];if(!$co)$del[]='art';if(!$ord&&!$co)$del[]='mpic';$in=implode(',',array_fill(0,count($del),'?'));
    $txt=$prof;foreach(q("SELECT v FROM profiles WHERE uid=? AND kind='me' UNION ALL SELECT v FROM docs WHERE scope=? AND k IN($in)",[$id,$sc,...$del])->fetchAll() as $x)$txt.=' '.$x['v'];
    q("DELETE FROM profiles WHERE uid=? AND kind='me'",[$id]);q("DELETE FROM docs WHERE scope=? AND k IN($in)",[$sc,...$del]);if($ord||$co)if(is_object($M)){unset($M->prof);putdoc($sc,'mpic',$M);}
    q("DELETE FROM items WHERE coll='leads' AND uid=?",[$id]);q('DELETE FROM bookings WHERE uid=?',[$id]);if(!$co){q('DELETE FROM hits WHERE uid=?',[$id]);q("DELETE FROM pics WHERE uid=? AND k LIKE ?",[$id,"u$id.%"]);if(!$ord)q("UPDATE users SET phone='' WHERE id=?",[$id]);}
    q("UPDATE users SET pstart=0,puntil=0,pkind='',phist='[]',pnote='' WHERE id=?",[$id]);
    // the picture files, unless another page or order still shows the same one; the email pictures drawn from the profile go too
    preg_match_all('#/u/([a-f0-9]{24}\.(?:jpg|png))#',$txt,$m);$F=[];foreach(array_unique($m[1]) as $f){if(val('SELECT 1 FROM profiles WHERE strpos(v,?)>0 UNION ALL SELECT 1 FROM docs WHERE strpos(v,?)>0 UNION ALL SELECT 1 FROM items WHERE strpos(v,?)>0 UNION ALL SELECT 1 FROM orders WHERE strpos(v,?)>0 LIMIT 1',[$f,$f,$f,$f]))continue;$F[]=$f;foreach(array_filter(explode(' ',(string)meta('mpc:'.$f,''))) as $c)$F[]=$c;q('DELETE FROM meta WHERE k=?',['mpc:'.$f]);}
    $A=(array)doc('site','audit',[]);array_unshift($A,(object)['at'=>nowms(),'who'=>'HappyTap','role'=>'','what'=>'Free profile deleted','ref'=>$u['name']?:$u['email'],'detail'=>'Not kept '.(int)biz('plan.wipe').' days after it was made']);putdoc('site','audit',array_slice($A,0,1000));return[$u,$F];});
  if(!$r)return false;[$u,$F]=$r;foreach($F as $f)if(preg_match('/^[a-f0-9]{24}\.(jpg|png)$/',$f))@unlink(PUB.'/u/'.$f);
  post('plan_gone',$u['email'],['first'=>first($u['name']),'date'=>dayt((int)$u['puntil'])],$id);return true;}
