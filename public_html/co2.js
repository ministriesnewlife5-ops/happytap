// Company panel extras: who may change what on a profile, numbers for each person, profiles on the company's own
// web address, the yearly plan for the team's profiles, and ratings from the company admin and its people.
{
const $=i=>document.getElementById(i),{esc,ic,rs,num,hash,stateOf,taps,first,keep,mine,D,day}=Desk.x,{swt,say,redraw,give}=Dash.x;
const one=(n,a,b)=>`${num(n)} ${n===1?a:b}`,YEAR=Biz.YEAR;
// ---------- 12. who may change what ----------
const RIGHTS=[['photo','Photo','Each person adds their own photo.','Profiles show initials until you add a photo for them.'],['bio','A line about themselves','Each person writes their own line.','Nobody adds a line of their own.'],
  ['phone','Mobile number','Each person can correct their own number.','The number from your staff list stays.'],['email','Email','Each person can correct their own email.','The email from your staff list stays.'],
  ['whatsapp','WhatsApp number','Each person can use a different number for WhatsApp.','WhatsApp opens on the mobile number.'],['links','Their own LinkedIn','Each person adds a LinkedIn page of their own.','Only the company links show.']];
const rightsOf=X=>{if(!X.rights||typeof X.rights!=='object')X.rights=X.edit==='self'?{photo:true,bio:true}:{};return X.rights};
const rightsBox=X=>{const R=rightsOf(X),n=RIGHTS.filter(r=>R[r[0]]).length;
  return `<div class="box" id="rightsBox"><h3>Who may change what</h3><p class="cap">Name, job title, company and the card design are printed on the card, so those always stay with you. For the rest of a profile, choose what each person may change themselves. ${n?one(n,'thing is','things are')+' open to them now.':'Everything is locked now: only you change profiles.'}</p>
  ${RIGHTS.map(([k,l,a,b])=>`<div class="mailopt">${swt(!!R[k],`data-x="coright" data-v="${k}"`,`People may change: ${l}`,X.demo)}<span><b>${l}</b><small>${R[k]?a:b}</small></span></div>`).join('')}
  <p class="note">${X.demo?'This is the sample company. Set up your own team to change these.':'A locked item shows a lock on the person\'s own page. You can still change it for them from People.'}</p></div>`};
// the extra boxes one person sees on their welcome page, for what the company has opened
const welcomeFields=(p,X)=>{const R=rightsOf(X),L=p.links||{},f=[];
  if(R.phone)f.push(`<label class="f"><span class="lab">Mobile number</span><input class="t" id="empPhone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(p.phone||'')}"></label>`);
  if(R.email)f.push(`<label class="f"><span class="lab">Email</span><input class="t" id="empEmail" type="email" inputmode="email" autocomplete="email" value="${esc(p.email||'')}"></label>`);
  if(R.whatsapp)f.push(`<label class="f"><span class="lab">WhatsApp number <em><span class="opt">If it is a different number</span></em></span><input class="t" id="empWa" type="tel" inputmode="tel" autocomplete="off" value="${esc(p.wa||'')}"></label>`);
  if(R.links)f.push(`<label class="f"><span class="lab">Your LinkedIn <em><span class="opt">Optional</span></em></span><input class="t" id="empLi" inputmode="url" autocomplete="off" placeholder="linkedin.com/in/yourname" value="${esc(L.linkedin||'')}"></label>`);
  const locked=RIGHTS.filter(r=>!R[r[0]]).map(r=>r[1].toLowerCase());
  return f.join('')+(locked.length?`<p class="note">${ic('lock')}Set by ${esc(X.co||'your company')} for everyone: ${locked.join(', ')}.</p>`:'')+'<p class="err" id="empErr" role="alert"></p>'};
// returns a message when something typed there cannot be kept
const welcomeSave=(p,X)=>{const R=rightsOf(X),v=id=>$(id)?$(id).value.trim():null;
  const ph=v('empPhone'),em=v('empEmail'),wa=v('empWa'),li=v('empLi');
  if(R.phone&&ph!==null){if(!Auto.isMobile(ph))return['Check that mobile number. It needs 10 digits, or a country code outside India.','empPhone'];p.phone=Auto.phone(ph).replace(/^\+91\s*/,'').replace(/\s/g,'')}
  if(R.email&&em!==null){if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em))return['That email does not look complete.','empEmail'];p.email=em.toLowerCase()}
  if(R.whatsapp&&wa!==null){if(wa&&!Auto.isMobile(wa))return['Check that WhatsApp number. It needs 10 digits, or a country code outside India. Leave it empty to use your mobile number.','empWa'];p.wa=wa?Auto.phone(wa).replace(/^\+91\s*/,'').replace(/\s/g,''):''}
  if(R.links&&li!==null){p.links=p.links||{};if(li)p.links.linkedin=li.replace(/^https?:\/\//i,'');else delete p.links.linkedin}
  return null};

// ---------- 13. numbers for each person ----------
let nd=30,ns='views';
const COLS=[['views','Profile views'],['taps','Card taps'],['scans','QR scans'],['saves','Contacts saved'],['clicks','Button taps'],['leads','Leads']];
const numsOf=(p,days)=>{const t=taps(p);if(!t)return{views:0,taps:0,scans:0,saves:0,clicks:0,leads:0};const k=days===7?.24:days===90?2.85:1,h=n=>(hash(p.id+p.name+n)%100)/100,tp=Math.max(1,Math.round(t*k)),sc=Math.round(tp*(.22+h('s')*.3)),ln=Math.round(tp*(.1+h('l')*.25)),v=tp+sc+ln;
  return{views:v,taps:tp,scans:sc,saves:Math.round(v*(.26+h('v')*.18)),clicks:Math.round(v*(.45+h('c')*.4)),leads:Math.round(v*(.03+h('d')*.07))}};
const numsRows=X=>X.people.filter(p=>stateOf(p)==='active').map(p=>({p,n:numsOf(p,nd)})).sort((a,b)=>ns==='name'?a.p.name.localeCompare(b.p.name):b.n[ns]-a.n[ns]);
const numsBox=X=>{const L=numsRows(X);if(!L.length)return '';const tot={};COLS.forEach(([k])=>tot[k]=L.reduce((a,r)=>a+r.n[k],0));
  return `<div class="box" id="numsBox"><div class="bh"><div><h3>Numbers for each person</h3><p class="cap">Who is using their card, and what it brings in. ${X.sample||X.demo?'Sample numbers, to show the layout: on the live site these are counted from real taps and scans.':''}</p></div><button type="button" class="chip" data-x="conumcsv">${ic('download')}Download (CSV)</button></div>
  <div class="find" style="margin-top:10px"><label class="sr" for="coNd">Period</label><select id="coNd">${[[7,'Last 7 days'],[30,'Last 30 days'],[90,'Last 90 days']].map(([d,l])=>`<option value="${d}"${nd===d?' selected':''}>${l}</option>`).join('')}</select><label class="sr" for="coNs">Sort by</label><select id="coNs"><option value="name"${ns==='name'?' selected':''}>Sort by name</option>${COLS.map(([k,l])=>`<option value="${k}"${ns===k?' selected':''}>Most ${l.toLowerCase()}</option>`).join('')}</select></div>
  <div class="scrollx"><table class="t3 nums"><thead><tr><th scope="col">Person</th>${COLS.map(([k,l])=>`<th scope="col">${l}</th>`).join('')}</tr></thead><tbody>${L.slice(0,60).map(({p,n})=>`<tr><td data-l="Person"><b>${esc(p.name)}</b><small>${esc([p.title,p.dept].filter(Boolean).join(', '))}</small></td>${COLS.map(([k,l])=>`<td data-l="${l}">${num(n[k])}</td>`).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row">All ${L.length} active cards</th>${COLS.map(([k,l])=>`<td data-l="${l}"><b>${num(tot[k])}</b></td>`).join('')}</tr></tfoot></table></div>${L.length>60?`<p class="cap" style="margin-top:8px">The first 60 of ${L.length}. The download has everyone.</p>`:''}</div>`};

// ---------- 14. profiles on the company's own web address ----------
let dErr='';
const domainBox=X=>{const d=X.domain,ex=X.people.find(p=>!p.issues.length),slug=ex?Team.url(ex).split('/').pop():'priya-nair';
  return `<div class="box" id="domBox"><div class="bh"><div><h3>Profiles on your own web address</h3><p class="cap">Every profile can open under your company's address, such as cards.yourcompany.com/${esc(slug)}, in place of happytap.in.</p></div><span class="st">${ic('plug')}Live site only</span></div>
  ${d&&d.host?`<p class="found"><b>${esc(d.host)}</b><span>Ask whoever looks after your website to add this record, then profiles open at ${esc(d.host)}/${esc(slug)}.</span></p>
   <div class="scrollx"><table class="t2"><thead><tr><th>Type</th><th>Name</th><th>Points to</th></tr></thead><tbody><tr><td>CNAME</td><td>${esc(d.host.split('.')[0])}</td><td>profiles.happytap.in</td></tr></tbody></table></div>
   <p class="conn" style="margin-top:10px"><span class="st fix">${ic('clock')}Waiting for the record</span></p><div class="acts" style="justify-content:flex-start;margin-top:10px"><button type="button" class="chip" data-x="codomx">${ic('trash')}Remove this address</button></div>
   <p class="note">On the live site HappyTap checks the record every few minutes, adds the security certificate and switches the links over. The happytap.in links keep working, so printed QR codes never break.</p>`
  :`<label class="f"><span class="lab">Web address for your team's profiles</span><input class="t" id="coDom" inputmode="url" autocomplete="off" autocapitalize="none" placeholder="cards.yourcompany.com"${X.demo?' disabled':''}></label>${dErr?`<p class="err" role="alert" style="display:flex">${ic('alert')}<span>${esc(dErr)}</span></p>`:''}
   <div class="acts" style="justify-content:flex-start;margin-top:10px"><button type="button" class="btn" data-x="codom"${X.demo?' disabled':''}>Use this address</button></div><p class="note">Use a part of your own address kept for the cards, such as cards. or team. Your main website is not touched.</p>`}</div>`};

// ---------- the yearly plan for the team's profiles ----------
const planOf=X=>{const first=X.orders.length?Math.min(...X.orders.map(o=>o.at)):0,P=X.plan||{},until=P.until||(first?first+YEAR:0),n=X.people.filter(p=>p.ord&&!p.off&&(!window.Dash?.ordState||Dash.ordState(X.orders.find(o=>o.no===p.ord),X)!=='wait')).length;return{first,until,n,amt:n*(+Biz.CFG.plan.price||0),left:until?Math.ceil((until-Biz.now())/Biz.DAY):0,hist:P.hist||[]}};
const planBox=X=>{const p=planOf(X),price=+Biz.CFG.plan.price;if(!p.first)return '';
  return `<div class="box" id="coPlan"><h3>Yearly plan for your team's profiles</h3><p class="cap">Each card carries its first year of the digital profile. After that a profile is ${rs(price)} a year. Nothing is for life: you choose each year which profiles to keep.</p>
  <div class="tilesK" style="margin-top:10px"><div class="kpi"><span>Profiles on the plan</span><b>${num(p.n)}</b><small>Cards approved and switched on</small></div><div class="kpi"><span>Paid until</span><b style="font-size:24px">${day(p.until)}</b><small>${p.left>0?one(p.left,'day left','days left'):'Renewal is due'}</small></div><div class="kpi"><span>Next year</span><b>${rs(p.amt)}</b><small>${num(p.n)} × ${rs(price)}</small></div></div>
  ${p.hist.length?`<p class="said" role="status">${ic('check')}Renewed on ${day(p.hist[0].at)} for ${one(p.hist[0].n,'profile','profiles')}: ${rs(p.hist[0].amt)} goes on your next bill.</p>`:''}
  <div class="acts" style="justify-content:flex-start;margin-top:12px"><button type="button" class="btn" data-x="coplan"${X.demo||!p.n||p.left>400?' disabled':''}>Renew for another year, ${rs(p.amt)}</button></div>${p.left>400?'<p class="cap" style="margin-top:8px">The plan is paid for more than a year ahead, so there is nothing to renew yet.</p>':''}
  <p class="note">${X.demo?'This is the sample company.':'The renewal goes on credit, like your card orders: HappyTap adds it to your next bill. Turn a card off under People before you renew, and its profile is left out.'}</p></div>`};

// ---------- 24. ratings from the company admin and its people ----------
const RT=Grow.RT,keepR=()=>Dash.x.set('happytap-alt-rate',RT);
let rd=null,rnote='';
const delivered=X=>X.orders.some(o=>{const s=Dash.ordState(o,X);return s==='ok'})&&(X.sample||X.demo||X.people.some(p=>stateOf(p)==='active'||stateOf(p)==='deliv'));
const mineR=X=>RT.list.find(r=>r.who==='admin'&&r.co===(X.co||'')&&r.order===(X.orders[0]?.no||''));
const starsPick=(n,k)=>`<div class="starpick" role="radiogroup" aria-label="Your rating">${[1,2,3,4,5].map(i=>`<button type="button" role="radio" aria-checked="${n===i}" aria-label="${i} ${i===1?'star':'stars'}" data-x="${k}" data-v="${i}"${i<=n?' class="on"':''}>${ic('star')}</button>`).join('')}</div>`;
const showR=r=>`<li${r.hide?' class="off"':''}><div><span class="sr">${r.stars} out of 5.</span><span class="stars" style="--r:${r.stars}" aria-hidden="true"></span><b>${esc(r.name||'Someone on the team')}</b><small>${r.who==='admin'?'Company admin':'Uses the card'}, ${day(r.at)}</small>${r.text?`<p>${esc(r.text)}</p>`:''}${r.photo?`<img class="rphoto" src="${r.photo}" alt="Photo sent with the rating">`:''}${r.reply?`<p class="rreply"><b>HappyTap replied</b> ${esc(r.reply.text)}</p>`:''}</div></li>`;
const ratePage=X=>{const mineOne=mineR(X),team=RT.list.filter(r=>r.who==='employee'&&r.co===(X.co||'')),can=!X.demo&&X.orders.length;
  if(!rd||rd.co!==X.co)rd={co:X.co,stars:mineOne?mineOne.stars:0,text:mineOne?mineOne.text:'',photo:mineOne?mineOne.photo||'':'',name:mineOne?!!mineOne.name:true,edit:!mineOne};
  let h=`<div class="grid2 wide"><div class="box" id="coRate"><h3>Rate your cards</h3><p class="cap">Tell other companies how the cards and the service were. Your rating shows on the card's page on the website, with your first name and company if you allow it.</p>`;
  if(!can)h+=`<p class="note">${X.demo?'This is the sample company. Set up your own team, and you can rate the cards once they arrive.':'You can rate the cards once your first order is placed.'}</p>`;
  else if(mineOne&&!rd.edit)h+=`<ul class="rlist" style="margin-top:10px">${showR(mineOne)}</ul><p class="cap">${mineOne.hide?'HappyTap has taken this rating off the website.':'It is on the card page and counts towards its rating.'}</p><div class="acts" style="justify-content:flex-start;margin-top:8px"><button type="button" class="chip sm" data-x="corredit">${ic('edit')}Change my rating</button></div>`;
  else h+=`${starsPick(rd.stars,'corstar')}<label class="f"><span class="lab">A few words, if you like</span><textarea class="t" id="corText" rows="3" maxlength="300" placeholder="How did the order go? What do your people say?">${esc(rd.text)}</textarea></label>
    <label class="chip fpick" style="margin-top:12px">${ic('camera')}<span>${rd.photo?'Photo added. Change it':'Add a photo of your cards'}</span><input type="file" id="corPhoto" accept="image/*" class="sr"></label>${rd.photo?`<img class="rphoto" src="${rd.photo}" alt="Your photo"><button type="button" class="lk" data-x="corphx">Remove the photo</button>`:''}
    <label class="ckl"><input type="checkbox" id="corName"${rd.name?' checked':''}><span>Show my first name and ${esc(X.co||'our company')} beside it</span></label><p class="err" id="corErr" role="alert"></p>
    <div class="acts" style="justify-content:flex-start"><button type="button" class="btn" data-x="corsave">${ic('check')}Save my rating</button></div>`;
  h+=`${rnote?`<p class="said" role="status">${ic('check')}${esc(rnote)}</p>`:''}</div>
  <div class="box"><h3>From your people</h3><p class="cap">Each person can rate their card from their own welcome page, once their profile is live. ${team.length?'':'Nobody has yet.'}</p>${team.length?`<ul class="rlist" style="margin-top:10px">${team.map(showR).join('')}</ul>`:''}</div></div>`;rnote='';return h};
// one person rates their card on their welcome page (the last step, when the profile is live)
let er=null;
const empRate=(p,X)=>{const mineOne=RT.list.find(r=>r.who==='employee'&&r.pid===p.id&&r.co===(X.co||''));if(!er||er.pid!==p.id)er={pid:p.id,stars:mineOne?mineOne.stars:0};
  return `<div class="ratebox" id="empRate" style="margin-top:14px"><b>How do you like your card?</b>${mineOne?`<p class="crate"><span class="sr">${mineOne.stars} out of 5.</span><span class="stars" style="--r:${mineOne.stars}" aria-hidden="true"></span></p><p class="cap">Thank you. Your rating is saved.</p>`
  :`<div class="starpick" role="radiogroup" aria-label="Your rating">${[1,2,3,4,5].map(i=>`<button type="button" role="radio" aria-checked="${er.stars===i}" aria-label="${i} ${i===1?'star':'stars'}" data-er="star" data-v="${i}"${i<=er.stars?' class="on"':''}>${ic('star')}</button>`).join('')}</div>
   <label class="f"><span class="lab">A few words, if you like</span><input class="t" id="erText" maxlength="200" autocomplete="off" placeholder="What did people say when you tapped it?"></label><div class="acts" style="justify-content:flex-start;margin-top:8px"><button type="button" class="chip" data-er="save">${ic('check')}Save my rating</button></div>`}</div>`};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-er]');if(!b||!er)return;const X=Desk.x.X(),p=X&&X.people.find(q=>q.id===er.pid);if(!p)return;
  if(b.dataset.er==='star'){er.stars=+b.dataset.v;b.parentNode.querySelectorAll('button').forEach(q=>{const n=+q.dataset.v;q.classList.toggle('on',n<=er.stars);q.setAttribute('aria-checked',n===er.stars)});return}
  if(b.dataset.er==='save'){if(!er.stars){b.parentNode.parentNode.querySelector('.starpick button').focus();return}
    RT.list.unshift({id:'r'+Date.now().toString(36),d:D[X.d].id,stars:er.stars,text:($('erText')?.value||'').trim().replace(/\s+/g,' ').slice(0,200),name:first(p),at:Date.now(),order:p.ord||'',hide:false,who:'employee',co:X.co||'',pid:p.id});keepR();window.HT?.stale?.();
    const box=$('empRate');if(box)box.outerHTML=empRate(p,X)}});

