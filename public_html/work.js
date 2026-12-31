// The work profile, at #work: a company's employee signs in with the email on the staff list and changes what the company admin allows,
// and picks one of the company's profile themes when the admin lets people choose. Only on the live site (it needs the server).
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const S=window.SRV;
let L=null,cur=null,ed=null,img=null,photoNew,msg='',err='',busy=false,loading=false,drawT=0;
const RIGHTS=[['photo','Photo'],['bio','A line about you'],['phone','Mobile number'],['email','Email'],['whatsapp','WhatsApp number'],['links','LinkedIn']];
const first=n=>(n||'').trim().split(/\s+/)[0]||'there';
const team=()=>({co:cur.co,d:cur.d,look:cur.look,theme:cur.theme,tint:cur.tint,on:cur.on||{},links:cur.links||{},themes:cur.themes,thPick:cur.themes.length>1});
const person=()=>({id:cur.pid,name:cur.name,title:cur.title,phone:ed.phone,wa:ed.wa,email:ed.email,bio:ed.bio,links:{linkedin:ed.li},th:ed.th,issues:[],_photo:img});
const pick=(f,max)=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k|0);c.height=Math.max(1,im.height*k|0);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c)};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u});

async function load(){if(loading)return;loading=true;err='';Pg.draw();
  try{const r=await S.api('emp/me');L=r.list||[];if(L.length===1)use(L[0])}catch(e){err=e.message;L=null}loading=false;Pg.draw()}
function use(x){cur=x;ed={bio:x.bio,phone:x.phone,wa:x.wa,email:x.email,li:x.li,th:x.th};img=null;photoNew=undefined;msg='';err='';
  if(x.photo){const i=new Image();i.onload=()=>{if(cur===x){img=i;paint()}};i.src=x.photo}}

function page(){
  if(!S)return{title:'Work profile',html:`<h1 tabindex="-1">Work profile</h1><p class="cap">On the live site, people whose company ordered HappyTap cards sign in here to check their profile.</p>`};
  if(!Auth.user)return{title:'Work profile',html:`<h1 tabindex="-1">Your work profile</h1><p class="cap">Did your company order a HappyTap card for you? Sign in with the work email your company put on the staff list. We send you a 6-digit code. There is no password.</p><div class="acts" style="justify-content:flex-start;margin-top:18px"><button type="button" class="btn" data-g="in">Sign in with my work email</button></div>`};
  if(loading||L===null&&!err)return{title:'Work profile',html:`<h1 tabindex="-1">Your work profile</h1><p class="cap">Looking for your card…</p>`};
  if(err&&!cur)return{title:'Work profile',html:`<h1 tabindex="-1">Your work profile</h1><p class="err" style="display:flex">${ic('alert')}<span>${esc(err)}</span></p><button type="button" class="btn line" data-g="again">Try again</button>`};
  if(!L.length)return{title:'Work profile',html:`<h1 tabindex="-1">Your work profile</h1><p class="cap">We could not find a company card for <b>${esc(Auth.user.email)}</b>. Ask your company admin which email is on the staff list, then sign in with that one.</p><div class="acts" style="justify-content:flex-start;margin-top:16px"><button type="button" class="btn line" data-g="out">Sign in with another email</button></div>`};
  if(!cur)return{title:'Work profile',html:`<h1 tabindex="-1">Choose a profile</h1><p class="cap">Your email is on more than one company's staff list.</p><div class="acts" style="justify-content:flex-start;flex-direction:column;align-items:stretch;margin-top:14px">${L.map((x,i)=>`<button type="button" class="btn line" data-g="use" data-v="${i}">${esc(x.co||'Your company')}: ${esc(x.name)}</button>`).join('')}</div>`};
  const R=cur.rights||{},co=esc(cur.co||'your company'),f=(k,l,v,a='')=>`<label class="f"><span class="lab">${l}</span><input class="t" data-w="${k}" value="${esc(v||'')}" ${a}></label>`;
  const locked=RIGHTS.filter(([k])=>!R[k]).map(([,l])=>l);
  let h=`<h1 tabindex="-1">Hi ${esc(first(cur.name))}</h1><p class="cap">This is the profile ${co} made for you. One tap on your card opens it.${cur.off?' Your company has turned your card off for now.':''}</p>
  <div class="wkg"><div class="wkp"><canvas id="wkPic" width="600" height="1290" role="img" aria-label="Your profile"></canvas>${cur.slug?`<a class="btn line" href="/${esc(cur.slug)}" target="_blank" rel="noopener">${ic('web')}Open my page</a>`:''}</div><div>
  <dl class="lockd"><div><dt>Name</dt><dd>${esc(cur.name)}</dd></div>${cur.title?`<div><dt>Job title</dt><dd>${esc(cur.title)}</dd></div>`:''}<div><dt>Company</dt><dd>${co}</dd></div></dl><p class="note">${ic('lock')}Printed on your card, so only your admin can change these.</p>`;
  if(R.photo)h+=`<label class="chip fpick" style="margin-top:14px">${ic('camera')}<span>${img||photoNew?'Change your photo':'Add your photo'}</span><input type="file" data-w="photo" accept="image/*" class="sr"></label>${img||cur.photo?` <button type="button" class="chip" data-g="nophoto">${ic('trash')}Remove photo</button>`:''}`;
  if(R.bio)h+=`<label class="f" style="margin-top:14px"><span class="lab">A line about you <em><span class="opt">Optional</span></em></span><textarea class="t" data-w="bio" rows="2" maxlength="140" placeholder="What you do, in one line">${esc(ed.bio||'')}</textarea></label>`;
  if(R.phone)h+=f('phone','Mobile number',ed.phone,'type="tel" inputmode="tel" autocomplete="tel"');
  if(R.email)h+=f('email','Email',ed.email,'type="email" inputmode="email" autocomplete="email"')+'<p class="note" style="margin-top:-6px">If you change it, sign in with the new email next time.</p>';
  if(R.whatsapp)h+=f('wa','WhatsApp number <em><span class="opt">If it is a different number</span></em>',ed.wa,'type="tel" inputmode="tel" autocomplete="off"');
  if(R.links)h+=f('li','Your LinkedIn <em><span class="opt">Optional</span></em>',ed.li,'inputmode="url" autocomplete="off" placeholder="linkedin.com/in/yourname"');
  if(cur.themes.length>1){const sel=cur.themes.find(t=>t.id===ed.th)||cur.themes[0];h+=`<div class="cthp"><h3 class="sh">Choose your profile theme</h3><p class="note" style="margin:0 0 8px">${co} chose these looks. Pick the one you like.</p><div class="cthr" role="radiogroup" aria-label="Profile theme">${cur.themes.map(t=>`<button type="button" role="radio" aria-checked="${t===sel}" data-g="th" data-v="${esc(t.id)}"><canvas width="105" height="150" data-wth="${esc(t.id)}" aria-hidden="true"></canvas><span>${esc(t.name)}</span></button>`).join('')}</div></div>`}
  if(locked.length)h+=`<p class="note" style="margin-top:14px">${ic('lock')}Set by ${co} for everyone: ${locked.join(', ')}.</p>`;
  h+=`${err?`<p class="err" style="display:flex">${ic('alert')}<span>${esc(err)}</span></p>`:''}${msg?`<p class="said" role="status">${ic('check')}<span>${esc(msg)}</span></p>`:''}
  <div class="acts" style="justify-content:flex-start;margin-top:16px"><button type="button" class="btn" data-g="save"${busy?' disabled':''}>${busy?'Saving…':'Save my profile'}</button>${L.length>1?`<button type="button" class="chip" data-g="list">Another company</button>`:''}</div></div></div>`;
  return{title:'Work profile',html:h}}

