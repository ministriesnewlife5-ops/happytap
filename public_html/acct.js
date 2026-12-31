// Accounts and emails, as a preview: no message leaves this page and no password is asked for.
//  Mail: the automatic emails. Each one can be switched off or reworded on the admin panel's Emails page.
//        What "goes out" is kept in an outbox on this device, so every step can show the email it sends.
//  Auth: building a card or a profile is free. Saving it asks for a sign-in: Google, email or phone number.
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const UKEY='happytap-alt-user',MKEY='happytap-alt-mail',OKEY='happytap-alt-outbox';
const show=g=>{if(!g.open)g.showModal?g.showModal():g.setAttribute('open','');g.scrollTop=0};

// ---------- emails ----------
// kind: [group, name, who gets it, when it goes, subject, body]. Words in {braces} are filled in for each person.
const TPL={
 welcome:['Account','Welcome','A new customer','Right after the first sign-in','Welcome to HappyTap, {first}','Hi {first},\n\nYour HappyTap account is ready. Your card and your profile are saved to it, so you can open them on any phone or computer.\n\nSign in at happytap.in with {signin}.'],
 signin_help:['Account','How to sign in','A customer or a company','When you create a company account, or send sign-in help from the admin panel','How to sign in to HappyTap','Hi {first},\n\nSign in at happytap.in with this email address: {signin}\n\nPress Continue with Google if it is a Google account. Or press Continue with email and type the 6-digit code we send you. There is no password to remember.'],
 emp_login:['Account','Employee sign-in details','Each employee of a company','When HappyTap approves the company order','{first}, your {company} card is being made','Hi {first},\n\n{company} has ordered a HappyTap card for you. Your profile is already made from the staff list.\n\nSee your profile: {link}\n\nTo change it later, open {edit} and sign in with {signin}: press Continue with Google, or ask for a 6-digit code by email. There is no password to remember.'],
 order:['Order, single card','Order confirmation, with the invoice','The customer','When the payment succeeds','Order {order} confirmed','Hi {first},\n\nThank you. We have your payment of {amount} for the {card} card, and the invoice is attached.\n\nYour card joins the next print run. We email you when it is printed and again when it ships.'],
 processing:['Order, single card','Processing','The customer','When the order is checked and queued','Order {order} is being prepared','Hi {first},\n\nOrder {order} has passed our checks and is in the queue for the next print run.'],
 printing:['Order, single card','Printing started','The customer','When the card enters a print run','Your HappyTap card is being printed','Hi {first},\n\nOrder {order} is on the press. Printing and the chip check take about two working days.'],
 shipped:['Order, single card','Shipped, with the tracking link','The customer','When the courier and tracking number are saved','Your HappyTap card is on its way','Hi {first},\n\nOrder {order} has been handed to {courier}.\n\nTracking number: {awb}\n{link}'],
 out:['Order, single card','Out for delivery','The customer','When the courier is out with the parcel','Your HappyTap card arrives today','Hi {first},\n\nOrder {order} is out for delivery today with {courier}.'],
 delivered:['Order, single card','Delivered','The customer','When the proof of delivery is saved','Your HappyTap card has arrived','Hi {first},\n\nOrder {order} was delivered. Tap the card on any phone and your profile opens.\n\nYour profile: {profile}\n\nHow do you like the card? Sign in at happytap.in, open Your account and give it a rating.'],
 cancelled:['Order, single card','Cancelled','The customer','When the order is cancelled','Order {order} was cancelled','Hi {first},\n\nOrder {order} has been cancelled. Any payment goes back to the same account in 5 to 7 working days.'],
 co_received:['Company order, on credit','Order received','The company admin','When the company presses Send to print','We have your order {order}','Hi {first},\n\nWe have the order for {n} cards for {company}. There is nothing to pay now.\n\nWe check the designs, approve your credit and email the bill. Printing starts as soon as the order is approved.'],
 co_approved:['Company order, on credit','Approved: the bill and the credit terms','The company admin','When HappyTap approves the order and the credit','Order {order} approved. Bill {bill} attached','Hi {first},\n\nOrder {order} is approved and the {n} cards have gone to print.\n\nBill {bill}: {amount}, on {days} days of credit. Please pay by {due}.\n\nThe bill is attached.'],
 co_shipped:['Company order, on credit','Shipped, with the tracking number','The company admin','When the courier and tracking number are saved','Your HappyTap cards are on their way','Hi {first},\n\nOrder {order}, {n} cards for {company}, has been handed to {courier}.\n\nTracking number: {awb}\n{link}'],
 co_delivered:['Company order, on credit','Delivered','The company admin','When the order is marked delivered','Your HappyTap cards have arrived','Hi {first},\n\nOrder {order} was delivered: {n} cards for {company}.\n\nHand each card to its owner. Each person opens their own link, checks the details and goes live. You can send the invites again from your dashboard, under Invites.\n\nThe bill for this order is in your dashboard, under Orders.'],
 co_remind:['Company order, on credit','Payment reminder','The company admin','3 days before the due date, and on the day','Bill {bill} is due on {due}','Hi {first},\n\nA reminder that bill {bill} for {amount} is due on {due}.\n\nPay by bank transfer or UPI with the details on the bill, or with the Pay now link in your dashboard.'],
 co_paid:['Company order, on credit','Payment received','The company admin','When HappyTap records the payment','Payment received for bill {bill}','Hi {first},\n\nThank you. We have received {amount} for bill {bill}. Nothing more is due on order {order}.']};