Dash.ext.click.push((x,v,t,X0)=>{const X=Desk.x.X();if(!X)return false;
  switch(x){
  case 'coright':{if(X.demo)return true;const R=rightsOf(X);R[v]=!R[v];X.edit=R.photo||R.bio?'self':'admin';keep();redraw();document.querySelector(`[data-x="coright"][data-v="${v}"]`)?.focus();return true}
  case 'conumcsv':give(`${X.co||'Team'} numbers, last ${nd} days.csv`,Sheet.csv([['name','job_title',...COLS.map(c=>c[1].toLowerCase().replace(/ /g,'_'))],...numsRows(X).map(({p,n})=>[p.name,p.title,...COLS.map(c=>n[c[0]])])]),t);return true;
  case 'codom':{const h=($('coDom').value||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'');dErr=!h?'Type the address first.':!/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.){2,}[a-z]{2,}$/.test(h)?'Use a part of your own address, such as cards.yourcompany.com.':/happytap\.in$/.test(h)?'That is HappyTap\'s own address. Use one on your company\'s website.':'';
    if(!dErr){X.domain={host:h,at:Date.now()};keep()}redraw();(dErr?$('coDom'):$('domBox')?.querySelector('.found b'))?.focus?.();return true}
  case 'codomx':delete X.domain;keep();redraw();$('coDom')?.focus();return true;
  case 'coplan':{if(window.SRV){SRV.say('To renew your team for another year, write to support@happytap.in. HappyTap adds it to your next bill.');return true}const p=planOf(X);if(!p.n||X.demo||p.left>400)return true;const price=+Biz.CFG.plan.price,until=Math.max(p.until,Biz.now())+YEAR;
    const r=Biz.place({kind:'plan',src:'company',lines:[{k:'plan',id:'plan-team',name:`Profile plan, 1 year, ${X.co||'company'}`,qty:p.n,price,gst:18,hsn:'998314'}],who:{name:X.admin?.name||X.co||'',email:X.admin?.email||''},ship:{name:X.co||'',state:X.ship?.state||''},gstin:X.bill?.gstin||'',total:p.amt,pay:{mode:'credit',ok:true},note:'Team renewal'});
    X.plan={until,hist:[{at:Date.now(),n:p.n,amt:p.amt,no:r.no,until},...p.hist].slice(0,10)};keep();Mail.send('plan_paid',X.admin?.email||X.bill?.email,{first:(X.admin?.name||'there').split(/\s+/)[0],date:day(until),price:rs(p.amt)},{quiet:true});redraw();$('coPlan')?.querySelector('.said')?.scrollIntoView({block:'center'});return true}
  case 'corstar':rd.stars=+v;rd.text=$('corText')?.value||rd.text;redraw();document.querySelector(`[data-x="corstar"][data-v="${v}"]`)?.focus();return true;
  case 'corredit':rd.edit=true;redraw();document.querySelector('[data-x="corstar"]')?.focus();return true;
  case 'corphx':rd.text=$('corText')?.value||rd.text;rd.photo='';redraw();return true;
  case 'corsave':{rd.text=($('corText')?.value||'').trim().replace(/\s+/g,' ').slice(0,300);rd.name=!!$('corName')?.checked;if(!rd.stars){const e=$('corErr');e.innerHTML=ic('alert')+'<span>Choose one to five stars first.</span>';e.style.display='flex';document.querySelector('[data-x="corstar"]')?.focus();return true}
    const old=mineR(X),nm=rd.name?[(X.admin?.name||'').trim().split(/\s+/)[0],X.co].filter(Boolean).join(', '):'',r={id:old?old.id:'r'+Date.now().toString(36),d:D[X.d].id,stars:rd.stars,text:rd.text,name:nm,at:Date.now(),order:X.orders[0]?.no||'',hide:false,who:'admin',co:X.co||'',photo:rd.photo,reply:old?old.reply:null};
    if(old)RT.list.splice(RT.list.indexOf(old),1);RT.list.unshift(r);if(!keepR()){r.photo='';keepR()}rd.edit=false;rnote='Thank you. Your rating is on the card page now.';window.HT?.stale?.();redraw();return true}}
  return false});
Dash.ext.change.push((e,t,f)=>{const X=Desk.x.X();
  if(t.id==='coNd'){nd=+t.value;redraw();$('coNd')?.focus();return true}
  if(t.id==='coNs'){ns=t.value;redraw();$('coNs')?.focus();return true}
  if(t.id==='corPhoto'&&f){rd.text=$('corText')?.value||rd.text;Dash.x.pick(f,700,'image/jpeg',(im,src)=>{rd.photo=src;redraw()});return true}
  return false});
Dash.ext.input.push(t=>{if(t.id==='coDom'){dErr='';return true}return t.id==='corText'});
window.Co2={rightsOf,rightsBox,welcomeFields,welcomeSave,numsBox,numsOf,domainBox,planBox,planOf,ratePage,empRate,RIGHTS};
}
