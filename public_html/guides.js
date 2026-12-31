// What the website says, kept editable from the admin panel (Website: Pages and text, Articles):
// the announcement bar, the words at the top of the home page, the questions, the policy pages,
// the guides and the comparison page. Nothing here is fetched: it is text kept with the site's settings.
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const FAQ0=[['Does the other person need an app?','No. Your profile opens in their normal phone browser.','faq-app'],['What if I change my number or job?','Edit your profile and every card you have already handed out shows the new details. The name printed on the card stays as it is.','faq-edit'],
 ['Will it work on older phones?','Yes. Phones without NFC can scan the QR code on the back.','faq-qr'],['Can I try the profile before I buy a card?',`Yes. The profile is free for ${window.Biz?+Biz.CFG.plan.free:30} days, with no card needed to start. If you do not keep it, it is then locked, and deleted for good ${window.Biz?+Biz.CFG.plan.wipe:90} days after you made it.`,'faq-free'],
 ['What does it cost after that?','A card carries the first year of its profile. After that, a profile is ₹{plan} a year. You choose each year whether to keep it, and nothing is sold for life.','faq-cost'],
 ['What happens if I do not renew?','Your profile rests: people who tap your card see a short page saying it is not active. Nothing is deleted, and it is back the moment you renew.','faq-renew'],
 ['How do I get paid through the UPI button?','Add your UPI ID to your profile. When someone taps Pay UPI on their phone, their own UPI app opens with your ID filled in, and they enter the amount and approve it with their PIN. The money goes straight from their bank to yours. Happytap never holds it and takes no cut.','faq-upi'],
 ['What is spot UV?','A raised, glossy layer printed only on parts of the artwork. You feel it with your thumb and it catches the light when the card moves.','faq-uv']];