const CFG=Object.assign({name:'HappyTap',from:'hello@happytap.in',reply:'support@happytap.in',off:{},text:{}},get(MKEY,{}));
let OUT=get(OKEY,[]),hideT=0;
const Mail=window.Mail={TPL,cfg:CFG,
  keep:()=>set(MKEY,CFG),
  tpl:k=>{const t=TPL[k],x=CFG.text[k]||{};return{kind:k,group:t[0],name:t[1],to:t[2],when:t[3],sub:x.sub??t[4],body:x.body??t[5],on:!CFG.off[k],edited:!!CFG.text[k]}},
  fill:(k,v={})=>{const t=Mail.tpl(k),f=s=>s.replace(/\{(\w+)\}/g,(m,key)=>v[key]??'');return{sub:f(t.sub),body:f(t.body)}},
  out:()=>OUT,
  clear:()=>{OUT=[];set(OKEY,OUT)},
  // "send": nothing leaves the page. The email is written out, kept in the outbox and announced on screen.
  send(kind,to,vars={},o={}){if(!TPL[kind]||CFG.off[kind]||!to)return null;if(window.SRV){const st=SRV.staff&&SRV.admin;SRV.api('mail',{kind,to,vars,staff:st?1:0,order:o.order||''}).catch(e=>{if(st)SRV.say('The email to '+to+' did not go: '+e.message)})}const m={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),kind,to,n:o.n||1,files:o.files||[],...Mail.fill(kind,vars)};
    OUT.unshift(m);OUT=OUT.slice(0,60);set(OKEY,OUT);if(!o.quiet)toast(m);window.Desk?.mailed?.();return m},
  view(m){if(!m)return;$('mailName').textContent=TPL[m.kind]?TPL[m.kind][1]:'Email';
    $('mailBody').innerHTML=`<dl class="mailh"><div><dt>From</dt><dd>${esc(CFG.name)} &lt;${esc(CFG.from)}&gt;</dd></div><div><dt>To</dt><dd>${esc(m.to)}${m.n>1?` and ${m.n-1} more`:''}</dd></div><div><dt>Subject</dt><dd><b>${esc(m.sub)}</b></dd></div></dl><div class="mailb">${m.body.split('\n').map(l=>l?`<p>${esc(l)}</p>`:'').join('')}<p class="cap">${esc(CFG.name)}. Replies go to ${esc(CFG.reply)}.</p></div>${m.files.length?`<p class="mailf">${m.files.map(f=>`<span class="st">${ic('clip')}${esc(f)}</span>`).join(' ')}</p>`:''}<p class="note">This is a preview, so no email left this page. On the live site the same email is sent at this step.</p>`;show($('mailD'))}};
