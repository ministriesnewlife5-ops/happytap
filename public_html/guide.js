// The helper: one short line at a time that tells a first-time visitor what to do next, and shows them where.
// On the building screens it has its own row at the bottom of the form, above the price. On the home page Jinni waits in the bottom right corner:
// he opens his message only where nothing is under it, shrinks to a small button as soon as the page is scrolled, and steps aside from anything he would cover.
{
// on a phone the helper's row in the builder is kept to one line, so the editor keeps the screen
{const s=document.createElement('style');s.textContent='@media(max-width:560px){#make #guide,#corp #guide{padding-top:6px!important;padding-bottom:6px!important;min-height:0!important}#make #guide .gj,#corp #guide .gj{width:44px!important;height:44px!important;flex:0 0 44px!important}#make #guide .jin,#corp #guide .jin{transform:scale(.55);transform-origin:center}#make #guide .gt>span,#corp #guide .gt>span{display:none!important}#make #guide .gt b,#corp #guide .gt b{font-size:15px!important;line-height:1.25!important}#make #guide .gg,#corp #guide .gg{min-height:38px!important;padding:0 14px!important;font-size:14px!important}}';document.head.append(s)}
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const K='happytap-alt-guide',get=()=>{try{return localStorage.getItem(K)||''}catch(e){return off}},rs=Biz.rs;
let off='',skip=new Set(),did=new Set(),last='',box,at=null,litT;
const put=v=>{off=v;try{localStorage.setItem(K,v)}catch(e){}};
const FD=()=>+Biz.CFG.plan.free||30,yr=()=>rs(+Biz.CFG.plan.price),aday=()=>+Biz.CFG.plan.price<=365?`${yr()} a year, less than ₹1 a day`:`${yr()} a year`;
const seen=e=>e&&e.getClientRects().length>0,narrow=()=>innerWidth<900;
const day=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'long'});
const mail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v||'').trim());
// what comes next, worked out from what is on the screen and what is already filled in.
// {n,of: which step; t: what to do; p: one plain sentence; el: where; go: the button's words; opt: it can be skipped}
function next(){const S=HT.S,f=S.f,nb=$('nextBtn');
  if(document.querySelector('dialog[open]')||window.Pg?.on)return null;
  if(window.Team?.view==='setup')return team();if(window.Team?.view)return null;
  if(HT.inMake()&&!$('live').hidden)return live();
  if(HT.inMake()&&$('done').hidden){const fr=HT.isFree(),n=[2,2.5,0,1,1.5,3].indexOf(S.step)+1,of=6,press=(p,w)=>({n,of,t:`Press "${nb.textContent.trim()}"`,p,el:nb,ok:1});
    if(S.step===0)return did.has('pick')?press('You can change the card later.'):{n,of,t:'Tap a card you like',p:'It turns in front of you, so you can see both sides.',el:$('thumbs')};
    if(S.step===1){if((f.name||'').trim().length<2)return{n,of,t:'Type your full name',p:fr?'This is the name people will see.':'This is the name printed on the card.',el:$('name')};
      if(!Auto.isMobile(f.phone||''))return{n,of,t:'Type your phone number',p:'Ten digits. People tap it to call you.',el:$('phone')};
      if(!mail(f.email))return{n,of,t:'Type your email',p:'We send your link and your order updates here.',el:$('email')};return press('Your details are filled in. Job title and company are up to you.')}
    // the Profile step, one thing at a time, in the order the form shows them (27 Dec 2026, asked by Balamohan)
    if(S.step===2){const L=S.links||{},on=S.on||{},tile=k=>document.querySelector(`#tiles [data-v=${k}],#tiles [data-k=${k}]`)||$('tiles'),q=(o,c,t,p,el)=>!skip.has(o)&&c?{n,of,t,p,el,opt:o}:null;
      const list=[()=>q('photo',!S.img.photo,'Add your photo','Choose any picture you have. It is cropped for you.',document.querySelector('label[for=photo]')),
        ()=>q('cover',!S.img.cover,'Add a banner picture','It goes behind "hello i\'m" at the top of your page.',document.querySelector('label[for=cover]')),
        ()=>(f.name||'').trim().length<2?{n,of,t:'Type your full name',p:'This is the name people see on your page.',el:$('name')}:null,
        ()=>!Auto.isMobile(f.phone||'')?{n,of,t:'Type your phone number',p:'Ten digits. People tap it to call you.',el:$('phone')}:null,
        ()=>q('wa',!on.whatsapp,'Add your WhatsApp button','Tap WhatsApp. Your phone number is filled in for you.',tile('whatsapp')),
        ()=>q('wa2',on.whatsapp&&!String(L.whatsapp||'').trim(),'Type your WhatsApp number','If it is the same as your phone, it is already there.',$('l-whatsapp')),
        ()=>!mail(f.email)?{n,of,t:'Type your email',p:'We send your link and your updates here.',el:$('email')}:null,
        ()=>q('web',!on.web||!String(L.web||'').trim(),on.web?'Type your website':'Add your website','Your website, shop or booking page. No website? Press Skip.',on.web?$('l-web'):tile('web')),
        ()=>{const r=q('btns',true,'Add more buttons','Instagram, LinkedIn, UPI payment, your location and more. Tap the ones you want, then press Done.',$('tiles'));if(r)r.sk='Done';return r},
        ()=>q('bio',!String(S.bio||'').trim(),'Write a line about you','Pick one of the ready lines, or write your own.',$('bios')),
        ()=>q('prods',!(S.prods||[]).some(p=>p.name||p.photo),'Add your products or services','Each one gets its own row on your page, with a link to buy.',$('addProd')),
        ()=>q('vids',!(S.vids||[]).length,'Add a YouTube video','Paste a YouTube link and it plays inside your page.',$('vidIn')),
        ()=>{const r=q('theme',true,'Choose the look of your page','Tap a theme and a colour. Your page changes as you tap. Then press Done.',$('looks'));if(r)r.sk='Done';return r}];
      for(const f1 of list){const r=f1();if(r)return r}
      return press(fr?'Your page is ready. Next, see your QR code.':'Your page is ready. Next, see your QR code.')}
    if(S.step===1.5)return press('This is the back of your card. Move the QR code or change its colours if you like.');
    if(S.step===2.8)return{n,of,t:'Get your card, or start free',p:'Press "Get my card" to choose a design. Not ready? Press "Start for free" and your page goes live today.',el:$('sellBuy'),ok:1};
    if(S.step===2.5)return press(fr?'Your code is ready. Put your page on a card, or press "Publish my free profile" below.':'Your code is ready. Next, choose the design of your card.');
    const need=[['ship','Type the name for delivery','The person who will receive the card.'],['sphone','Type a phone number','The courier calls this number.'],['pin','Type your PIN code','Six digits. Your city fills in by itself.'],['addr','Type your address','House or office number, and the street.'],['city','Type your city',''],['state','Choose your state','']];
    const bad={ship:v=>!v.trim(),sphone:v=>!Auto.isMobile(v),pin:v=>!/^[1-9]\d{5}$/.test(v),addr:v=>v.trim().length<5,city:v=>!v.trim(),state:v=>!v.trim()};
    for(const [k,t,p] of need)if(bad[k](String(f[k]||'')))return{n,of,t,p,el:$(k)};return press('That is the last step. You get an email as soon as you pay.')}
  if(!$('home').hidden)return home();return null}