const PAGES0={
 shipping:{title:'Delivery',draft:true,on:true,body:`## How a card is made
Each card is printed with your name, so it is made after you pay. Cards are printed in runs, and yours joins the next one.

## When it arrives
- We hand most orders to the courier within 5 to 10 days of payment.
- After that, the time depends on the courier company and on where you live.
- You get an email with the tracking number when the parcel leaves us.

## Where we deliver
We deliver within India only. If you live outside India, send us a WhatsApp message with your country and we will tell you if we can send it.

## Delivery charges
The charge for your PIN code is shown at checkout before you pay.

## If the address is wrong
Tell us on WhatsApp before the parcel leaves and we will correct it. Once it is with the courier, a second delivery may be charged.`},
 returns:{title:'Returns and refunds',draft:true,on:true,body:`## A card with your name on it
A card printed with your name cannot be sold to anyone else, so it cannot be returned for a change of mind.

## If something is wrong
If the card arrives damaged, has a printing mistake that is ours, or does not tap or scan, tell us within 7 days of delivery. Open Follow an order, press Report a problem and add a photo. We send a replacement free, or refund you: your choice.

## Other products
A product without your name on it can be returned unused within 7 days of delivery.

## Refunds
A refund goes back the way you paid, within 5 to 7 working days of our reply.

## The yearly profile plan
You can stop renewing at any time. The plan runs until the date it is paid for, and a part of a year is not refunded.`},
 privacy:{title:'Privacy',draft:true,on:true,body:`## What we keep
- Your name, mobile number, email and delivery address, to make and deliver your order.
- What you put on your profile, so we can show it to people who tap your card.
- The details a visitor leaves on your profile. These belong to you, and only you see them.

## What we never see
Payments are taken by our payment partner. Your card number, UPI PIN and bank password never reach us.

## Who else sees your details
Only the people who need them to do their job: the printer, the courier, the payment partner and the email service.

## Your choices
You can edit or delete your profile at any time. To have your account and its data removed, write to us from the email you signed up with.

A free profile that is not kept is deleted by itself ${Biz.CFG.plan.wipe} days after it was made, with its photos, numbers and leads. Our backup copies may hold it for some time after that.`},
 terms:{title:'Terms of use',draft:true,on:true,body:`## Your profile
You are responsible for what you put on your profile. Do not post anything unlawful, misleading or that belongs to someone else.

## Your card
You approve the design before it is printed. Check the spelling of your name and details: a card is printed exactly as approved.

## The free profile
A profile made without a card is free for ${Biz.CFG.plan.free} days. If you do not keep it by then, with a card or a paid year, it is locked: visitors see a short notice, and you can open it again by paying. A profile that stays locked is deleted for good ${Biz.CFG.plan.wipe} days after it was made, with its link, photos, numbers and leads. We email you before it is locked, and again before it is deleted.

## The yearly plan
A card carries the first year of its profile. After that the profile is renewed by the year at the price shown on the website when you renew. If you do not renew, the profile rests until you do.

## Our part
We keep the service running and your data backed up. We may change these terms, and we tell you by email before a change takes effect.`}};
const ARTS0=[
 {id:'a1',slug:'how-an-nfc-card-works',title:'How an NFC business card works',sum:'What happens in the second between the tap and your details on their screen.',on:true,body:`A HappyTap card has a small chip under the print. It holds one thing: the web address of your profile.

## The tap
When someone holds the card near the back of their phone, the phone reads that address and offers to open it. Most phones made in the last few years do this with no app. Your profile then opens in their normal browser.

## The save
Your profile has a Save contact button. One press puts your name, number and email into their phone contacts, spelled the way you spelled them.

## If their phone will not read it
Turn the card over. The QR code on the back opens the same profile through the camera.

## Why the card never goes out of date
The chip holds only the address, never your details. Change your number or your job on your profile and every card you have handed out shows the new details from that moment.`},
 {id:'a2',slug:'nfc-card-or-qr-code',title:'NFC tap or QR code: which one to use',sum:'They open the same profile. Each one is better in a different moment.',on:true,body:`Every HappyTap card has both, so you never have to choose in advance.

## Use the tap when
- You are face to face and the other person has their phone in their hand.
- You want the moment to feel quick: it takes about a second.

## Use the QR code when
- Their phone does not read the tap, or they are not sure where to hold it.
- You are showing it at a distance: on a screen, a slide, a stall banner or a video call background.
- You want it printed on something else: a brochure, a bill, a shop window.

## One thing to remember
A tap and a scan lead to the same place. My HappyTap shows you how many of each you get, so you can see which one your customers prefer.`},
 {id:'a3',slug:'more-google-reviews-with-a-tap',title:'Getting more Google reviews with a tap',sum:'Most happy customers never leave a review because finding the page takes too long.',on:true,body:`A customer who has just had a good experience will usually say yes when you ask for a review. Most of them still never write it, because by the time they have found your business page the moment has passed.

## Make it one step
A review stand or a review card opens your review page directly. The customer taps, and the stars are already on their screen.

## Ask at the right moment
- Right after you hand over the finished job or the bill.
- When the customer has just thanked you.

## Keep it fair
Ask every customer the same way, and never offer anything in return for a good rating. An honest mix of reviews is what people trust.

## Where to put it
On the counter beside the billing point, on each table, or on the back of your own card.`},
 {id:'a4',slug:'one-card-for-the-whole-team',title:'One card design for the whole team',sum:'How a company sets up cards for many people from one staff list.',on:true,body:`Ordering for a team does not mean filling in a form for each person.

## From a sheet
Drop in your staff list as an Excel or CSV file. HappyTap reads the names, job titles, numbers and emails, and shows you anything that needs fixing before a single card is made.

## One design, every name
You choose one card design. Each person's name and title are set on it for you, and you confirm the designs before they go to print.

## You stay in charge
The company panel shows who has a card, who has opened their profile and how often each card is used. You decide which details each person may change themselves.

## When someone leaves
Turn their card off in the panel. Their profile stops at once, and you can order a card for the person who takes over.`}];
const CMS=Biz.merge({bar:{on:false,text:'',label:'',link:''},home:{h1:'',lead:'',end:''},faq:null,pages:JSON.parse(JSON.stringify(PAGES0)),arts:null,cmp:{on:true}},Biz.get('cms',{}));
const keep=()=>Biz.set('cms',CMS),arts=()=>CMS.arts||ARTS0,faqs=()=>(CMS.faq||FAQ0).map(([q,a,v])=>[q,String(a).replace('{plan}',Biz.CFG.plan.price),v===undefined?(FAQ0.find(x=>x[0]===q)||[])[2]||'':v]);
// plain text to a page: a blank line ends a paragraph, "## " starts a heading, "- " starts a list item
const rich=t=>{const out=[];let list=[];const flush=()=>{if(list.length){out.push('<ul>'+list.map(l=>`<li>${esc(l)}</li>`).join('')+'</ul>');list=[]}};
  for(const blk of String(t||'').replace(/\r/g,'').split(/\n{2,}/)){for(const ln of blk.split('\n')){const s=ln.trim();if(!s)continue;if(s.startsWith('## ')){flush();out.push(`<h2>${esc(s.slice(3))}</h2>`)}else if(/^[-•]\s+/.test(s))list.push(s.replace(/^[-•]\s+/,''));else{flush();out.push(`<p>${esc(s)}</p>`)}}flush()}return out.join('')};