// the notice sits in the sheet that is open, so it stays in front; when that sheet closes it moves back to the page
const place=t=>{const host=[...document.querySelectorAll('dialog[open]')].pop()||document.body;if(t.parentNode!==host)host.append(t)};
document.addEventListener('close',()=>{const t=$('toast');if(t&&!t.hidden)setTimeout(()=>place(t),0)},true);
function toast(m){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');t.innerHTML=`${ic('mail')}<span></span><button type="button" class="lk" data-tv>View</button><button type="button" class="tx" aria-label="Close this notice">${ic('close')}</button>`;
    t.onclick=e=>{if(e.target.closest('[data-tv]')){const mm=OUT.find(x=>x.id===t.dataset.id);t.hidden=true;Mail.view(mm)}else if(e.target.closest('.tx'))t.hidden=true}}
  place(t);
  t.dataset.id=m.id;t.querySelector('span').innerHTML=`<b>Email to ${esc(m.to)}${m.n>1?` and ${m.n-1} more`:''}</b>${esc(m.sub)}`;t.hidden=false;clearTimeout(hideT);hideT=setTimeout(()=>t.hidden=true,o_ms)}
let o_ms=6500;Mail.hold=ms=>o_ms=ms;Mail.toast=m=>m&&toast(m);

// ---------- sign-in ----------
let U=get(UKEY,null),then=null,why='card',way='',code='',sentTo='';
const first=n=>(n||'').trim().split(/\s+/)[0]||'there';
const WHY={staff:['HappyTap admin','Sign in with the email address that is on the staff list.'],card:['Sign in to save your card','Your card and profile are ready. Sign in once and they are saved to you.'],profile:['Sign in to save your profile','Your profile is ready. Sign in once to save it and get your link.'],team:['Sign in to save your team','Your staff list and card are ready. Sign in once and the order can go to print.'],work:['Sign in to your work profile','Use the work email your company put on the staff list. We send you a 6-digit code. There is no password.'],any:['Sign in','Open your saved card, profile and orders.']};
const guess=()=>{const f=window.HT?.S?.f||{},t=window.Team?.T||{},team=why==='team';return{name:(team?t.admin?.name:f.name)||f.name||t.admin?.name||'',email:(team?t.admin?.email:f.email)||f.email||t.admin?.email||'',phone:(team?'':f.phone)||''}};
const SV=window.SRV;
async function entered(r){const went=await SV.adopt(r);if(SV.admin||went==='reload'){location.reload();return}done({name:r.user.name||guess().name,email:r.user.email,phone:r.user.phone||guess().phone,how:r.user.how},r.new)}
const Auth=window.Auth={get user(){return U},
  need(reason,fn){if(U){fn&&fn(U);return true}why=WHY[reason]?reason:'any';then=fn||null;way='';code='';paint();show($('authD'));return false},
  out(){if(SV){SV.flush?.().finally(()=>SV.api('auth/out').finally(()=>location.href='/'));return}U=null;try{localStorage.removeItem(UKEY)}catch(e){}chip();window.Desk?.fresh?.()},
  open(){if(U)account();else Auth.need('any')},account(m){if(U)account(m)},
  // used by tests and by the films: sign in without the sheet
  as(u){U={name:u.name||'',email:u.email||'',phone:ten(u.phone),how:u.how||'email',at:Date.now()};set(UKEY,U);chip();return U}};
