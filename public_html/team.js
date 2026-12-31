// Teams: a company admin adds a staff list once, and every person on it gets a card and a profile.
// The studio (#corp) uses the same 3D stage as the single-card studio: the card on show belongs to
// one person, with a fan of colleagues' cards behind it. Team prices here are sample values.
{
const $=i=>document.getElementById(i),D=Cards.DESIGNS;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const rs=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const FINS={matte:['Matte','Soft and flat. No glare, no fingerprints.'],gloss:['Gloss','A clear shine over the whole card.'],uv:['Spot UV','Matte, with raised gloss on the artwork.']};
const SLABS=[[100,20],[50,15],[25,10],[10,5]]; // SAMPLE team prices: this many cards or more gets this % off
const LINKS={web:['Website','yourcompany.com'],maps:['Location','Office address'],linkedin:['LinkedIn','linkedin.com/company/name'],instagram:['Instagram','instagram.com/name'],youtube:['YouTube','youtube.com/@name'],facebook:['Facebook','facebook.com/name']};
// The same six steps as a single card, in the same order. The numbers are the panels' data-cstep values.
const FLOW=[[0,'People'],[1,'Design'],[1.5,'Card back'],[2,'Profiles'],[2.5,'QR code'],[3,'Order']],NEXT={0:'Next: the card',1:'Next: card back',1.5:'Next: profiles',2:'Next: QR codes',2.5:'Next: delivery'},fi=n=>FLOW.findIndex(f=>f[0]===n),STEPS=FLOW.map(f=>f[1]);
const GST={'07':'Delhi','08':'Rajasthan','09':'Uttar Pradesh','19':'West Bengal','24':'Gujarat','27':'Maharashtra','29':'Karnataka','32':'Kerala','33':'Tamil Nadu','34':'Puducherry','36':'Telangana','37':'Andhra Pradesh'};
const mail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v||'').trim());

const WEIMAR=D.findIndex(d=>d.id==='weimar');
const blank=()=>({v:2,admin:{name:'',email:''},co:'',coAuto:false,people:[],file:'',d:Cards.start(),dir:'h',fin:'uv',show:{title:true,co:true},on:{},links:{},edit:'self',theme:PAGE0,np:null,tint:{},look:'classic',lv:2,
  ship:{mode:'one',name:'',phone:'',pin:'',addr:'',city:'',state:'',offices:{}},bill:{legal:'',gstin:'',po:'',admin:'',email:''},step:0,cur:0,orders:[],seq:0,sample:true});
const T=blank();
let logo=null,raw=null,filter='all',openId=null,tier='all',kind='all',confMsg='',cyc=0,held=false,more=false;
const flatBuf={};
const Team=window.Team={on:false,view:'',T,FINS,LINKS,SLABS,fin:f=>f==='uv'?'spot UV':FINS[f][0].toLowerCase()};