const head=(t,p)=>`<div class="pghead"><h1 tabindex="-1">${esc(t)}</h1>${p?`<p>${esc(p)}</p>`:''}</div>`;
const slugOf=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);

// ---------- the comparison page ----------
const cmpRows=()=>[['Change your details after it is printed',['no','No. A change means a reprint'],['part','Only with a code that can be edited'],['yes','Yes, any time']],
 ['How the other person gets it',['part','They keep the paper and type it in later'],['yes','They scan it with the camera'],['yes','One tap, or a scan of the code on the back']],
 ['Saves straight into their phone contacts',['no','No'],['part','If the code holds a contact'],['yes','Yes, with one press']],
 ['You can see when it is used',['no','No'],['part','Only with a tracked code'],['yes','Yes: taps, scans and saves']],
 ['Takes the other person\'s details too',['no','No'],['no','No'],['yes','Yes: a short form on your profile']],
 ['What it costs',['part','A reprint each time something changes'],['yes','Little or nothing'],['part',`The card once, then ₹${Biz.CFG.plan.price} a year for the profile`]],
 ['Works with no phone signal',['yes','Yes'],['no','Needs data to open the link'],['no','Needs data to open the profile']]];
// Rough prices. HappyTap's own come from the price list, so they are always today's.
const costRows=()=>{const P=Cards.DESIGNS.filter(d=>!d.co&&!d.hide&&!d.gone).map(d=>+d.price).filter(Boolean),lo=Math.min(...P),hi=Math.max(...P),y=Biz.CFG.plan.price,R=n=>'₹'+Number(n).toLocaleString('en-IN');
 return[['To start','About ₹200 for 100 basic cards','Free, or a few rupees to print it',`${lo===hi?R(lo):R(lo)+' to '+R(hi)} for one card, with the first year of the profile`],
 ['When your number or job changes','About ₹200 again','Free, but every printed copy has to be replaced','Nothing. You edit the profile'],
 ['Each year after that','Only what you reprint','Nothing for a fixed code. Codes you can edit often have a yearly fee',`${R(y)} for the profile`],
 ['Without a card','Not possible','Free',`Profile and QR code free for ${Biz.CFG.plan.free} days, then ${R(y)} a year`]]};