// the welcome email goes once, the first time an email or a mobile number signs in on this device
const ten=p=>String(p||'').replace(/\D/g,'').slice(-10);
function done(u,isNew){u={...u,phone:ten(u.phone)};const key=u.email||u.phone,K=get('happytap-alt-known',[]),fresh=SV?!!isNew:!K.includes(key);if(fresh){K.push(key);set('happytap-alt-known',K.slice(-40))}U={...u,at:Date.now()};set(UKEY,U);$('authD').close();chip();window.Grow?.hit('s');
  if(fresh)Mail.send('welcome',u.email||'+91 '+u.phone,{first:first(u.name),signin:u.how==='phone'?'your mobile number':u.how==='google'?'Google':'your email'});
  const f=then;then=null;f&&f(U)}
function paint(){const g=guess(),W=WHY[why];$('authName').textContent=W[0];let h='';
  if(!way)h=`<p class="cap">${W[1]}${SV?.admin?'':' Building and trying stays free.'}</p><div class="authw">${SV?.google?'<div id="gBtn" style="min-height:44px;display:grid;justify-items:center"></div><p class="err" id="auErr0" role="alert"></p>':''}${[...(SV?[]:[['google','web','Continue with Google']]),['email','mail','Continue with email'],['phone','phone','Continue with phone number']].filter(([k])=>k!=='phone'||!window.Biz||Biz.CFG.auth.phone).map(([k,i,l])=>`<button type="button" class="btn line" data-way="${k}">${ic(i)}${l}</button>`).join('')}</div><p class="note">One account holds your card, your profile and your orders. No password is needed to start.</p>`;
  else if(way==='google')h=`<p class="cap">On the live site this button opens Google's own sign-in window, and Google sends back your name and email. In this preview Google is not asked, so check them here.</p>
    <label class="f"><span class="lab">Name</span><input class="t" id="auName" autocomplete="name" autocapitalize="words" value="${esc(g.name)}"></label><label class="f"><span class="lab">Email</span><input class="t" id="auEmail" type="email" inputmode="email" autocomplete="email" value="${esc(g.email)}"></label>
    <p class="err" id="auErr" role="alert"></p><div class="acts"><button type="button" class="btn" data-au="google">Continue</button><button type="button" class="chip" data-way="">Another way</button></div>`;
  else if(!code)h=way==='email'?`<p class="cap">We email you a 6-digit code. No password to remember.</p><label class="f"><span class="lab">Email</span><input class="t" id="auEmail" type="email" inputmode="email" autocomplete="email" enterkeyhint="send" value="${esc(g.email)}"></label><p class="err" id="auErr" role="alert"></p><div class="acts"><button type="button" class="btn" data-au="send">Email me a code</button><button type="button" class="chip" data-way="">Another way</button></div>`
    :`<p class="cap">We text a 6-digit code to your mobile. No password to remember.</p><label class="f"><span class="lab">Mobile number</span><input class="t" id="auPhone" type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="send" value="${esc(g.phone)}"></label><p class="err" id="auErr" role="alert"></p><div class="acts"><button type="button" class="btn" data-au="send">Text me a code</button><button type="button" class="chip" data-way="">Another way</button></div>`;
  else h=`<p class="cap">We sent a 6-digit code to <b>${esc(sentTo)}</b>.</p>${SV?'<p class="note">It arrives within a minute. Look in the spam folder too. It works for 10 minutes.</p>':`<p class="found" style="margin-top:10px"><b>Preview</b><span>No ${way==='email'?'email':'text message'} is sent from this page. Your code is <b id="auShow">${code}</b>.</span></p>`}
    <label class="f"><span class="lab">6-digit code</span><input class="t" id="auCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" enterkeyhint="done" placeholder="000000"></label><p class="err" id="auErr" role="alert"></p><div class="acts"><button type="button" class="btn" data-au="check">Verify and save</button><button type="button" class="chip" data-au="again">Send it again</button></div>`;
  $('authBody').innerHTML=h;if(!way&&SV?.google)SV.gbtn?.($('gBtn'),entered,m=>{const x=$('auErr0');if(x){x.textContent=m;x.style.display='flex'}})}