function paint(){if(!cur||!$('wkPic'))return;const X=team(),p=person();try{const c=Team.profile(p,X);$('wkPic').getContext('2d').drawImage(c,0,0)}catch(e){}
  document.querySelectorAll('[data-wth]').forEach(c=>{const t=cur.themes.find(t=>t.id===c.dataset.wth);if(!t)return;try{const pic=Team.profile({...p,th:''},{...X,thPick:false,look:t.look,theme:t.theme,tint:t.tint}),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(pic,0,0,600,860,0,0,c.width,c.width*860/600)}catch(e){}})}
const later=()=>{clearTimeout(drawT);drawT=setTimeout(paint,250)};

async function save(){if(busy)return;const R=cur.rights||{},d={uid:cur.uid,pid:cur.pid};
  if(R.bio)d.bio=ed.bio||'';if(R.phone)d.phone=ed.phone||'';if(R.email)d.email=ed.email||'';if(R.whatsapp)d.wa=ed.wa||'';if(R.links)d.li=ed.li||'';if(cur.themes.length>1)d.th=ed.th||'';
  if(R.photo&&photoNew!==undefined)d.photo=photoNew;busy=true;err='';msg='';Pg.draw();
  try{const r=await S.api('emp/save',d);const keep=img;use(r.item);if(photoNew===undefined&&keep&&r.item.photo)img=keep;L=L.map(x=>x.uid===r.item.uid&&x.pid===r.item.pid?r.item:x);msg=cur.slug?'Saved. Your page shows the change now.':'Saved. Your page goes live when your card is ready.'}catch(e){err=e.message}
  busy=false;Pg.draw()}

function add(){if(!window.Pg||Pg.routes.work)return;
  Pg.routes.work={title:'Work profile',draw:()=>{if(S&&Auth.user&&L===null&&!loading&&!err)setTimeout(load,0);return page()},after:()=>{paint();if(cur&&!img&&cur.photo)use(cur)},
    click(g,v){
      if(g==='in')Auth.need('work',()=>{L=null;cur=null;load()});
      else if(g==='again'){L=null;load()}
      else if(g==='out')Auth.out();
      else if(g==='use'){use(L[+v]);Pg.draw()}
      else if(g==='list'){cur=null;Pg.draw()}
      else if(g==='th'){ed.th=v===cur.themes[0].id?'':v;document.querySelectorAll('[data-g="th"]').forEach(b=>b.setAttribute('aria-checked',b.dataset.v===v));paint()}
      else if(g==='nophoto'){img=null;photoNew='';Pg.draw()}
      else if(g==='save')save()},
    input(t){const k=t.dataset.w;if(!k||k==='photo'||!ed)return;ed[k]=t.value;msg='';later()},
    change(t){if(t.dataset.w!=='photo'||!t.files[0])return;pick(t.files[0],900).then(c=>{img=c;photoNew=c.toDataURL('image/jpeg',.86);msg='';Pg.draw()},()=>{err='That file is not a picture we can read.';Pg.draw()})}};
  const st=document.createElement('style');st.textContent='.wkg{display:grid;grid-template-columns:260px minmax(0,1fr);gap:24px;align-items:start;margin-top:18px}.wkp{display:grid;gap:10px;position:sticky;top:16px}.wkp canvas{width:100%;height:auto;border-radius:22px;border:6px solid #1d1f18;background:#fff}@media(max-width:760px){.wkg{grid-template-columns:minmax(0,1fr)}.wkp{position:static;max-width:240px;justify-self:center}}';document.head.append(st);
  if(location.hash==='#work')Pg.route()}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>setTimeout(add,0));else add();
}