function home(){const P=Biz.planOf(),S=HT.S,go=$('heroGo'),name=$('heroName').value.trim();
  if(P.state==='trial')return{t:P.left===1?'Last free day':`${P.left} free days left`,p:`Your profile is live until ${day(P.until)}. Keep it for ${aday()}.`,act:()=>Pg.open('my','card'),go:'Keep my profile',tone:P.left<=2};
  if(P.state==='expired'&&P.kind==='trial')return{t:'Your page is locked',p:`We keep it until ${day(P.gone)}, then it is deleted for good. ${yr()} opens it again for a year.`,act:()=>Pg.open('my','card'),go:'Open it again',tone:1};
  if(P.state==='expired'||P.state==='grace')return{t:'Your year is over',p:`Nothing is deleted. ${yr()} brings your profile back for a year.`,act:()=>Pg.open('my','card'),go:'Bring it back',tone:1};
  if(P.state==='active')return null;
  if(S.who==='team')return{t:'Start here',p:`Press "${go.firstElementChild.textContent}". You need only your staff list.`,el:go,far:1};
  return name.length<2?{t:'Start: type your name',p:`Then press "${go.firstElementChild.textContent}". You pay nothing.`,el:$('heroName'),far:1}:{t:`Now press "${go.firstElementChild.textContent}"`,p:'Three more details, and your page is ready.',el:go,far:1}}
function live(){const P=Biz.planOf(),tail=P.state==='trial'?`Free until ${day(P.until)}. After that, ${aday()}.`:'';
  if(!did.has('open'))return{t:'See your page',p:'Press "Open my page". '+tail,el:$('liveOpen')};
  if(!did.has('copy'))return{t:'Send it to one friend',p:'Press "Copy my link", then paste it in WhatsApp. '+tail,el:$('liveCopy')};
  return{t:'Put it on a card',p:'One tap on a phone opens this page. The card carries the first year of the profile.',el:$('liveCard')}}