const fail=(t,id)=>{const e=$('auErr');e.textContent=t;e.style.display='flex';$(id)?.focus()};
function act(a){const g=guess();
  if(a==='google'){const name=$('auName').value.trim(),email=$('auEmail').value.trim().toLowerCase();if(name.length<2)return fail('Type your name.','auName');if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return fail('Type the email of your Google account.','auEmail');done({name,email,phone:g.phone,how:'google'});return}
  if(a==='send'||a==='again'){if(a==='send'){if(way==='email'){const v=$('auEmail').value.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return fail('That email does not look complete.','auEmail');sentTo=v}
      else{const v=Auto.phone($('auPhone').value);if(!Auto.isMobile(v))return fail('Type a 10-digit mobile number.','auPhone');sentTo='+91 '+v.replace(/\D/g,'').slice(-10)}}
    if(SV){const B=document.activeElement;if(B?.tagName==='BUTTON')B.disabled=true;SV.api('auth/send',{email:sentTo}).then(()=>{code='sent';paint();$('auCode').focus()},e=>{if(B)B.disabled=false;fail(e.message,'auEmail')});return}
    code=String(100000+Math.floor(Math.random()*9e5));paint();$('auCode').focus();return}
  if(a==='check'&&SV){SV.api('auth/check',{email:sentTo,code:$('auCode').value,name:g.name}).then(entered).catch(e=>fail(e.message,'auCode'));return}
  if(a==='check'){if($('auCode').value.replace(/\D/g,'')!==code)return fail('That is not the code. Check it and try again.','auCode');
    done(way==='email'?{name:g.name,email:sentTo,phone:g.phone,how:'email'}:{name:g.name,email:g.email,phone:sentTo.replace(/\D/g,'').slice(-10),how:'phone'})}}
// the account sheet: who is signed in, the emails they have been sent, sign out
function account(msg){$('authName').textContent='Your account';const me=String(U.email||window.HT?.S?.f?.email||'').toLowerCase(),mine=OUT.filter(m=>me&&String(m.to||'').toLowerCase()===me).slice(0,8),ph=ten(U.phone);
  $('authBody').innerHTML=`<p class="pdl"><span class="av">${esc((U.name||U.email||'?').trim()[0].toUpperCase())}</span><span><b>${esc(U.name||'HappyTap customer')}</b><br><span class="cap">${esc([U.email,ph&&'+91 '+ph.slice(0,5)+' '+ph.slice(5)].filter(Boolean).join(', '))}. Signed in with ${U.how==='google'?'Google':U.how==='phone'?'a phone code':'an email code'}.</span></span></p>
  <h3 style="margin-top:16px">Emails sent to you</h3>${mine.length?`<div class="plist">${mine.map(m=>`<button type="button" class="prow" data-mail="${m.id}"><span><b>${esc(m.sub)}</b><small>${esc(m.to)}, ${new Date(m.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</small></span><span class="st">${ic('eye')}Open</span></button>`).join('')}</div>`:'<p class="note">None yet. Each step of an order sends one.</p>'}${window.Grow?Grow.acct():''}
  <div class="acts" style="justify-content:flex-start"><button type="button" class="chip" data-au="out">${ic('power')}Sign out</button></div><p class="said" role="status"${msg?'':' hidden'}>${msg?ic('check')+esc(msg):''}</p>`;show($('authD'))}