const MARK={yes:['check','Yes'],part:['minus','Partly'],no:['close','No']};
const cmpPage=()=>head('A HappyTap card, a paper card or a QR code','An honest look at what each one does. The paper card still wins when there is no signal.')+
 `<div class="box"><div class="scrollx"><table class="cmp"><thead><tr><th scope="col"></th><th scope="col">Paper card</th><th scope="col">A QR code on its own</th><th scope="col">HappyTap card</th></tr></thead><tbody>${cmpRows().map(([q,...c])=>`<tr><th scope="row">${esc(q)}</th>${c.map(([m,t],i)=>`<td data-l="${['Paper card','A QR code on its own','HappyTap card'][i]}"><span class="mk ${m}">${ic(MARK[m][0])}<span class="sr">${MARK[m][1]}.</span></span>${esc(t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
 <h2 class="cmph">Roughly what each one costs</h2><div class="box"><div class="scrollx"><table class="cmp"><thead><tr><th scope="col"></th><th scope="col">Paper card</th><th scope="col">A QR code on its own</th><th scope="col">HappyTap card</th></tr></thead><tbody>${costRows().map(([q,...c])=>`<tr><th scope="row">${esc(q)}</th>${c.map((t,i)=>`<td data-l="${['Paper card','A QR code on its own','HappyTap card'][i]}">${esc(t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="cap" style="margin-top:12px">Paper and QR prices are rough, for basic quality in India in December 2026. Yours will depend on the printer and the paper.</p></div>
 <div class="acts" style="justify-content:flex-start;margin-top:16px"><button type="button" class="btn" data-g="free">Make my free profile</button><button type="button" class="chip" data-g="card">${ic('card')}See the cards</button><a class="chip" href="#guides">${ic('book')}More guides</a></div>`;

// ---------- pages ----------
Pg.routes.guides={title:'Guides',
  draw(a){const L=arts().filter(x=>x.on!==false);
    if(a==='compare'&&CMS.cmp.on)return{html:cmpPage(),title:'HappyTap card, paper card or QR code'};
    const one=a&&L.find(x=>x.slug===a);
    if(one)return{title:one.title,html:`<p class="crumb"><a href="#guides">${ic('back')}All guides</a></p>${head(one.title,one.sum)}<article class="prose">${rich(one.body)}</article><div class="acts" style="justify-content:flex-start;margin-top:22px"><button type="button" class="btn" data-g="free">Make my free profile</button><button type="button" class="chip" data-g="card">${ic('card')}See the cards</button></div>`};
    return{html:head('Guides','Short reads on getting more out of a tap.')+`<ul class="glist">${L.map(x=>`<li><a href="#guides/${esc(x.slug)}"><b>${esc(x.title)}</b><span>${esc(x.sum)}</span></a></li>`).join('')}${CMS.cmp.on?`<li><a href="#guides/compare"><b>A HappyTap card, a paper card or a QR code</b><span>What each one does, side by side.</span></a></li>`:''}</ul>${L.length||CMS.cmp.on?'':'<p class="cap">No guides yet.</p>'}`}},
  click(g){if(g==='free'){Pg.hide();HT.open(1,'free')}if(g==='card'){Pg.hide();HT.home();requestAnimationFrame(()=>{const s=$('gallery');if(s)scrollTo(0,s.offsetTop)})}}};
Pg.routes.page={title:'HappyTap',
  draw(a){const p=CMS.pages[a];if(!p||p.on===false)return{html:head('Page not found','That page is not on the website.')+`<div class="acts" style="justify-content:flex-start"><a class="chip" href="#guides">${ic('book')}Guides</a></div>`};
    return{title:p.title,html:head(p.title,'')+(p.draft?`<p class="banner blue" role="note">${ic('info')}<span>Draft wording, to be checked before the site takes real orders.</span></p>`:'')+`<article class="prose">${rich(p.body)}</article><p class="cap" style="margin-top:22px">Questions? <a href="https://wa.me/919047904705" target="_blank" rel="noopener" data-keep="1">Ask on WhatsApp</a>.</p>`}}};

// ---------- video tutorials: every explainer video in one place ----------
const vfaq=()=>faqs().map(([q,a,v])=>({q,a,c:window.Grow&&Grow.clipOf(v)})).filter(x=>x.c);
const tpic=(v,cls='')=>`<span class="tpic ${cls}">${v.poster?`<img src="${esc(v.poster)}" alt="" loading="lazy">`:''}<i>${ic(v.kind==='yt'?'youtube':'play')}</i>${v.kind==='yt'?'<small>YouTube</small>':v.len?`<small>${esc(v.len)}</small>`:''}</span>`;
Pg.routes.tutorials={title:'Video tutorials',
  draw(){const M=Grow.plays(),F=vfaq();let h=head('Video tutorials','See how ordering works, and watch the answers to the questions people ask most.');
    if(M.length)h+=`<h2 class="th">How to order</h2><div class="tgrid">${M.map((v,i)=>`<button type="button" class="tcard" data-g="main" data-v="${i}">${tpic(v)}<b>${esc(v.title)}</b></button>`).join('')}</div>`;
    if(F.length)h+=`<h2 class="th">Questions, answered</h2><div class="tlist">${F.map((x,i)=>`<button type="button" class="trow" data-g="faq" data-v="${i}">${tpic(x.c,'tall')}<span><b>${esc(x.q)}</b><span class="cap">${esc(x.a.length>120?x.a.slice(0,x.a.lastIndexOf(' ',118))+'…':x.a)}</span></span></button>`).join('')}</div>`;
    if(!M.length&&!F.length)h+=`<div class="empty"><b>No videos here yet.</b><p>The guides and the questions on the home page cover the same ground in words.</p></div>`;
    return{html:h+`<div class="acts" style="justify-content:flex-start;margin-top:22px"><button type="button" class="btn" data-g="free">Make my free profile</button><a class="chip" href="#guides">${ic('book')}Guides to read</a></div>`}},
  click(g,v){if(g==='main'){Grow.play(Grow.plays()[+v])}if(g==='faq'){const x=vfaq()[+v];if(x)Grow.play({...x.c,title:x.q},x.c.kind==='clip'?x.a:'')}if(g==='free'){Pg.hide();HT.open(1,'free')}}};

// ---------- on the home page: the bar, the words at the top, the questions, the footer links ----------
let closed='';try{closed=sessionStorage.getItem('happytap-alt-bar')||''}catch(e){}
// the header sits under the bar, however many lines the bar takes; measured again whenever the bar changes size or comes into view
const measure=bar=>{const h=bar.offsetHeight;if(h)document.documentElement.style.setProperty('--barh',h+'px')};
function apply(){const b=CMS.bar,home=$('home');if(!home)return;let bar=$('annBar');const show=b.on&&b.text.trim()&&closed!==b.text;
  if(show){if(!bar){bar=document.createElement('div');bar.id='annBar';bar.className='annbar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Announcement');home.insertBefore(bar,home.firstChild)}
    const link=b.link&&/^(https?:\/\/|#)/i.test(b.link)?b.link:'';bar.innerHTML=`<span>${esc(b.text)}</span>${link&&b.label?`<a href="${esc(link)}"${link.startsWith('#')?'':' target="_blank" rel="noopener"'}>${esc(b.label)}</a>`:''}<button type="button" aria-label="Close this announcement">${ic('close')}</button>`;
    bar.querySelector('button').onclick=()=>{closed=b.text;try{sessionStorage.setItem('happytap-alt-bar',closed)}catch(e){}apply()};
    document.body.classList.add('hasbar');measure(bar);if(!bar._ro&&window.ResizeObserver){bar._ro=new ResizeObserver(()=>measure(bar));bar._ro.observe(bar)}}
  else{bar&&bar.remove();document.body.classList.remove('hasbar');document.documentElement.style.setProperty('--barh','0px')}
  const h1=document.querySelector('.hero h1'),lead=document.querySelector('.hero .lead'),end=document.querySelector('#end h2');
  if(h1){h1.dataset.t0=h1.dataset.t0||h1.textContent;h1.textContent=CMS.home.h1.trim()||h1.dataset.t0}
  if(lead&&lead.firstChild&&lead.firstChild.nodeType===3){lead.dataset.t0=lead.dataset.t0||lead.firstChild.nodeValue;lead.firstChild.nodeValue=CMS.home.lead.trim()||lead.dataset.t0}
  if(end){end.dataset.t0=end.dataset.t0||end.textContent;end.textContent=CMS.home.end.trim()||end.dataset.t0}
  const f=$('faqs');if(f){const any=[];f.innerHTML=faqs().map(([q,a,v],i)=>{const c=window.Grow&&Grow.clipOf(v);if(c)any.push(c);return `<details${i?'':' open'}><summary>${esc(q)}</summary><p>${esc(a)}</p>${c?`<button type="button" class="chip fqv" data-fv="${i}">${ic('play')}Watch the answer${c.len?`<small>${esc(c.len)}</small>`:''}</button>`:''}</details>`}).join('');
    const m=$('faqMore');if(m)m.hidden=!any.length&&!(window.Grow&&Grow.plays().length)}
  const fp=$('footPages');if(fp)fp.innerHTML=Object.entries(CMS.pages).filter(([,p])=>p.on!==false).map(([k,p])=>`<a href="#page/${k}">${esc(p.title)}</a>`).join('')+(CMS.cmp.on?'<a href="#guides/compare">Compare and prices</a>':'')}
addEventListener('DOMContentLoaded',()=>{apply();$('faqs')?.addEventListener('click',e=>{const b=e.target.closest('[data-fv]');if(!b)return;const [q,a,v]=faqs()[+b.dataset.fv]||[],c=Grow.clipOf(v);if(c)Grow.play({...c,title:q},c.kind==='clip'?a:'')})});
window.Guides={CMS,keep,apply,arts,faqs,rich,slugOf,FAQ0,ARTS0,PAGES0,cmpRows};
}