function team(){const T=Team.T,b=$('cNextBtn'),n=[0,1,1.5,2,2.5,3].indexOf(T.step)+1,of=6,press=p=>({n,of,t:`Press "${b.textContent.trim()}"`,p,el:b,ok:1});
  if(T.step===0){if(!$('cAdName').value.trim())return{n,of,t:'Type your name',p:'You will look after the cards for your company.',el:$('cAdName')};if(!mail($('cAdEmail').value))return{n,of,t:'Type your work email',p:'Your sign-in code and the bill go here.',el:$('cAdEmail')};
    return T.people.length?press(`${T.people.length} people added.`):{n,of,t:'Add your staff list',p:'Choose your Excel file. No file yet? Press the sample to see how it works.',el:$('cDrop')}}
  if(T.step===1)return did.has('cpick')?press('Every name is set on this card for you.'):{n,of,t:'Choose one card for everyone',p:'Tap a design, or upload your own.',el:$('cThumbs')};
  if(T.step===1.5)return press('Set the QR code once for everyone, then confirm the cards.');
  if(T.step===2)return press('Look through the profiles. Your people can add their own photo later.');
  if(T.step===2.5)return press('You can download the QR codes from your dashboard once the order is sent.');
  return press('Check the address and the number of cards first.')}

function show(e,far){if(!e)return;const card=e.closest('details:not([open])');if(card)card.open=true;e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  document.querySelectorAll('.glit').forEach(x=>x.classList.remove('glit'));const L=e.matches('input,select,textarea')?e.closest('label')&&e.closest('.f')||e:e;L.classList.add('glit');clearTimeout(litT);litT=setTimeout(()=>L.classList.remove('glit'),3600);
  if(e.matches('input,select,textarea,button,a'))e.focus({preventScroll:true})}
// Is there anything to read or press inside this part of the window? r: {left,top,right,bottom}
const TAKEN='button,a,input,select,textarea,label,summary,img,video,canvas,svg,p,h1,h2,h3,li,small,.vcount';
function covers(r){const L=new Set(),nx=Math.max(3,Math.ceil((r.right-r.left)/26)),ny=Math.max(3,Math.ceil((r.bottom-r.top)/18));
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const e=document.elementsFromPoint(Math.min(innerWidth-1,r.left+(r.right-r.left)*i/nx),r.top+(r.bottom-r.top)*j/ny).find(e=>!box.contains(e));const t=e&&e.id!=='gl'&&e.closest(TAKEN);if(t)L.add(t)}
  const hit=q=>q.width&&q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top;
  for(const e of L){if(e.matches('button,a,input,select,textarea,label,summary,img,video,canvas,svg'))return true;const g=document.createRange();g.selectNodeContents(e);if([...g.getClientRects()].some(hit))return true}return false}
let opened=false,openY=0,posN=0,fresh=0,mini=false,home0=false,posT;const GAP=()=>Math.min(24,Math.max(10,innerWidth*.02)),MINI=64;
// home page only: open or small, and how far up from the corner
// The visitor can drag Jinni anywhere on the screen. The spot is kept (as a share of the window, so it survives a resize); dropped back in the bottom right corner, he goes back to finding his own place.
const PK='happytap-jinni-pos';let pos=null,drag=null,moved=false;try{const p=JSON.parse(localStorage.getItem(PK)||'null');if(p&&isFinite(p.x)&&isFinite(p.y))pos=p}catch(e){}
const keepPos=()=>{try{pos?localStorage.setItem(PK,JSON.stringify(pos)):localStorage.removeItem(PK)}catch(e){}};
function putAt(){if(!box||!home0||!pos){if(box&&box.classList.contains('dragged')){box.style.left=box.style.top=box.style.right=box.style.bottom='';box.classList.remove('dragged')}return false}const W=innerWidth,H=innerHeight,w=box.offsetWidth||80,h=box.offsetHeight||80;
  box.classList.add('dragged');box.classList.remove('away');box.style.right='auto';box.style.bottom='auto';box.style.left=Math.round(Math.max(4,Math.min(W-w-4,pos.x*W)))+'px';box.style.top=Math.round(Math.max(4,Math.min(H-h-4,pos.y*H)))+'px';return true}
{const s=document.createElement('style');s.textContent='#guide.corner .gj,#guide.corner .gm{touch-action:none;cursor:grab}#guide.corner.dragging,#guide.corner.dragging *{cursor:grabbing!important;user-select:none}#guide.corner.dragging{transition:none!important;opacity:.92}';document.head.append(s)}
function place(){if(box.hidden||!home0)return;const g=GAP(),W=innerWidth,H=innerHeight,at0=b=>({left:W-g-MINI-18,right:W-g,top:H-b-MINI,bottom:H-b});let small=get()==='off'||scrollY>40||innerWidth>=900;
  if(pos&&!opened){if(small!==mini){mini=small;last='';draw();return}box.classList.toggle('mini',mini);putAt();return}
  if(opened)small=false;else if(!small){box.classList.remove('mini','away');box.style.bottom=g+'px';const q=box.getBoundingClientRect();small=covers({left:q.left-6,right:q.right,top:q.top-24,bottom:q.bottom})}
  if(small!==mini){mini=small;last='';draw();return}
  if(pos){box.classList.toggle('mini',mini);putAt();return}
  box.classList.toggle('mini',mini);if(!mini){box.classList.remove('away');if(!opened)box.style.bottom=g+'px';return}
  let b=-1;for(let k=0;k<6;k++)if(!covers(at0(g+k*52))){b=g+k*52;break}
  box.classList.toggle('away',b<0);if(b>=0)box.style.bottom=b+'px'}