function chip(){const b=$('acctBtn');if(!b)return;b.innerHTML=U?`<span class="av">${esc((U.name||U.email||U.phone||'?').trim()[0].toUpperCase())}</span><span class="an">${esc(first(U.name||U.email))}</span>`:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5a7.5 7.5 0 0115 0"/></svg><span class="si">Sign in</span>';b.setAttribute('aria-label',U?`Your account, ${U.name||U.email||U.phone}`:'Sign in');b.classList.toggle('in',!!U);editBtn(b)}
// signed in on the website: an Edit my profile button beside the account chip opens the profile editor
function editBtn(b){tapEdit();if(window.SRV&&SRV.admin)return;let e=$('editProfBtn');if(!e){if(!document.getElementById('editProfCss')){const s=document.createElement('style');s.id='editProfCss';s.textContent='#editProfBtn{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 16px;border-radius:99px;border:2px solid #C3E86D;background:transparent;color:#C3E86D;font:700 15px Manrope,sans-serif;white-space:nowrap;cursor:pointer;flex:none}#editProfBtn:hover{background:#C3E86D;color:#14160F}#editProfBtn svg{width:18px;height:18px;flex:none}#editProfBtn[hidden]{display:none}@media(max-width:1500px){#editProfBtn span{display:none}#editProfBtn{padding:0;width:44px;justify-content:center}}';document.head.append(s)}
  e=document.createElement('button');e.type='button';e.id='editProfBtn';e.innerHTML=`${ic('edit')}<span>Edit my profile</span>`;e.setAttribute('aria-label','Edit my profile');b.after(e);
  e.addEventListener('click',openEdit)}
  e.hidden=!U}
// the same button in the Touch it to a phone section, beside Tap the card. It shows on every screen size, signed in or not:
// a visitor who is not signed in is asked to sign in first, then the profile editor opens.
function tapEdit(){let t=$('tapEditBtn');const tb=$('tapBtn');if(!t&&tb){if(!document.getElementById('tapEditCss')){const s=document.createElement('style');s.id='tapEditCss';s.textContent='#tapEditBtn{margin-left:10px}#tapEditBtn[hidden]{display:none}@media(max-width:600px){#tapEditBtn{margin-left:0;margin-top:10px}#tapBtn,#tapEditBtn{display:flex;width:100%;justify-content:center}}';document.head.append(s)}
    t=document.createElement('button');t.type='button';t.id='tapEditBtn';t.className='btn line';t.innerHTML=`${ic('edit')}Edit my profile`;tb.after(t);t.addEventListener('click',()=>U?openEdit():window.Auth&&Auth.need?Auth.need('any',openEdit):openEdit())}
  if(t)t.hidden=false}
function openEdit(){if(!window.HT)return;const card=!!(HT.S.orderNo&&HT.S.paid)||(window.Biz?Biz.orders.some(o=>(o.lines||[]).some(l=>l.k==='card'||l.k==='replace')):false);HT.open(2,HT.S.mode==='free'||!card?'free':'card')}
addEventListener('DOMContentLoaded',()=>{
  document.body.insertAdjacentHTML('beforeend',`<dialog id="authD" class="sheet"><div class="hd"><h2 id="authName"></h2><button class="rb" id="authClose" aria-label="Close">${ic('close')}</button></div><div class="pdin" id="authBody"></div></dialog><dialog id="mailD" class="sheet"><div class="hd"><h2 id="mailName"></h2><button class="rb" id="mailClose" aria-label="Close">${ic('close')}</button></div><div class="pdin" id="mailBody"></div></dialog>`);
  for(const k of ['auth','mail']){const g=$(k+'D');$(k+'Close').onclick=()=>g.close();g.addEventListener('click',e=>{if(e.target===g)g.close()})}
  $('authD').addEventListener('close',()=>{then=null});
  $('authBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if('way' in d){way=d.way;code='';paint();$('authBody').querySelector('input')?.focus();return}
    if(d.mail){Mail.view(OUT.find(m=>m.id===d.mail));return}
    if(d.au==='out'){$('authD').close();Auth.out();return}
    if(d.au)act(d.au)});
  $('authBody').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;e.preventDefault();$('authBody').querySelector('.acts .btn')?.click()});
  $('authBody').addEventListener('input',()=>{const e=$('auErr');if(e){e.textContent='';e.style.display='none'}});
  $('acctBtn')?.addEventListener('click',()=>Auth.open());chip()});
}
