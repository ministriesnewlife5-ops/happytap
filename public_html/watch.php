<?php
// The two help videos behind the QR codes on the packet: /watch/profile and /watch/tap. The printed codes never change; the videos can.
declare(strict_types=1);if(!function_exists('host')){http_response_code(403);exit;}
$w=explode('/',strtolower($path))[1]??'';
$CUT=json_decode('{"en": [46.1, 73.9], "hi": [51.5, 80.8], "ta": [52.9, 84.8], "te": [50.5, 80.2], "ml": [50.5, 79.2]}',true);
$V=['profile'=>['Build your profile','Choose a look, switch on your buttons, and save.'],'tap'=>['Use your card','On an iPhone, on Android, and with the QR code.']];
$on=isset($V[$w])?$w:'profile';$ot=$on==='tap'?'profile':'tap';$src=$on==='tap'?'/watch-tap.mp4?v=1':'/how-one-phone-en.mp4';
$svg='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>';
?><!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><?=$V[$on][0]?> | HappyTap</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@700..800&family=Manrope:wght@500..800&display=swap">
<style>*{box-sizing:border-box}body{margin:0;background:#D6DDC1;color:#14160F;font:600 17px/1.45 Manrope,Arial,sans-serif}main{max-width:480px;margin:auto;padding:26px 18px 40px}h1{margin:0;font:800 40px/1 Gabarito,Arial,sans-serif;letter-spacing:-.02em}main>p{margin:8px 0 18px}video{display:block;width:100%;aspect-ratio:9/16;max-height:78dvh;border-radius:22px;background:#14160F}.l{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}button,a.b{font:700 16px/1.2 Manrope,Arial,sans-serif;color:#14160F;border:2px solid #14160F;border-radius:26px;background:none;min-height:46px;padding:10px 16px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:8px}button[aria-pressed=true]{background:#14160F;color:#C3E86D}a.b{width:100%;justify-content:center;margin-top:12px;min-height:54px}a.k{background:#14160F;color:#C3E86D}button:focus-visible,a:focus-visible{outline:3px solid #1D4ED8;outline-offset:3px}</style></head><body><main>
<h1><?=$V[$on][0]?></h1><p><?=$V[$on][1]?></p>
<video id="v" controls playsinline preload="metadata" src="<?=$src?>"></video>
<?php if($on==='profile'):?><div class="l" role="group" aria-label="Language of the video"><?php foreach(['en'=>'English','hi'=>'हिन्दी','ta'=>'தமிழ்','te'=>'తెలుగు','ml'=>'മലയാളം'] as $k=>$n):?><button type="button" lang="<?=$k?>" data-l="<?=$k?>" aria-pressed="<?=$k==='en'?'true':'false'?>"><?=$n?></button><?php endforeach?></div><?php endif?>
<a class="b k" href="/watch/<?=$ot?>"><?=$svg?>Next: <?=$V[$ot][0]?></a><a class="b" href="/#my">Open My HappyTap</a><a class="b" href="https://wa.me/919047904705">Ask us on WhatsApp</a></main>
<?php if($on==='profile'):?><script>
// the part of the order film that builds the profile, in the chosen language
const C=<?=json_encode($CUT)?>,v=document.getElementById('v');let l='en';const go=(k,play)=>{l=C[k]?k:'en';v.src='/how-one-phone-'+l+'.mp4#t='+C[l].join(',');document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));if(play)v.play().catch(()=>{})};
v.addEventListener('timeupdate',()=>{if(v.currentTime>=C[l][1]&&!v.paused){v.pause();v.currentTime=C[l][0]}});v.addEventListener('play',()=>{if(v.currentTime<C[l][0]-.5||v.currentTime>C[l][1]-.3)v.currentTime=C[l][0]});
document.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){try{localStorage.setItem('happytap-film-lang',b.dataset.l)}catch(x){}go(b.dataset.l,true)}});let s='';try{s=localStorage.getItem('happytap-film-lang')||''}catch(x){}go(s||(navigator.language||'en').slice(0,2),false);
</script><?php endif?></body></html>