// ---------- people ----------
const fix=v=>String(v||'').replace(/\.0+$/,''); // 9840012345.0, as some exports write numbers
// A 10-digit number written the American way, like (917) 555-0132, could pass for an Indian mobile: it is not changed, and a country code is asked for.
const usLook=v=>/^(\([2-9]\d{2}\) ?[2-9]\d{2}[- .]?\d{4}|[2-9]\d{2}[-.][2-9]\d{2}[-.]\d{4})$/.test(String(v||'').trim());
const tel=(v,cc='91')=>cc==='91'&&usLook(v)?String(v).trim():Auto.phone(v,cc);
const telOk=v=>!usLook(v)&&Auto.isMobile(v),telBad=(v,l)=>v.replace(/\D/g,'').length>=10?`Add the country code to the ${l} number`:`Check the ${l} number`;
const CC=[['91','India +91'],['1','United States or Canada +1'],['971','UAE +971'],['44','United Kingdom +44'],['65','Singapore +65'],['60','Malaysia +60'],['61','Australia +61'],['966','Saudi Arabia +966'],['974','Qatar +974'],['968','Oman +968'],['965','Kuwait +965'],['973','Bahrain +973'],['94','Sri Lanka +94'],['49','Germany +49']];
Team.tel=tel;Team.wa=p=>{const v=p.wa||p.phone||'';return v&&telOk(v)?v:''}; // where their WhatsApp button goes
const caseName=n=>{n=String(n||'').replace(/\s+/g,' ').trim();return n&&(n===n.toUpperCase()||n===n.toLowerCase())?n.toLowerCase().replace(/(^|[\s.'-])\p{L}/gu,c=>c.toUpperCase()):n};
const caseTitle=t=>{t=String(t||'').trim();return t&&t===t.toLowerCase()?Auto.cap(t):t};
function check(list){const seen={};
  for(const p of list){const is=[],ph=p.phone&&telOk(p.phone),em=p.email&&mail(p.email);
    if((p.name||'').trim().length<2)is.push('Add a name');
    if(p.phone&&!ph)is.push(telBad(p.phone,'mobile'));
    if(p.wa&&!telOk(p.wa))is.push(telBad(p.wa,'WhatsApp'));
    if(p.email&&!em)is.push('Check the email');
    if(!p.phone&&!p.wa&&!p.email)is.push('Add a mobile number or an email');
    for(const [k,v] of [['mobile number',ph&&p.phone.replace(/\D/g,'').slice(-10)],['email',em&&p.email.toLowerCase()]])if(v){if(seen[k+v])is.push(`Same ${k} as ${seen[k+v]}`);else seen[k+v]=p.name||'another row'}
    p.issues=is}
  return list}
// Rows of a sheet become people. g says which column is which (Sheet.guess).
function fromRows(rows,g,st){const c=g.cols,at=(r,k)=>c[k]==null?'':(r[c[k]]||''),out=[];
  for(const r of rows.slice(g.head+1,g.head+1+Sheet.LIMIT)){
    const p={id:'p'+(++st.seq),name:caseName(c.name!=null?at(r,'name'):[at(r,'first'),at(r,'last')].filter(Boolean).join(' ')),title:caseTitle(at(r,'title')),
      phone:tel(fix(at(r,'phone')),st.cc),wa:c.wa===c.phone?'':tel(fix(at(r,'wa')),st.cc),email:at(r,'email').toLowerCase(),dept:'',office:'',emp:fix(at(r,'emp')),addr:at(r,'addr'),pin:fix(at(r,'pin')).replace(/\D/g,'').slice(0,6),issues:[]};
    if(p.wa===p.phone)p.wa='';if(p.name||p.phone||p.wa||p.email)out.push(p)}
  return out}
const companyOf=list=>{const n={};for(const p of list){const d=Auto.domain(p.email);if(d)n[d]=(n[d]||0)+1}const top=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];return top?top[0]:''};
function sampleRows(){const F=['Priya','Arjun','Fatima','Rahul','Meera','Karthik','Divya','Sanjay','Ananya','Vikram','Lakshmi','Imran','Nisha','Suresh','Pooja','Aravind','Deepa','Naveen','Shreya','Manoj','Kavya','Rohit','Swathi','Ganesh'],L=['Nair','Mehta','Khan','Verma','Iyer','Raja','Menon','Gupta','Pillai','Reddy','Fernandes','Krishnan'];
  const R=[['Sales','Sales Manager','Relationship Manager','Sales Executive','Channel Partner Lead'],['Projects','Site Engineer','Project Manager','Architect'],['Marketing','Marketing Manager','Brand Executive'],['Customer Care','CRM Executive','Customer Care Lead'],['Finance','Accounts Executive','Finance Manager']];
  const rows=[['Emp Code','Employee Name','Designation','Mobile No.','WhatsApp No.','Official Email']];
  for(let i=0;i<48;i++){const f=F[i%24],l=L[(i*5+(i/24|0)*3)%12],r=R[i%5];
    rows.push(['NG'+(101+i),f+' '+l,r[1+(i*7)%(r.length-1)],'98400 '+(21000+i*137),i%3?'98400 '+(21000+i*137):'97900 '+(41000+i*211),`${f}.${l}@northgate.example`.toLowerCase()])}
  rows[9][3]=rows[9][4]=rows[9][5]='';           // nothing to reach this person on
  rows[17][5]='nisha.raja@northgate';     // an email cut short
  rows[30][3]=rows[4][3];                 // the same number as a colleague
  rows[22][1]=rows[22][1].toUpperCase();  // typed in capitals
  return rows}
// A finished sample company, for looking at the dashboard before making a team.
Team.demo=()=>{const rows=sampleRows(),st=blank();st.people=check(fromRows(rows,Sheet.guess(rows),st));st.co='Northgate Homes';st.d=WEIMAR;st.links={web:'northgate.example'};st.on={web:true};st.demo=true;
  const n=st.people.filter(p=>!p.issues.length);n.forEach(p=>{p.ord='HT-T1041';p.ok=true});st.orders=[{no:'HT-T1041',at:Date.now()-23*864e5,n:n.length,total:Team.total(st,n.length),d:WEIMAR,fin:'uv',mode:'one'}];return st};
Team.current=()=>T.orders.length?T:(Team._demo=Team._demo||Team.demo());

const ready=()=>T.people.filter(p=>!p.issues.length),fresh=()=>ready().filter(p=>!p.ord);
// A card goes to print only after its design is confirmed. Until one is, prices are shown for every ready card.
const conf=()=>fresh().filter(p=>p.ok),sel=()=>conf().length?conf():fresh(),first1=p=>(p.name||'').trim().split(/\s+/)[0]||'this';
Team.unconf=(t=T)=>{t.people.forEach(p=>{if(!p.ord)p.ok=false})};
// the stage shows the cards being ordered now; people already printed only when there is nobody new
const shown=()=>{const f=fresh(),r=ready();return f.length?f:r.length?r:T.people};
const person=()=>{const s=shown();return s[Math.min(T.cur,s.length-1)]||{name:'',title:''}};
const url=p=>'https://'+(window.PUBLIC?location.host:'happytap.in')+'/'+(p.slug||Auto.slug(p.name));
// The QR code on a card: the person's own setting first, then the company's.
const cardData=(p,t=T)=>{const q={...(t.qr||{}),...(p.qr||{})};return{name:p.name,title:t.show.title?p.title:'',company:t.show.co?t.co:'',logo:t===T?logo:null,qr:q.s||'square',qrOwn:!!q.s,qrInk:q.c||'',qrPos:q.p||'',q,np:t.np||null,url:url(p),dir:Cards.dir(D[t.d]||D[0],p.ord?((t.orders||[]).find(o=>o.no===p.ord)||{}).dir||'h':t.dir||'h')}};
// the team's cards are all held the same way. A design made one way only decides it.
Team.setDir=(t,v)=>{if(v===(t.dir||'h'))return;t.dir=v;if(!Cards.ways(D[t.d]).includes(v)){const ok=k=>D[k]&&!D[k].co&&!D[k].hide&&Cards.ways(D[k]).includes(v),st=Cards.start(),i=ok(st)?st:(window.Dash?Dash.order():D.map((_,k)=>k)).find(ok);if(i!=null){if(window.Dash)Dash.coUse(t,i);else t.d=i}}Team.unconf(t);if(t===T)save()};
Team.dirNow=t=>Cards.dir(D[t.d],t.dir||'h');
Team.cardData=cardData;Team.thumbs=()=>{if(Team.view==='setup'&&$('cThumbs').firstChild){thumbs();cInfo()}};Team.url=url;Team.check=check;
const off=n=>(SLABS.find(s=>n>=s[0])||[0,0])[1];
Team.total=(t,n)=>Math.round(D[t.d].price*n*(1-off(n)/100));
function profile(p,t=T){const th=window.CoTh?CoTh.of(p,t):t;const L=[{k:'phone',label:'Call'}];if(Team.wa(p))L.push({k:'whatsapp',label:'WhatsApp'});if(p.email)L.push({k:'mail',label:'Email'});
  for(const k in LINKS)if(t.on[k])L.push({k,label:LINKS[k][0]});
  return drawProfile({sms:!p.phone||telOk(p.phone),design:D[t.d],name:p.name,title:p.title,company:t.co,bio:p.bio||[p.title,t.co].filter(Boolean).join(' at ')+(p.title||t.co?'. ':'')+"Save my contact and let's talk.",theme:th.theme,tint:th.tint,look:th.look,photo:p._photo||null,cover:window.Dash?Dash.cover(t):null,links:L,products:[]})}
Team.profile=profile;

// ---------- the stage ----------
function room(){const d=D[T.d],r=document.documentElement.style;r.setProperty('--st',d.stage);r.setProperty('--on',d.on);if(Scene.ok)Scene.setRoom(d.stage)}
function who(){const s=shown(),p=person();$('cWho').textContent=s.length?`${p.name||'No name yet'}, ${Math.min(T.cur,s.length-1)+1} of ${s.length}`:'Your Name';$('cPrev').hidden=$('cNext').hidden=s.length<2;
  $('cFlip').lastChild.textContent=T.step===2?(Scene.mode==='phone'?'Show card back':'Show profile'):'Flip card';confPaint()}
// Each card is confirmed before it can go to print: one at a time with the arrows, or all at once.
function confPaint(){const b=$('cConf');if(!b||T.step!==1.5)return;const F=fresh(),n=F.filter(p=>p.ok).length,p=person(),own=F.includes(p);
  b.innerHTML=!F.length?`<p class="cap">${T.people.length?'Every card here is already with the printer.':'Add your people first.'}</p>`:
  `<p class="cap">Look at each card with the arrows under the preview. Only confirmed cards go to print.</p>${confMsg?`<p class="err" style="display:flex" role="alert">${ic('alert')}<span>${esc(confMsg)}</span></p>`:''}<div class="confbar"><span class="st ${n===F.length?'ok':'fix'}" id="cConfN">${ic(n===F.length?'check':'eye')}${n} of ${F.length} confirmed</span>${own?`<button type="button" class="chip" data-conf="one" aria-pressed="${!!p.ok}">${ic(p.ok?'check':'eye')}${p.ok?`${esc(first1(p))}'s card is confirmed`:`Confirm ${esc(first1(p))}'s card`}</button>`:''}${n<F.length?`<button type="button" class="btn line" data-conf="all">${ic('check')}Confirm all ${F.length}</button>`:''}</div>`}
const cInfo=()=>{const n=$('cCardInfo'),d=D[T.d];if(!n||!d)return;const h=window.Dash&&Dash.info?Dash.info(d):'';n.hidden=!h;n.innerHTML=h?`<h3>${esc(d.name)}</h3>${h}`:''};
// a card already printed is shown in the design it was printed in
const ordD=p=>{const o=p.ord&&(T.orders||[]).find(o=>o.no===p.ord);if(!o)return D[T.d];const i=o.did?D.findIndex(x=>x.id===o.did):o.d;return D[i]||D[T.d]};
function paint(swap){if(Team.view!=='setup')return;const p=person(),d=ordD(p),dt=cardData(p);
  if(T.step===2&&Scene.mode==='phone'){const c=profile(p);if(Scene.ok)Scene.setProfile(c);else HT.put('sCorp',c)}
  if(Scene.ok)Scene.setCard(d,dt,T.fin,swap);else if(Scene.mode!=='phone')HT.put('sCorp',(Scene.flip%2?Cards.back:Cards.front)(d,dt,T.fin,1024,flatBuf,false).c);
  who();if(T.step===2.5)qrs();document.querySelectorAll('#cList .prow').forEach(b=>b.classList.toggle('cur',b.dataset.id===p.id))}
Team.paint=paint;
function cycle(){clearInterval(cyc);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  cyc=setInterval(()=>{if(Team.view!=='setup'||held||document.hidden||T.step>1||openId)return;const n=shown().length;if(n<2)return;T.cur=(T.cur+1)%n;paint('next')},4200)}
const turn=k=>{const n=shown().length;if(!n)return;held=true;T.cur=((Math.min(T.cur,n-1)+k)%n+n)%n;Scene.flip=0;paint(k<0?'prev':'next');save()};

// ---------- step 1: people ----------
const say=(icon,t)=>{const s=$('cSaid');s.hidden=!t;s.innerHTML=t?ic(icon)+`<span>${esc(t)}</span>`:''};
const WHY={'old-excel':'That is an older .xls file. Open it, choose Save As and pick Excel Workbook (.xlsx) or CSV, then add that file. Or copy the rows and use Paste rows.','old-browser':'This browser cannot open .xlsx files here. Save the sheet as CSV, or copy the rows and use Paste rows.','too-big':'That file is over 20 MB. Save just the sheet with the names and add that.'};
async function take(file){if(!file)return;say('sheet','Reading '+file.name+'…');
  try{const r=await Sheet.file(file);ingest(r.rows,file.name+(r.sheet?`, sheet ${r.sheet}`:''))}catch(e){say('alert',WHY[e.message]||'That file could not be read. Try the .xlsx or .csv version, or copy the rows and use Paste rows.')}}
function ingest(rows,label){const g=Sheet.guess(rows),kept=T.people.filter(p=>p.ord||p.manual),list=fromRows(rows,g,T);
  if(!list.length){say('alert','No people found there. It needs one row for each person, with at least a name.');return}
  raw={rows,g};T.file=label;T.people=check([...kept,...list]);T.cur=0;filter='all';openId=null;more=false;held=false;
  const dom=companyOf(list);if(dom&&(!T.co||T.coAuto)){T.co=Auto.cap(dom.split('.')[0]);T.coAuto=true;if(!T.links.web){T.links.web=dom;T.on.web=true}}
  const bad=list.filter(p=>p.issues.length).length,over=rows.length-g.head-1>Sheet.LIMIT;
  say('check',`Read ${list.length} ${list.length===1?'person':'people'} from ${label}.`+(bad?` ${bad} need a look.`:'')+(over?` Only the first ${Sheet.LIMIT.toLocaleString('en-IN')} were taken: split a longer list into two files.`:''));
  step(0);requestAnimationFrame(()=>$('cScroll').scrollTop=Math.max(0,$('cSaid').offsetTop-70))}
Team.ingest=ingest;
const stat=p=>p.issues.length?`<span class="st fix">${ic('alert')}${esc(p.issues[0])}</span>`:p.ord?`<span class="st">${ic('check')}Ordered</span>`:`<span class="st ok">${ic('check')}Ready</span>`;
function people(){const has=T.people.length>0,add=T.orders.length>0;$('cAfter').hidden=!has;$('cCols').hidden=has;
  $('cH0').textContent=add?'Add more people':'Set up your company';
  if(document.activeElement!==$('cCoName'))$('cCoName').value=T.co;for(const [id,k] of [['cAdName','name'],['cAdEmail','email']])if(document.activeElement!==$(id))$(id).value=T.admin[k]||'';$('cCoF').classList.toggle('filled',T.coAuto&&!!T.co);if(!has)return;
  // which column is which, changeable
  const m=$('cMap');m.hidden=!raw;
  if(raw){const g=raw.g,width=Math.max(...raw.rows.slice(0,20).map(r=>r.length)),name=i=>g.headers[i]||'Column '+String.fromCharCode(65+i%26);
    const F=['name','title','phone','wa','email'],got=F.filter(k=>g.cols[k]!=null||(k==='name'&&g.cols.first!=null));
    m.innerHTML=`<summary><span>Columns matched: ${got.map(k=>Sheet.FIELDS[k][0]).join(', ')}</span><span class="lk">Change</span></summary>`+F.map(k=>`<label class="mrow"><span>${Sheet.FIELDS[k][0]}</span><select data-col="${k}" aria-label="Column for ${Sheet.FIELDS[k][0]}"><option value="">${k==='name'&&g.cols.first!=null?'First name + last name':'Not in my file'}</option>${Array.from({length:width},(_,i)=>`<option value="${i}"${g.cols[k]===i?' selected':''}>${esc(name(i))}</option>`).join('')}</select></label>`).join('')+`<label class="mrow"><span>Numbers without a country code</span><select id="cCC" aria-label="Country for numbers without a country code">${CC.map(([v,l])=>`<option value="${v}"${(T.cc||'91')===v?' selected':''}>${l}</option>`).join('')}</select></label>`}
  counts();const all=T.people;
  const list=all.filter(p=>filter==='fix'?p.issues.length:filter==='ok'?!p.issues.length:filter==='new'?!p.ord&&!p.issues.length:true),cut=more?list:list.slice(0,40),me=person();
  $('cList').innerHTML=cut.map(p=>`<button type="button" class="prow${p===me?' cur':''}" data-id="${p.id}" aria-expanded="${openId===p.id}"><span><b>${esc(p.name||'No name')}</b><small>${esc(sub(p))}</small></span>${stat(p)}</button>`+(openId===p.id?editor(p):'')).join('')+(list.length>cut.length?`<button type="button" class="chip more" id="cMore">Show all ${list.length}</button>`:'');
  $('cAdd').innerHTML=ic('plus')+'Add a person'}
const sub=p=>[p.title,p.office||p.dept].filter(Boolean).join(', ')||p.email||p.phone||'No details yet';
function counts(){const all=T.people,fixN=all.filter(p=>p.issues.length).length,F={all:`All ${all.length}`,ok:`Ready ${all.length-fixN}`,fix:`To fix ${fixN}`};if(T.orders.length)F.new=`New ${fresh().length}`;if(!F[filter])filter='all';
  $('cFilter').innerHTML=Object.entries(F).map(([k,l])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${k===filter}">${l}</button>`).join('')}
// After an edit: refresh every badge and the open editor's values in place, so the box being typed in is never rebuilt.
function badges(){for(const b of document.querySelectorAll('#cList .prow')){const p=byId(b.dataset.id);if(!p)continue;b.querySelector('b').textContent=p.name||'No name';b.querySelector('small').textContent=sub(p);b.querySelector('.st').outerHTML=stat(p)}
  const ed=document.querySelector('#cList .pedit'),p=ed&&byId(ed.dataset.id);if(!p)return;const er=ed.querySelector('.err');er.hidden=!p.issues.length;er.lastElementChild.textContent=p.issues.join('. ')+'.';
  for(const i of ed.querySelectorAll('[data-k]'))if(i.value!==p[i.dataset.k])i.value=p[i.dataset.k]}
const editor=p=>`<div class="pedit" data-id="${p.id}">${[['name','Full name','name','words'],['title','Job title','organization-title','words'],['phone','Mobile, for calls','tel','none'],['wa','WhatsApp number, if different','off','none'],['email','Email','email','none']].map(([k,l,ac,cap])=>`<label class="f"><span class="lab">${l}</span><input class="t" data-k="${k}" value="${esc(p[k]||'')}" autocomplete="${ac}" autocapitalize="${cap}" ${k==='phone'||k==='wa'?'type="tel" inputmode="tel"':k==='email'?'type="email" inputmode="email"':''} enterkeyhint="done"></label>`).join('')}<p class="err" style="display:flex"${p.issues.length?'':' hidden'}>${ic('alert')}<span>${esc(p.issues.join('. '))}.</span></p><div class="acts" style="justify-content:flex-start;margin-top:14px"><button type="button" class="chip" data-done>${ic('check')}Done</button><button type="button" class="chip" data-del>${ic('trash')}Remove</button></div></div>`;
const byId=id=>T.people.find(p=>p.id===id);

// ---------- step 2: the card ----------
const press=(box,v)=>[...box.children].forEach(b=>b.dataset.v!=null&&b.setAttribute('aria-pressed',b.dataset.v===v));
function seg(id,o,get,setv){const b=$(id);b.innerHTML=Object.entries(o).map(([k,l])=>`<button type="button" ${b.classList.contains('chips')?'class="chip"':''} data-v="${k}">${l}</button>`).join('');press(b,get());b.onclick=e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(v==null)return;setv(v);press(b,get());save()}}
function thumbs(){const box=$('cThumbs'),dt={...cardData(person()),dir:T.dir},dv=Team.dirNow(T);$('cDirs').innerHTML=Cards.pick(dv);$('cDirNote').textContent=D[T.d].img?`Your own design is ${dv==='v'?'vertical':'horizontal'}. Change that in the design itself.`:dv==='v'?'Every card of the team is held upright. These designs come that way.':'One choice for the whole team. The size and the price are the same.';
  const own=window.Dash&&Dash.coDesigns?Dash.coDesigns(T).map(i=>`<button type="button" class="th${Cards.dir(D[i],T.dir)==='v'?' upr':''}" data-i="${i}" aria-pressed="${i===T.d}"><canvas width="420" height="265" aria-hidden="true"></canvas><b><span>${esc(D[i].name)}</span><span>Yours</span></b><small>Your own design</small></button>`).join(''):'';
  box.innerHTML=own+(window.Dash?Dash.order():D.map((_,i)=>i)).map(i=>[D[i],i]).map(([d,i])=>!d.co&&Cards.ways(d).includes(D[T.d].img?T.dir||'h':dv)&&(!d.hide||i===T.d)&&(tier==='all'||d.tier===tier)&&(kind==='all'||d.kind===kind)?`<button type="button" class="th${Cards.dir(d,T.dir)==='v'?' upr':''}" data-i="${i}" aria-pressed="${i===T.d}"><canvas width="420" height="265" aria-hidden="true"></canvas><b><span>${esc(d.name)}</span><span>${esc(d.tierName)}</span></b><small>${esc(d.from)}</small></button>`:'').join('');
  const jobs=[...box.querySelectorAll('.th')].map(b=>()=>Cards.front(D[+b.dataset.i],dt,'uv',420,{c:b.firstChild},false));
  const run=()=>{const t=performance.now();while(jobs.length&&performance.now()-t<10)jobs.shift()();if(jobs.length)requestAnimationFrame(run)};run()}
function card(){seg('cFin',Object.fromEntries(Object.entries(FINS).map(([k,v])=>[k,v[0]])),()=>T.fin,v=>{T.fin=v;$('cFinNote').textContent=FINS[v][1];Scene.flip=0;paint(true);Scene.ok&&Scene.sweep()});$('cFinNote').textContent=FINS[T.fin][1];
  const C=window.Dash?Dash.cols():{all:'All',minimal:'Minimal',signature:'Signature',foil:'Foil'},K=window.Dash?Dash.kinds():null;if(!C||!C[tier])tier='all';if(!K||!K[kind])kind='all';$('cTiers').hidden=!C;$('cKinds').hidden=!K;
  if(C)seg('cTiers',C,()=>tier,v=>{tier=v;thumbs()});if(K)seg('cKinds',K,()=>kind,v=>{kind=v;thumbs()});cInfo();confPaint();
  const sh=$('cShow');sh.innerHTML=[['title','Job title'],['co','Company name']].map(([k,l])=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${T.show[k]}">${l}</button>`).join('');
  sh.onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;T.show[k]=!T.show[k];Team.unconf();card();paint(true);price();save()};thumbs()}

// ---------- the card back and the QR codes: the same two steps as a single card ----------
// Both panels are made here, so the page markup stays as it is. The Confirm block moves from the card step to the card back.
function panes(){const s1=document.querySelector('[data-cstep="1"]'),s2=document.querySelector('[data-cstep="2"]');
  if(s1&&!document.querySelector('[data-cstep="1.5"]')){const b=document.createElement('section');b.dataset.cstep='1.5';b.hidden=true;b.innerHTML=`<h2>The back of every card</h2><p class="sub">Each card carries its own QR code, linked to that person's page. Set its colours, shape, place and size once, for the whole company.</p><div id="cBackBox"></div>`;s1.after(b);
    const cf=$('cConf'),h=cf?.previousElementSibling;if(h&&h.tagName==='H3')b.append(h);if(cf)b.append(cf);const q=$('cQr');if(q)q.style.display='none'}
  if(s2&&!document.querySelector('[data-cstep="2.5"]')){const q=document.createElement('section');q.dataset.cstep='2.5';q.hidden=true;q.innerHTML=`<h2>Everyone's QR code</h2><p class="sub">The same codes, ready to share or print: email signatures, ID badges, desk signs and posters.</p><div id="cQrBox"></div>`;s2.after(q)}}
function backs(){const b=$('cBackBox');if(!b)return;if(window.Dash&&Dash.qrBox){b.innerHTML=Dash.qrBox(T);try{QRD.draw('t')}catch(e){}}confPaint()}
const qrPng=(p,S=1024)=>new Promise(r=>{const c=document.createElement('canvas');c.width=S;c.height=Math.round(S*(Cards.CAPH||1.1));Cards.plainCode(c.getContext('2d'),url(p),S,T.qr||{});c.toBlob(r,'image/png')}),qrName=p=>(p.slug||Auto.slug(p.name)||'person')+'_QR.png';
const qrList=()=>fresh().length?fresh():ready();
// the same QR code section as a single card: "To share or print" with every option and a preview, and "On every card" with the card-back designer
let tqMode='l',tqFor=null;
const tqLogo=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,480/Math.max(im.width,im.height)),c=Cards.mk(Math.round(im.width*k),Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/png'))};im.onerror=no;im.src=r.result};r.onerror=no;r.readAsDataURL(f)});
function tqUse(){QRD.use('tl',{canvas:'tlqC',plain:true,logo:{get:()=>T.qrl||null,pick:async f=>{try{T.qrl=await tqLogo(f);save();return true}catch(e){const n=$('cQrNote');if(n)n.textContent='That picture could not be opened. Try a PNG or JPG.';return false}}},
  one:true,get:()=>({s:'soft',e:'rounded',...(T.qr||{})}),set:(p,quiet)=>{T.qr={...(T.qr||{}),...p};if(!quiet){Team.unconf();save()}},clear:ks=>{if(T.qr)ks.forEach(k=>delete T.qr[k]);Team.unconf();save()},text:()=>url(tqFor||person()),after:()=>{paint(true)}})}
// as on a single card, the big preview sits where the card is, and the options stay on the right
const tqBox=()=>document.getElementById('sCorp')?.closest('.stagebox'),tqFit=()=>{const h=$('cTqHost'),s=tqBox();if(!h||!s)return;const r=s.getBoundingClientRect(),q=h.style;q.setProperty('--qx',r.left+'px');q.setProperty('--qy',r.top+'px');q.setProperty('--qw',r.width+'px');q.setProperty('--qh',r.height+'px')};
if(!document.getElementById('tqCss')){const st=document.createElement('style');st.id='tqCss';st.textContent='#cTqHost .qrd{grid-template-columns:minmax(0,1fr)}#cTqHost .qrleft{position:fixed;left:var(--qx,0);top:var(--qy,56px);width:var(--qw,50vw);height:var(--qh,300px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:var(--st);box-shadow:none;padding:12px 16px;z-index:1;overflow:hidden;border-radius:0}#cTqHost .qrstage{width:min(calc(var(--qw,50vw) - 48px),calc((var(--qh,300px) - 96px)*1.58),760px);max-width:none;margin:0}#cTqHost .qrstage.plain{width:min(calc(var(--qw,50vw) - 48px),calc((var(--qh,300px) - 96px)*.9),470px)}#cTqHost .qrstage canvas{box-shadow:0 18px 44px #14160f40;border:0;border-radius:16px}#cTqHost .qrhint{display:none}#cTqHost .qrbar{justify-content:center;margin:0}#cTqHost #tqBox{background:none;border:0;padding:0;box-shadow:none}';document.head.appendChild(st)}
{const s=tqBox();if(s&&window.ResizeObserver)new ResizeObserver(()=>{if(T.step===2.5)tqFit()}).observe(s);addEventListener('resize',()=>{if(T.step===2.5)tqFit()})}
function qrs(){const b=$('cQrBox');if(!b||T.step!==2.5)return;const p=person(),n=qrList().length,c=tqMode==='t';tqUse();
  b.innerHTML=`<div id="cTqHost"><div class="seg qrseg" role="group" aria-label="Which code to look at" style="margin-top:12px">${[['l','To share or print'],['t','On every card']].map(([k,l])=>`<button type="button" data-tqm="${k}" aria-pressed="${tqMode===k}">${l}</button>`).join('')}</div>
  ${c?`<p class="cap" style="margin-bottom:6px">The code on the back of every card. Drag it in the picture to move it, and pull its corner to resize it.</p><div id="cQrBack">${window.Dash&&Dash.qrBox?Dash.qrBox(T):''}</div>`:`${window.SRV&&!p.slug?'<p class="cap"><b>You can download the QR codes once this order is sent. They will be in your dashboard.</b></p>':''}<div class="qracts" style="flex-wrap:wrap"${window.SRV&&!p.slug?' hidden':''}><button type="button" class="btn" data-cq="one">${ic('download')}Download ${esc((p.name||'this person').split(/\s+/)[0])}'s QR code (PNG)</button>${n>1?`<button type="button" class="btn line" data-cq="all">${ic('download')}All ${n} QR codes (zip)</button>`:''}</div><p class="cap" id="cQrNote" role="status">${esc(p.name||'')}: ${window.SRV&&!p.slug?'this is a sample. The link is set when you order':`it opens ${esc(url(p).replace('https://',''))}`}. Use the arrows under the card to see each person's code; the links start working once the cards are ordered.</p>${QRD.html('tl')}`}</div>`;
  if(c){const k=$('cQrBack');[...k.children].forEach(x=>{if(x.id!=='tqBox')x.remove()});k.querySelector('#tqBox>.bh')?.remove();k.querySelector('.qrd')?.classList.add('one')}
  // the big preview covers the card, so the arrows to go from person to person come along under it
  const ql=b.querySelector('.qrleft'),L=shown();if(ql&&L.length>1){const i=Math.max(0,L.indexOf(p)),nv=document.createElement('div');nv.className='tools';nv.style.cssText='position:static;display:flex;gap:8px;justify-content:center';nv.innerHTML=`<button type="button" class="ib" data-tqp="-1" aria-label="Previous person">${ic('back')}</button><span class="chip" aria-live="polite">${esc(p.name||'')}, ${i+1} of ${L.length}</span><button type="button" class="ib" data-tqp="1" aria-label="Next person">${ic('next')}</button>`;ql.append(nv)}
  tqFit();try{QRD.draw(c?'t':'tl')}catch(e){}requestAnimationFrame(tqFit)}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-tqp]');if(!b||T.step!==2.5)return;$(b.dataset.tqp==='1'?'cNext':'cPrev')?.click();requestAnimationFrame(()=>$('cQrBox')?.querySelector(`[data-tqp="${b.dataset.tqp}"]`)?.focus())});
document.addEventListener('click',async e=>{const m=e.target.closest?.('[data-tqm]');if(m&&T.step===2.5){tqMode=m.dataset.tqm;qrs();$('cQrBox').querySelector(`[data-tqm="${tqMode}"]`)?.focus();return}
  const btn=e.target.closest?.('[data-cq]');if(!btn||T.step!==2.5||window.SRV&&!person().slug)return;const png=async p=>{tqFor=p;try{return await QRD.png('tl',2048)}finally{tqFor=null}},say=t=>{const n=$('cQrNote');if(n)n.textContent=t},faint=()=>QRD.plainLevel(T.qr||{})==='bad';
  if(btn.dataset.cq==='one'){const p=person();await Team.give(qrName(p),await png(p),btn);say(faint()?'Saved. These colours are faint: test the code with a phone before you print it.':'Saved as a 2048 pixel PNG, sharp enough to print.');return}
  const files=[];for(const p of qrList().filter(x=>!window.SRV||x.slug))files.push([qrName(p),new Uint8Array(await (await png(p)).arrayBuffer())]);await Team.give(`${T.co||'Team'} QR codes.zip`,Sheet.zip(files,'application/zip'),btn);say(`${files.length} QR codes saved as 2048 pixel PNG pictures.`+(faint()?' These colours are faint: test one with a phone before you print.':''))});

// ---------- step 3: profiles ----------
function profiles(){$('cTiles').innerHTML=Object.entries(LINKS).map(([k,[l]])=>`<button type="button" class="tile" data-k="${k}" aria-pressed="${!!T.on[k]}">${ic(k)}${l}</button>`).join('');
  $('cLinks').innerHTML=Object.keys(LINKS).filter(k=>T.on[k]).map(k=>`<div class="lrow${T.links[k]?' filled':''}">${ic(k)}<input id="cl-${k}" data-l="${k}" aria-label="${LINKS[k][0]} for the whole company" value="${esc(T.links[k])}" placeholder="${LINKS[k][1]}" autocapitalize="none" autocomplete="${k==='web'?'url':k==='maps'?'street-address':'off'}" enterkeyhint="done"><button type="button" data-off="${k}" aria-label="Remove ${LINKS[k][0]}">${ic('close')}</button></div>`).join('');
  seg('cEdit',{self:'Each person',admin:'Only the admin'},()=>T.edit,v=>{T.edit=v;editNote()});editNote();
  const done=()=>{paint();looks();save()};pageCols($('cThemes'),()=>T.theme,v=>{T.theme=v;done();tp()},'Match the card');const tp=tintUI($('cTints'),()=>({look:T.look,theme:T.theme||D[T.d].back[0],tint:T.tint}),t=>{T.tint=t;done()});
  $('cLooks').onclick=e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(!v)return;if(v==='match'&&T.look!=='match'){T.theme='';T.tint=null;profiles()}T.look=v;looks();paint();tp();save()};looks()}
// every theme, shown with the person on the stage
function looks(){const box=$('cLooks'),p=person();if(!box||!p)return;if(!box.firstChild)box.innerHTML=LOOKS.map(([k,l])=>`<button type="button" data-v="${k}"><canvas width="210" height="301" aria-hidden="true"></canvas>${l}</button>`).join('');
  const keep=T.look,kt=T.theme;for(const b of box.children){T.look=b.dataset.v;T.theme=T.look==='match'&&keep!=='match'?'':kt;b.firstChild.getContext('2d').drawImage(profile(p),0,0,600,860,0,0,210,301)}T.look=keep;T.theme=kt;press(box,T.look)}
const editNote=()=>$('cEditNote').textContent=T.edit==='self'?'Each person gets a sign-in link to add a photo and a line about themselves. Name, title and design stay locked.':'Only you can change profiles, from the dashboard.';

// ---------- step 4: delivery, billing, order ----------
const fld=(id,l,v,o={})=>`<label class="f" data-cf="${id}"><span class="lab">${l}${o.opt?'<em><span class="opt">Optional</span></em>':''}</span><input class="t" id="${id}" value="${esc(v)}" name="${o.n||id}" type="${o.t||'text'}" autocomplete="${o.ac||'off'}" inputmode="${o.im||'text'}" autocapitalize="${o.cap||'none'}" placeholder="${o.ph||''}" enterkeyhint="next"><span class="err">${ic('alert')}<span>${o.e||''}</span></span></label>`;
const offices=()=>{const o={};for(const p of sel()){const k=p.office||'No office given';o[k]=(o[k]||0)+1}return o};
function order(){const S=T.ship,B=T.bill,n=sel().length,hasOff=sel().some(p=>p.office);if(S.mode==='office'&&!hasOff)S.mode='one';if(!B.legal&&T.co)B.legal=T.co;if(!B.admin&&T.admin.name)B.admin=T.admin.name;if(!B.email&&T.admin.email)B.email=T.admin.email;
  seg('cShip',{one:'One address',...(hasOff?{office:'Each office'}:{}),each:'Each person'},()=>S.mode,v=>{S.mode=v;order();price()});
  const body=$('cShipBody');
  if(S.mode==='one')body.innerHTML=fld('csName','Deliver to',S.name,{ac:'shipping name',cap:'words',e:'Add a name for the parcel.'})+fld('csPhone','Phone for the courier',S.phone,{t:'tel',im:'tel',ac:'shipping tel',e:'Enter a 10-digit mobile number.'})+fld('csPin','PIN code',S.pin,{im:'numeric',ac:'shipping postal-code',ph:'600017',e:'Enter the 6-digit PIN code.'})+fld('csAddr','Building and street',S.addr,{ac:'shipping street-address',cap:'words',e:'Add the address for delivery.'})+`<div class="g2">${fld('csCity','City',S.city,{ac:'shipping address-level2',cap:'words',e:'Add the city.'})}${fld('csState','State',S.state,{ac:'shipping address-level1',cap:'words',e:'Add the state.'})}</div>`;
  else if(S.mode==='office')body.innerHTML=`<p class="note" style="margin:12px 0 0">Each office gets one box, with a packing list of the names inside.</p>`+Object.entries(offices()).map(([k,c],i)=>{const o=S.offices[k]||{};return `<fieldset class="obox" data-office="${esc(k)}"><legend><b>${esc(k)}</b> ${c} ${c===1?'card':'cards'}</legend><div class="g2o">${fld('coPin'+i,'PIN code',o.pin||'',{im:'numeric',ph:'600017',e:'6-digit PIN code.'})}${fld('coAddr'+i,'Address',o.addr||'',{cap:'words',e:'Add the address.'})}</div></fieldset>`}).join('');
  else{const got=sel().filter(p=>p.addr&&p.pin.length===6).length;body.innerHTML=`<p class="note" style="margin:12px 0 0">${got?`${got} of ${n} people have an address and PIN code in your sheet. `:''}${got<n?'Each person without an address gets a link to enter their own, and their card ships when they do.':'Every card ships to the address in its row.'}</p>`}
  body.insertAdjacentHTML('afterbegin',Auto.india);$('cBill').innerHTML=fld('cbLegal','Company name on the invoice',B.legal,{ac:'organization',cap:'words'})+fld('cbGst','GSTIN',B.gstin,{opt:1,cap:'characters',ph:'33ABCDE1234F1Z5',e:'A GSTIN has 15 characters, like 33ABCDE1234F1Z5.'})+`<p class="note" id="cbGstNote" hidden></p>`+`<div class="g2">${fld('cbAdmin','Your name',B.admin,{ac:'name',cap:'words',e:'Add your name.'})}${fld('cbEmail','Work email',B.email,{t:'email',im:'email',ac:'email',e:'Check the email. It needs an @ and a domain.'})}</div>`+fld('cbPo','Purchase order number',B.po,{opt:1});
  gst();sum()}
function gst(){const v=T.bill.gstin,ok=/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v),n=$('cbGstNote');if(!n)return ok;n.hidden=!(ok&&GST[v.slice(0,2)]);n.textContent=ok&&GST[v.slice(0,2)]?`Registered in ${GST[v.slice(0,2)]}. The invoice will carry this GSTIN.`:'';return ok}
let payMsg='';
function sum(){const n=sel().length,todo=conf().length?fresh().length-conf().length:0,none=fresh().length&&!conf().length,d=D[T.d],o=off(n),held=T.people.filter(p=>p.issues.length).length;
  $('cSum').innerHTML=`<div><span>${n} ${n===1?'card':'cards'}: ${esc(d.name)}</span><b>${rs(d.price*n)}</b></div>`+(o?`<div><span>Team price, ${SLABS.find(s=>n>=s[0])[0]} cards or more</span><b>${o}% off</b></div>`:'')+`<div><span>Profiles and the admin dashboard</span><b>Included</b></div>`+(held?`<div><span>${held} ${held===1?'person':'people'} left out until fixed</span><b>${ic('alert')}</b></div>`:'')+(none?`<div><span>No design is confirmed yet</span><button type="button" class="lk" data-confall>Confirm all ${n}</button></div>`:todo?`<div><span>${todo} not confirmed yet, so left out</span><button type="button" class="lk" data-confall>Confirm ${todo===1?'it':'them'}</button></div>`:`<div><span>${n} ${n===1?'design':'designs'} confirmed</span><b>${ic('check')}</b></div>`)+`<div><span>Bill, on credit</span><span>${rs(Team.total(T,n))}</span></div><p class="cmsg" role="note">Nothing to pay now. HappyTap checks the order, approves your credit and emails the bill. Printing starts as soon as it is approved.</p>`}
function price(){const n=sel().length,bad=T.people.filter(p=>p.issues.length).length;$('cPrice').textContent=T.people.length?rs(Team.total(T,n)):rs(0);$('cPriceS').textContent=T.people.length?`${n} ${n===1?'card':'cards'}`+(bad?`, ${bad} to fix`:''):'No people yet'}
const bad=(id,on)=>{const l=document.querySelector(`[data-cf="${id}"]`);l?.classList.toggle('bad',on);$(id)?.setAttribute('aria-invalid',on)};
function valid(){const S=T.ship,B=T.bill,C=[];
  if(S.mode==='one')C.push(['csName',S.name.trim()],['csPhone',Auto.isMobile(S.phone)],['csPin',/^[1-9]\d{5}$/.test(S.pin)],['csAddr',S.addr.trim().length>4],['csCity',S.city.trim()],['csState',Auto.stateOk(S,document.querySelector('[data-cf="csState"]'))]);
  if(S.mode==='office')Object.keys(offices()).forEach((k,i)=>{const o=S.offices[k]||{};C.push(['coPin'+i,/^[1-9]\d{5}$/.test(o.pin||'')],['coAddr'+i,(o.addr||'').trim().length>4])});
  C.push(['cbGst',!B.gstin||gst()],['cbAdmin',B.admin.trim().length>1],['cbEmail',mail(B.email)]);
  let first;for(const [id,ok] of C){bad(id,!ok);if(!ok&&!first)first=id}
  if(first){$(first).focus();$(first).scrollIntoView({block:'center'})}return !first}
function create(){const n=conf().length;if(!fresh().length){step(0);say('alert',T.people.length?'Nobody is ready to order yet. Fix a row or add people.':'Add your people first.');return}
  if(!n){confMsg='Confirm the designs first. Look at a card and confirm it, or confirm them all.';step(1.5);$('cConf')?.scrollIntoView({block:'center'});return}
  {const miss=window.Dash&&Dash.artMissing?Dash.artMissing(T):null;if(miss){step(1);say('alert',`Your own card design still needs ${miss.join(', ')}. All four files (front, back, front spot UV, back spot UV) are needed before it can print.`);return}}
  if(!valid())return;
  // A company does not pay here. It signs in, the order goes to HappyTap, and HappyTap approves it with the credit and sends the bill.
  if(window.SRV){Auth.need('team',async()=>{const b=$('cNextBtn');b.disabled=true;try{const r=await SRV.api('team/order',{team:Team.pack(),ids:conf().map(p=>p.id),did:D[T.d].id,base:window.Dash?Dash.baseOf(T):'',d:T.d,dir:Team.dirNow(T),mode:T.ship.mode});T.orders.unshift(r.order);const M=new Map(r.people.map(x=>[x[0],x]));T.people.forEach(p=>{const m=M.get(p.id);if(m){p.ord=m[1]||undefined;if(m[2])p.slug=m[2]}});T.step=0;save();Team.go('admin',{made:r.order.n,no:r.order.no})}catch(e){SRV.say(e.message)}b.disabled=false});return}
  Auth.need('team',u=>{const no='HT-T'+(2100+T.orders.length*3+T.co.length%7),total=Team.total(T,n);T.orders.unshift({no,at:Date.now(),n,total,d:T.d,did:D[T.d].id,dir:Team.dirNow(T),fin:'uv',mode:T.ship.mode,credit:true});window.Grow?.hit('t');conf().forEach(q=>q.ord=no);T.step=0;save();
    Mail.send('co_received',T.bill.email||u.email||'+91 '+u.phone,{first:(T.bill.admin||u.name||'').trim().split(/\s+/)[0]||'there',order:no,n,company:T.co||'your team'});Team.go('admin',{made:n,no})})}

// ---------- moving between steps and views ----------
function step(n){if(fi(n)<0)n=0;if(n!==0&&n!==1&&!T.people.length){n=0;say('alert','Add your people first: a file, pasted rows or the sample team.')}
  T.step=n;document.querySelectorAll('[data-cstep]').forEach(e=>e.hidden=+e.dataset.cstep!==n);$('cScroll').scrollTop=0;const at=fi(n);
  $('cSteps').innerHTML=FLOW.map(([s,l],i)=>`<button type="button" data-s="${s}" ${i===at?'aria-current="step"':''}>${i<at?ic('check'):''}${innerWidth<480&&s===2.5?'QR':innerWidth<480&&s===1.5?'<span aria-label="Card back">Back</span>':l}</button>`).join('');
  if(n!==1.5)confMsg='';$('cNextBtn').innerHTML=n===3?(conf().length?`Send ${conf().length} ${conf().length===1?'card':'cards'} to print`:'Confirm the designs'):NEXT[n]+ic('next');
  if(n===0)people();if(n===1)card();if(n===1.5)backs();if(n===2)profiles();if(n===2.5)qrs();if(n===3)order();
  Scene.flip=n===1.5||n===2.5?1:0;Scene.mark=0;Scene.mode=n===2?'phone':'card';held=false;paint();price();save()}
Team.step=step;
const HASH={setup:'team-setup',admin:'team-admin',hq:'hq'};
Team.go=(view,note)=>{if(window.PUBLIC&&view==='hq'&&!(window.SRV&&SRV.staff&&SRV.admin)){try{history.replaceState(null,'','#home')}catch(e){}return}if(!Team.on)HT.keep();window.Pg?.hide();Team.on=true;Team.view=view;$('home').hidden=$('make').hidden=true;$('corp').hidden=view!=='setup';$('desk').hidden=view==='setup';
  window.Kbd?.leave();document.body.classList.remove('typing','kb');scrollTo(0,0);try{if(location.hash.slice(1)!==HASH[view])location.hash=HASH[view]}catch(e){}
  if(view==='setup'){Scene.stage='sCorp';room();Scene.ok?Scene.enter('make'):Scene.view='make';step(T.step);cycle()}
  else{clearInterval(cyc);Scene.ok?Scene.enter('off'):Scene.view='off';document.documentElement.style.setProperty('--st','#FBFCF5');Desk.show(view,note)}
  save()};
Team.hide=()=>{if(!Team.on)return;Team.on=false;Team.view='';$('corp').hidden=$('desk').hidden=true;clearInterval(cyc);Scene.stage='sMake';Scene.mode='card';
  try{if(Object.values(HASH).includes(location.hash.slice(1)))location.hash=''}catch(e){}};
function route(){const h=location.hash.slice(1),v=Object.keys(HASH).find(k=>HASH[k]===h);if(v){if(Team.view!==v)Team.go(v)}else if(Team.on)HT.home()}
addEventListener('hashchange',route);

// ---------- wiring ----------
function wire(){panes();
  $('cBack').innerHTML=ic('back');$('cClose').innerHTML=ic('close');$('cPrev').innerHTML=ic('back');$('cNext').innerHTML=ic('next');$('cFlip').innerHTML=ic('flip')+'<span>Flip card</span>';
  $('cSample').innerHTML=ic('users')+'Try a sample team';$('cPasteBtn').innerHTML=ic('clip')+'Paste rows';$('cTpl').innerHTML=ic('download')+'Sample Excel';$('cFileL').insertAdjacentHTML('afterbegin',ic('sheet')+'Choose a file');
  $('cCo').innerHTML=`<label class="f" id="cCoF" data-cf="cCoName"><span class="lab">Company<em><span class="auto">Filled from the email addresses</span></em></span><input class="t" id="cCoName" autocomplete="organization" autocapitalize="words" placeholder="Company name" enterkeyhint="done"></label><label class="up" for="cLogo"><span class="pv" id="cLogoPv">${ic('image')}</span><span>Add the company logo<small>Printed on every card. A PNG with a clear background looks best.</small></span><input class="sr" type="file" id="cLogo" accept="image/*"></label>`;
  $('cClose').onclick=()=>HT.home();$('cBack').onclick=()=>fi(T.step)>0?step(FLOW[fi(T.step)-1][0]):T.orders.length?Team.go('admin'):HT.home();
  $('cSteps').onclick=e=>{const b=e.target.closest('[data-s]');if(b)step(+b.dataset.s)};
  $('cPrev').onclick=()=>turn(-1);$('cNext').onclick=()=>turn(1);
  $('cConf').onclick=e=>{const k=e.target.closest('[data-conf]')?.dataset.conf;if(!k)return;const F=fresh(),p=person(),faint=q=>!!window.Dash&&Dash.qrBad(q,T);confMsg='';
    if(k==='all'){const n=F.filter(faint).length;if(n)confMsg=`The QR code on ${n===1?'one card':n+' cards'} is too faint to scan. Press Auto-fix contrast above.`;else F.forEach(q=>q.ok=true)}
    else if(F.includes(p)){if(!p.ok&&faint(p))confMsg='The QR code on this card is too faint to scan. Press Auto-fix contrast above.';else p.ok=!p.ok}
    confPaint();price();save();document.querySelector('[data-conf="one"]')?.focus()};
  $('cSum').addEventListener('click',e=>{if(!e.target.closest('[data-confall]'))return;if(fresh().some(q=>window.Dash&&Dash.qrBad(q,T))){confMsg='The QR code is too faint to scan. Press Auto-fix contrast above.';step(1.5);$('cConf')?.scrollIntoView({block:'center'});return}fresh().forEach(q=>q.ok=true);save();step(3);$('cNextBtn').focus()});
  $('cFlip').onclick=()=>{if(T.step===2){if(Scene.mode==='phone'){step(1.5);return}Scene.mode='phone';Scene.flip=0}else{Scene.flip++;if((T.step===0||T.step===1)&&Scene.flip%2===1&&ready().length){step(1.5);return}}paint(!Scene.ok)};
  $('cForm').onsubmit=e=>{e.preventDefault();T.step!==3?step(FLOW[fi(T.step)+1][0]):create()};
  $('cForm').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='file'){e.preventDefault();e.target.blur()}});
  $('cForm').addEventListener('focusin',e=>{if(e.target.matches('#cForm .t,#cForm .lrow input')&&innerWidth<900)document.body.classList.add('typing')});
  $('cForm').addEventListener('focusout',()=>setTimeout(()=>{if(!document.activeElement?.matches?.('#cForm .t,#cForm .lrow input'))document.body.classList.remove('typing')},120));
  // getting the list in
  $('cFile').onchange=e=>{const f=e.target.files[0];e.target.value='';take(f)};
  $('cSample').onclick=()=>ingest(sampleRows(),'the sample team');
  $('cPasteBtn').onclick=()=>{const p=$('cPaste');p.hidden=!p.hidden;if(!p.hidden)p.focus()};
  let pt;$('cPaste').addEventListener('input',e=>{clearTimeout(pt);const v=e.target.value;if(v.trim().length>8)pt=setTimeout(()=>{ingest(Sheet.parse(v),'the pasted rows');if(T.people.length){e.target.value='';e.target.hidden=true}},e.inputType==='insertFromPaste'?80:1200)});
  for(const [zone,then] of [[$('cDrop'),0],[$('homeDrop'),1]]){
    zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('over')});zone.addEventListener('dragleave',()=>zone.classList.remove('over'));
    zone.addEventListener('drop',e=>{e.preventDefault();zone.classList.remove('over');const f=e.dataTransfer?.files?.[0];if(!f)return;if(then){T.step=0;Team.go('setup')}take(f)})}
  $('homeFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f){T.step=0;Team.go('setup');take(f)}};
  // a file dropped anywhere else must not replace the page
  addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files'))e.preventDefault()});addEventListener('drop',e=>{if(!e.defaultPrevented&&e.dataTransfer?.files?.length){e.preventDefault();if(Team.view==='setup'&&T.step===0)take(e.dataTransfer.files[0])}});
  // the list
  $('cCoName').oninput=e=>{T.co=e.target.value;T.coAuto=false;$('cCoF').classList.remove('filled');paint();save()};
  $('cLogo').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=Cards.mk(Math.max(1,im.width*k|0),Math.max(1,im.height*k|0));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);logo=c;const p=$('cLogoPv');p.innerHTML='';p.style.backgroundImage=`url(${c.toDataURL()})`;p.style.backgroundSize='contain';Scene.flip=0;paint(true)};im.onerror=()=>URL.revokeObjectURL(u);im.src=u};
  $('cMap').addEventListener('change',e=>{const k=e.target.dataset.col,C=e.target.id==='cCC';if(!(k||C)||!raw)return;const v=e.target.value;if(C)T.cc=v;else if(v==='')delete raw.g.cols[k];else{raw.g.cols[k]=+v;if(k==='name'){delete raw.g.cols.first;delete raw.g.cols.last}}
    T.people=check([...T.people.filter(p=>p.ord||p.manual),...fromRows(raw.rows,raw.g,T)]);T.cur=0;people();paint();price();save()});
  $('cFilter').onclick=e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(v){filter=v;more=false;people()}};
  $('cList').addEventListener('click',e=>{if(e.target.closest('#cMore')){more=true;people();return}
    const ed=e.target.closest('.pedit');if(ed){if(e.target.closest('[data-done]')){openId=null;people()}else if(e.target.closest('[data-del]')){T.people=check(T.people.filter(p=>p.id!==ed.dataset.id));openId=null;T.cur=0;people();paint();price();save()}return}
    const b=e.target.closest('.prow');if(!b)return;const p=byId(b.dataset.id);openId=openId===p.id?null:p.id;const i=shown().indexOf(p);if(i>-1){T.cur=i;held=true;Scene.flip=0;paint(true)}people();if(openId)document.querySelector('.pedit input')?.focus({preventScroll:true})});
  $('cList').addEventListener('input',e=>{const k=e.target.dataset.k,ed=e.target.closest('.pedit');const p=ed&&byId(ed.dataset.id);if(!k||!p)return;p[k]=e.target.value;if(!p.ord)p.ok=false;if(k==='name'||k==='title')paint()});
  $('cList').addEventListener('change',e=>{const k=e.target.dataset.k,ed=e.target.closest('.pedit');const p=ed&&byId(ed.dataset.id);if(!k||!p)return; // the row may be gone: a new file replaced the list
    p.name=caseName(p.name);p.phone=tel(p.phone,T.cc);p.wa=tel(p.wa,T.cc);p.email=p.email.trim().toLowerCase();check(T.people);
    badges();counts();paint();price();save()});
  $('cAdd').onclick=()=>{const p={id:'p'+(++T.seq),name:'',title:'',phone:'',wa:'',email:'',dept:'',office:'',emp:'',addr:'',pin:'',manual:true,issues:[]};T.people.unshift(p);check(T.people);openId=p.id;filter='all';people();price();document.querySelector('.pedit input')?.focus()};
  // profiles
  $('cTiles').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;T.on[k]=!T.on[k];profiles();paint();save();if(T.on[k]&&!T.links[k])$('cl-'+k)?.focus()};
  $('cLinks').onclick=e=>{const k=e.target.closest('[data-off]')?.dataset.off;if(k){T.on[k]=false;profiles();paint();save()}};
  $('cLinks').addEventListener('input',e=>{const k=e.target.dataset.l;if(k){T.links[k]=e.target.value;e.target.closest('.lrow').classList.remove('filled');save()}});
  // delivery and billing: one listener for every box
  const MAP={csName:['ship','name'],csPhone:['ship','phone'],csPin:['ship','pin'],csAddr:['ship','addr'],csCity:['ship','city'],csState:['ship','state'],cbLegal:['bill','legal'],cbGst:['bill','gstin'],cbAdmin:['bill','admin'],cbEmail:['bill','email'],cbPo:['bill','po']};
  $('cForm').addEventListener('input',e=>{const id=e.target.id,m=MAP[id];let v=e.target.value;
    const ob=e.target.closest('.obox');if(ob){const o=T.ship.offices[ob.dataset.office]=T.ship.offices[ob.dataset.office]||{};if(id.startsWith('coPin'))o.pin=e.target.value=v.replace(/\D/g,'').slice(0,6);else o.addr=v;bad(id,false);save();return}
    if(!m)return;
    if(id==='csPin'){v=e.target.value=v.replace(/\D/g,'').slice(0,6);if(v.length===6){const g=Auto.pin(v);for(const [k,el] of [['city','csCity'],['state','csState']])if(g[k]&&!T.ship[k]){T.ship[k]=$(el).value=g[k];document.querySelector(`[data-cf="${el}"]`).classList.add('filled')}}}
    if(id==='cbGst')v=e.target.value=v.toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,15);
    T[m[0]][m[1]]=v;bad(id,false);if(id==='cbGst')gst();if(id==='cbAdmin'&&!T.ship.name){/* the parcel name follows the admin's name until typed */const el=$('csName');if(el&&!el.value)el.placeholder=v}save()});
  $('cForm').addEventListener('change',e=>{if(e.target.id==='csPhone'){T.ship.phone=e.target.value=Auto.phone(T.ship.phone);save()}if(e.target.id==='cbEmail'){T.bill.email=e.target.value=T.bill.email.trim().toLowerCase();save()}});
  $('cDirs').onclick=e=>{const v=e.target.closest('[data-dir]')?.dataset.dir;if(!v)return;if(D[T.d].img&&v!==Team.dirNow(T)){T.dir=v===(T.dir||'h')?(v==='v'?'h':'v'):T.dir;}Team.setDir(T,v);tier=kind='all';confMsg='';card();room();Scene.flip=0;paint(true);price();fan();$('cDirs').querySelector(`[data-dir="${v}"]`)?.focus({preventScroll:true})};
  $('cThumbs').onclick=e=>{const b=e.target.closest('.th');if(!b)return;if(window.Dash)Dash.coUse(T,+b.dataset.i);else T.d=+b.dataset.i;confMsg='';cInfo();confPaint();document.querySelectorAll('#cThumbs .th').forEach(x=>x.setAttribute('aria-pressed',x===b));room();Scene.flip=0;paint(true);price();fan();save()};
  // a template to fill in, where this page may hand over files
  try{window.claude?.use?.('downloads').then(d=>{Team.dl=d;window.Desk?.fresh?.()}).catch(()=>{})}catch(e){}
  // the sample sheet: the format to follow. Saved as a real Excel file where the page may save files, copied as rows otherwise.
  const SAMPLE=Team.SAMPLE=[['Name','Job title','Mobile','WhatsApp number','Email'],['Priya Nair','Sales Manager','98400 12345','97900 54321','priya@yourcompany.com'],['Arjun Mehta','Site Engineer','98400 23456','98400 23456','arjun@yourcompany.com'],['Fatima Khan','Architect','98400 34567','98400 34567','fatima@yourcompany.com'],['Rahul Verma','Finance Manager','98400 45678','98400 45678','rahul@yourcompany.com'],['Meera Iyer','Relationship Manager','98400 56789','98400 56789','meera@yourcompany.com'],['Daniel Lee','Regional Manager','+1 415 555 0132','+1 415 555 0132','daniel@yourcompany.com']];
  $('cFmt').innerHTML=`<thead><tr>${SAMPLE[0].map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${[SAMPLE[1],SAMPLE[6]].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('cTpl').onclick=()=>Team.dl?Team.give('Happytap team sample.xlsx',Sheet.xlsx(SAMPLE,'Team'),$('cTpl')):Team.give('',SAMPLE.map(r=>r.join('\t')).join('\n'),$('cTpl'));
  for(const [id,k] of [['cAdName','name'],['cAdEmail','email']]){$(id).value=T.admin[k]||'';$(id).oninput=e=>{T.admin[k]=e.target.value;save()}}
}
// Hand a file to the viewer where the page is allowed to; otherwise copy text to the clipboard.
Team.give=async(filename,data,btn)=>{const done=t=>{if(!btn)return;const old=btn.innerHTML;btn.innerHTML=ic('check')+t;setTimeout(()=>btn.innerHTML=old,1800)};
  if(Team.dl)try{await Team.dl.save({filename,data});done('Saved');return}catch(e){if(e?.code==='declined')return}
  if(typeof data==='string')try{await navigator.clipboard.writeText(data);done('Copied')}catch(e){done('Could not copy')}
  else if(filename)try{const a=document.createElement('a'),u=URL.createObjectURL(data);a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);done('Sent to downloads')}catch(e){done('Could not save')}};

// The fan of five cards on the home page.
const FAN=[['Priya Nair','Sales Manager'],['Arjun Mehta','Site Engineer'],['Fatima Khan','Architect'],['Rahul Verma','Finance Manager'],['Meera Iyer','Relationship Manager']];
function fan(){const box=$('fanbox');if(!box)return;if(!box.firstChild)box.innerHTML=FAN.map((_,i)=>`<canvas width="420" height="265" style="--i:${i}"></canvas>`).join('');
  const d=D[T.people.length?T.d:WEIMAR];[...box.children].forEach((c,i)=>Cards.front(d,{name:FAN[i][0],title:FAN[i][1],company:T.co||'Northgate Homes',qr:'square',url:''},'uv',420,{c},false))}

// ---------- saved with the rest of the draft (app.js) ----------
wire();
Team.pack=()=>({...T,people:T.people.slice(0,Sheet.LIMIT).map(({_photo,...p})=>p)}); // a photo picked in the welcome preview stays in this page
// The team is kept in this browser under its own key, written a moment after the last change.
const KEY='happytap-alt-team';let st=0;const flush=()=>{clearTimeout(st);st=0;try{localStorage.setItem(KEY,JSON.stringify(Team.pack()))}catch(e){}};
// what a visitor's page needs to show the company's card: the design, or a small picture of an uploaded one
const packMt=()=>{const d=D[T.d];if(!d)return;const on=T.look==='match'||(T.themes||[]).some(t=>t.look==='match'),k=on?d.id+(d.img?'':'*'):'';if((T.mt?.k||'')===k)return;T.mt=on?{k,...matchPack(d,T.co)}:null};
function save(){try{packMt()}catch(e){}if(!st)st=setTimeout(flush,300)}Team.save=save;addEventListener('pagehide',()=>{if(st)flush()});
Team.start=(o,view)=>{if(!o)try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(o&&Array.isArray(o.people)){if(o.v!==2){if(typeof o.d==='number')o.d++;for(const r of o.orders||[])if(typeof r.d==='number')r.d++;o.v=2}
    const b=blank();if(o.lv!==2&&!o.theme)o.theme=PAGE0;for(const k in b)if(o[k]!=null&&typeof o[k]===typeof b[k]&&Array.isArray(o[k])===Array.isArray(b[k]))T[k]=typeof b[k]==='object'&&!Array.isArray(b[k])?{...b[k],...o[k]}:o[k];
    T.ship={...b.ship,...T.ship,offices:{...(T.ship.offices||{})}};T.people=check(T.people.filter(p=>p&&typeof p==='object').map(p=>({id:String(p.id||'p'+(++T.seq)),name:String(p.name||''),title:String(p.title||''),phone:String(p.phone||''),wa:String(p.wa||''),email:String(p.email||''),dept:String(p.dept||''),office:String(p.office||''),emp:String(p.emp||''),addr:String(p.addr||''),pin:String(p.pin||''),ord:p.ord?String(p.ord):undefined,off:!!p.off,reprint:!!p.reprint,manual:!!p.manual,inv:+p.inv||0,seen:!!p.seen,ready:!!p.ready,bio:String(p.bio||''),...(p.slug?{slug:String(p.slug)}:{}),issues:[]})));
    if(!D[T.d]||D[T.d].co)T.d=FIRST;T.fin='uv';window.Dash?.artApply(T);for(const r of T.orders){const i=r.did?D.findIndex(d=>d.id===r.did):-1;if(i>=0)r.d=i;else if(!D[r.d])r.d=T.d}}
  fan();document.fonts?.ready?.then(fan);
  // a page opened as one panel only (window.START) shows that panel and nothing to switch away with
  if(window.START&&HASH[window.START])document.documentElement.classList.add('solo');
  const h=location.hash.slice(1),v=Object.keys(HASH).find(k=>HASH[k]===h)||(HASH[view]?view:'')||(window.START&&HASH[window.START]?window.START:'');if(v)Team.go(v)};
}