function draw(){const g=next(),docked=HT.inMake()||window.Team?.view==='setup';box.hidden=!g;if(!g){last='';return}
  // where it sits: the bottom of the form, inside the live screen, or the corner of the home page
  const want=window.Team?.view==='setup'?$('cForm'):HT.inMake()?($('live').hidden?$('form'):$('live').querySelector('.txt')):document.body;if(box.parentNode!==want){want===document.body?want.append(box):want.prepend(box);box.style.bottom='';last=''}
  home0=!docked;if(docked){mini=false;box.classList.remove('mini','away','dragged');box.style.left=box.style.top=box.style.right=''}box.classList.toggle('corner',!docked);
  const isOff=get()==='off',k=JSON.stringify([g.n,g.of,g.t,g.p,isOff,docked,g.go,mini]);if(k===last)return;last=k;const was=at;at=g;fresh=Date.now();
  // on the Profile step the form follows Jinni: when his next thing is something else, it scrolls into view and lights up (the focus stays where it is, so typing is never cut off)
  if(docked&&HT.S.step===2&&!isOff&&g.el&&was&&was.el!==g.el&&!g.ok){const a=document.activeElement,typing=a&&a.matches&&a.matches('input,textarea')&&a!==g.el;if(!typing)setTimeout(()=>{if(at!==g)return;g.el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});const L=g.el.matches('input,select,textarea')?g.el.closest('.f')||g.el:g.el;L.classList.add('glit');clearTimeout(litT);litT=setTimeout(()=>L.classList.remove('glit'),3600)},250)}box.classList.toggle('off',isOff&&docked);box.classList.toggle('warn',!!g.tone);
  const jin=mini?`<span class="gj" id="gJin"></span>`:`<button type="button" class="gj" id="gJin" data-gd="swap" aria-label="${window.Jinni?esc(Jinni.name):'Jinni'}, your helper. Press to change the genie"><span class="jsw" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 9a8 8 0 0 1 14-3l2 2M20 3v5h-5M20 15a8 8 0 0 1-14 3l-2-2M4 21v-5h5"/></svg></span></button>`;
  box.innerHTML=mini?`<button type="button" class="gm" data-gd="swap" aria-label="${window.Jinni?esc(Jinni.name):'Jinni'}, your helper. Press to change the genie">${jin}${ic('eye')}</button><button type="button" class="gq" data-gd="open" aria-label="What to do next: ${esc(g.t)}"><b aria-hidden="true">?</b></button>`:isOff&&docked?`<button type="button" class="gon" data-gd="on">${ic('eye')}Show me what to do</button>`:
   `${jin}<div class="gt" role="status">${g.n?`<i class="gn">Step ${g.n} of ${g.of}</i>`:''}<b>${esc(g.t)}</b>${g.p?`<span>${esc(g.p)}</span>`:''}</div><div class="gb">${g.opt?`<button type="button" class="gs" data-gd="skip">${esc(g.sk||'Skip')}</button>`:''}<button type="button" class="gg" data-gd="go">${esc(g.go||'Show me')}</button></div><button type="button" class="gx" data-gd="off" aria-label="Hide the guide">${ic('close')}</button>`;
  const c=$('gJin');if(c&&window.Jinni)Jinni.set(c,mood());if(home0)place()}
addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('[data-fd]').forEach(e=>e.textContent=FD());document.querySelectorAll('[data-fk]').forEach(e=>e.textContent=Biz.keepNote());box=document.createElement('aside');box.id='guide';box.setAttribute('aria-label','What to do next');box.hidden=true;document.body.append(box);
  // drag Jinni: press on him and move more than a few pixels; a plain press still changes the genie
  box.addEventListener('pointerdown',e=>{if(!home0||e.button>0||!e.target.closest('.gj,.gm'))return;const r=box.getBoundingClientRect();drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,on:false}});
  addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.on){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6)return;drag.on=true;moved=true;box.classList.add('dragging');try{box.setPointerCapture(e.pointerId)}catch(x){}}
    e.preventDefault();pos={x:(e.clientX-drag.dx)/innerWidth,y:(e.clientY-drag.dy)/innerHeight};putAt()},{passive:false});
  const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const was=drag.on;drag=null;box.classList.remove('dragging');if(!was)return;setTimeout(()=>{moved=false},0);
    const r=box.getBoundingClientRect();if(innerWidth-r.right<70&&innerHeight-r.bottom<70){pos=null;keepPos();putAt();place();return}
    pos={x:r.left/innerWidth,y:r.top/innerHeight};keepPos();setTimeout(()=>{moved=false},0)};
  addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
  // the arrow keys move him too, once he has the focus (Shift for bigger steps); Home puts him back in his corner
  box.addEventListener('keydown',e=>{if(!home0||!e.target.closest('.gj,.gm'))return;if(e.key==='Home'){e.preventDefault();pos=null;keepPos();putAt();place();return}const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();const r=box.getBoundingClientRect(),s=e.shiftKey?80:20;pos={x:(r.left+d[0]*s)/innerWidth,y:(r.top+d[1]*s)/innerHeight};putAt();const q=box.getBoundingClientRect();pos={x:q.left/innerWidth,y:q.top/innerHeight};keepPos()});
  box.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false}},true);
  box.addEventListener('click',e=>{const b=e.target.closest('[data-gd]');if(!b)return;e.preventDefault();const v=b.dataset.gd;
    if(v==='swap'){fresh=Date.now();const j=$('gJin');j.classList.remove('still');window.Jinni?.next(j).then(n=>{if(n)b.setAttribute('aria-label',n+', your helper. Press to change the genie')});return}
    if(v==='open'){put('');opened=true;openY=scrollY;mini=false;last='';draw();box.querySelector('.gg')?.focus({preventScroll:true});return}if(v==='off'||v==='on'){put(v);opened=false;last='';draw();box.querySelector('button')?.focus();return}
    if(v==='skip'){skip.add(at.opt);draw();box.querySelector('.gg')?.focus();return}
    opened=false;if(at.act)at.act();else show(at.el)});
  addEventListener('scroll',()=>{if(box.hidden||!home0)return;if(opened&&Math.abs(scrollY-openY)>60)opened=false;if(!opened&&scrollY>40&&!mini)place();clearTimeout(posT);posT=setTimeout(place,140)},{passive:true});addEventListener('resize',()=>{clearTimeout(posT);posT=setTimeout(place,140)});
  // what the visitor has done already
  document.addEventListener('click',e=>{const q=s=>e.target.closest(s);if(q('#thumbs button,#gridThumbs button'))did.add('pick');if(q('#cThumbs button'))did.add('cpick');if(q('#liveOpen'))did.add('open');if(q('#liveCopy'))did.add('copy');setTimeout(draw,60)});
  document.addEventListener('input',()=>setTimeout(draw,60));
  const wait=()=>window.HT&&HT.S&&window.Pg&&window.Team?(draw(),setInterval(()=>{draw();if(home0&&!box.hidden&&!document.hidden&&(posN=(posN+1)%3)===0)place()},700)):setTimeout(wait,80);wait()});
// What Jinni is doing. He rests while the 3D card is being turned, and when the page is not in view.
const k0=()=>HT.inMake()&&!$('live').hidden,mood=()=>!at?'idle':k0()?'cheer':at.far||at.act||mini?'wave':'point';
setInterval(()=>{const c=$('gJin');if(!c||document.hidden||box.hidden||!window.Jinni)return;Jinni.set(c,mood());c.classList.toggle('still',Date.now()-fresh>9e3&&!c.matches(':hover'))},300);
window.Guide={draw,place,covers,next:()=>next(),get mini(){return mini},reset(){skip.clear();did.clear();last='';opened=false;put('');draw()},aday};
}
