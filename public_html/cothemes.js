// Company profile themes: the company admin keeps up to five looks for the team's profiles.
// The first is the company default (it is the team's own look, colour and part colours); each person may pick another one from the list, if the admin allows it.
{
const $=i=>document.getElementById(i),{esc,ic,keep}=Desk.x,{swt,redraw}=Dash.x;
const MAX=5;
let ed=null,addN=0;
// the list, with the default kept in step with the team's own look
const list=X=>{if(!Array.isArray(X.themes)||!X.themes.length)X.themes=[{id:'t0',name:'Company default'}];if(X.thPick===undefined)X.thPick=true;
  const d=X.themes[0];d.look=X.look||'classic';d.theme=X.theme||'';d.tint=X.tint||null;return X.themes};
const put=(X,t,k,v)=>{t[k]=v;if(t===X.themes[0])X[k]=v};
// the theme one person's profile uses
const of=(p,X)=>{if(!X||!X.thPick||!p||!p.th||!Array.isArray(X.themes))return{look:X.look,theme:X.theme,tint:X.tint};const t=X.themes.find(t=>t.id===p.th);return t&&t!==X.themes[0]?t:{look:X.look,theme:X.theme,tint:X.tint}};
const sample=X=>X.people.find(p=>!p.issues.length)||X.people[0]||{name:'Your Name',title:'Job title',phone:'9876543210',email:'you@company.com',issues:[]};
const draw=(c,X,t,p=sample(X))=>{if(!c)return;const pic=Team.profile(p,{...X,thPick:false,look:t.look,theme:t.theme,tint:t.tint}),x=c.getContext('2d'),h=Math.min(pic.height,c.height*600/c.width);x.clearRect(0,0,c.width,c.height);x.drawImage(pic,0,0,600,h,0,0,c.width,h*c.width/600)};
const users=(X,t)=>X.people.filter(p=>X.thPick&&p.th===t.id).length+(t===X.themes[0]?X.people.filter(p=>!X.thPick||!p.th||!X.themes.some(q=>q.id===p.th&&q!==X.themes[0])).length:0);
const lookName=k=>(LOOKS.find(l=>l[0]===k)||LOOKS[0])[1];

function page(X){const L=list(X),e=ed&&L.find(t=>t.id===ed);
  let h=`<div class="box" id="thBox"><h3>Profile themes</h3><p class="cap">Set up to ${MAX} looks for your team's profiles. The first one is the company default, and everyone starts with it. ${X.thPick?'Each person can switch to any other theme on this list from their own page.':'Everyone uses the default now.'}</p>
  <div class="cthg">${L.map((t,i)=>`<div class="cth${t.id===ed?' on':''}"><canvas width="210" height="301" data-thc="${t.id}" role="img" aria-label="${esc(t.name)} preview"></canvas><b>${esc(t.name)}</b><small>${i===0?'Default. ':''}${lookName(t.look)} layout. ${users(X,t)} ${users(X,t)===1?'person':'people'}</small>
    <div class="acts"><button type="button" class="chip sm" data-x="thed" data-v="${t.id}" aria-pressed="${t.id===ed}">${ic('edit')}Edit</button>${i?`<button type="button" class="chip sm" data-x="thdef" data-v="${t.id}">Make default</button><button type="button" class="chip sm" data-x="thdel" data-v="${t.id}" aria-label="Remove ${esc(t.name)}">${ic('trash')}</button>`:''}</div></div>`).join('')}
  ${L.length<MAX?`<button type="button" class="cth add" data-x="thadd">${ic('plus')}<b>Add a theme</b><small>${MAX-L.length} more ${MAX-L.length===1?'place':'places'}</small></button>`:''}</div>`;
  if(e)h+=`<div class="cthed" id="thEd"><h3>Edit: ${esc(e.name)}</h3><div class="cthedg"><div>
    <label class="f"><span class="lab">Theme name</span><input class="t" id="thName" maxlength="30" value="${esc(e.name)}" autocomplete="off"></label>
    <h3 class="sh">Layout</h3><div class="chips" role="radiogroup" aria-label="Layout">${LOOKS.map(([k,l])=>`<button type="button" class="chip" role="radio" aria-checked="${e.look===k}" data-x="thlook" data-v="${k}">${l}</button>`).join('')}</div>
    <h3 class="sh">Colour</h3><div class="sw" id="thCols" role="group" aria-label="Profile colour"></div><div id="thTints"></div>
    <div class="acts" style="justify-content:flex-start;margin-top:14px"><button type="button" class="btn" data-x="thdone">Done</button></div></div>
    <div class="phonepic"><canvas id="thBig" width="300" height="645" role="img" aria-label="Preview of ${esc(e.name)} on a profile"></canvas></div></div></div>`;
  h+=`<div class="mailopt" style="margin-top:16px">${swt(X.thPick,'data-x="thpick"','People may choose their own theme from this list')}<span><b>People may choose a theme</b><small>${X.thPick?'Each person picks one of these when they check their profile. You can also set it for them from People.':'Everyone uses the default. Turn this on to let people pick from the list.'}</small></span></div>
  ${X.thPick&&X.people.some(p=>p.th)?`<button type="button" class="chip" data-x="threset" style="margin-top:10px">${ic('redo')}Put everyone back on the default</button>`:''}
  <p class="note">${X.demo?'This is the sample company: try the themes here, then set up your own team to keep them. ':''}A change here shows on every profile that uses that theme at once. The printed cards stay the same.</p></div>`;
  return h}

function after(X){list(X);document.querySelectorAll('[data-thc]').forEach(c=>{const t=X.themes.find(t=>t.id===c.dataset.thc);if(t)draw(c,X,t)});
  const e=ed&&X.themes.find(t=>t.id===ed);if(!e)return;
  const paint=()=>{draw($('thBig'),X,e);const c=document.querySelector(`[data-thc="${e.id}"]`);if(c)draw(c,X,e);keep()};
  const tp=tintUI($('thTints'),()=>({look:e.look,theme:e.theme||D0(X),tint:e.tint}),t=>{put(X,e,'tint',t);paint()});
  pageCols($('thCols'),()=>e.theme,v=>{put(X,e,'theme',v);paint();tp()},'Match the card');paint()}
const D0=X=>(Desk.x.D[X.d]||Desk.x.D[0]).back[0];

Dash.ext.after.push((p,X)=>{if(p==='co:themes'&&X)after(X)});
Dash.ext.click.push((x,v,t)=>{const X=Desk.x.X();if(!X||!/^th/.test(x))return false;const L=list(X),f=id=>L.find(q=>q.id===id);
  switch(x){
  case 'thed':ed=ed===v?null:v;redraw();(ed?$('thName'):document.querySelector(`[data-x="thed"][data-v="${v}"]`))?.focus();return true;
  case 'thdone':ed=null;redraw();document.querySelector(`[data-x="thed"][data-v="${v||''}"]`)?.focus();return true;
  case 'thadd':{if(L.length>=MAX)return true;const b=L[0],id='t'+Date.now().toString(36)+(addN++);const used=new Set(L.map(q=>(q.theme||'').toUpperCase())),col=(PAGECOL.find(([c])=>!used.has(c))||PAGECOL[0])[0];
    L.push({id,name:'Theme '+(L.length+1),look:b.look,theme:col,tint:null});ed=id;keep();redraw();$('thName')?.select();return true}
  case 'thdef':{const t=f(v);if(!t)return true;const d=L[0],copy={look:d.look,theme:d.theme,tint:d.tint};L.splice(L.indexOf(t),1);L.unshift(t);X.look=t.look;X.theme=t.theme;X.tint=t.tint;
    // the old default keeps its look as an ordinary theme; the people on it move with it
    Object.assign(d,copy);X.people.forEach(p=>{if(p.th===t.id)delete p.th;else if(!p.th||!L.some(q=>q.id===p.th))p.th=d.id});keep();redraw();return true}
  case 'thdel':{const t=f(v);if(!t||t===L[0])return true;L.splice(L.indexOf(t),1);X.people.forEach(p=>{if(p.th===t.id)delete p.th});if(ed===v)ed=null;keep();redraw();return true}
  case 'thlook':{const e=f(ed);if(!e)return true;if(v==='match'){put(X,e,'theme','');put(X,e,'tint',null)}put(X,e,'look',v);keep();redraw();document.querySelector(`[data-x="thlook"][data-v="${v}"]`)?.focus();return true}
  case 'thpick':X.thPick=!X.thPick;keep();redraw();document.querySelector('[data-x="thpick"]')?.focus();return true;
  case 'threset':X.people.forEach(p=>delete p.th);keep();redraw();return true}
  return false});
Dash.ext.input.push(t=>{if(t.id!=='thName')return false;const X=Desk.x.X(),e=X&&list(X).find(q=>q.id===ed);if(e){e.name=t.value.trim()||'Theme';const b=document.querySelector('.cth.on b');if(b)b.textContent=e.name;keep()}return true});

// one person's choice: on their welcome page and in their row on People
const choices=X=>X.thPick&&list(X).length>1;
const pickHtml=(p,X,where)=>{if(!choices(X))return '';const L=X.themes,cur=of(p,X),sel=L.find(t=>t.id===p.th)||L[0];
  return `<div class="cthp" data-thwho="${where}"><h3 class="sh">${where==='emp'?'Choose your profile theme':'Profile theme'}</h3><p class="note" style="margin:0 0 8px">${where==='emp'?`${esc(X.co||'Your company')} chose these looks. Pick the one you like.`:'The look of this person\'s profile, from your themes.'}</p>
  <div class="cthr" role="radiogroup" aria-label="Profile theme">${L.map(t=>`<button type="button" role="radio" aria-checked="${t===sel}" data-thpick="${t.id}"><canvas width="105" height="150" data-thp="${t.id}" aria-hidden="true"></canvas><span>${esc(t.name)}</span></button>`).join('')}</div></div>`};
const pickDraw=(p,X,box)=>{if(!box)return;box.querySelectorAll('[data-thp]').forEach(c=>{const t=X.themes.find(t=>t.id===c.dataset.thp);if(t)draw(c,X,t,p)})};
const choose=(p,X,id)=>{if(id===X.themes[0].id)delete p.th;else p.th=id;keep()};
// the welcome page: the choice sits above "Looks right, go live"
document.addEventListener('click',e=>{const b=e.target.closest('[data-thpick]');if(!b)return;const box=b.closest('.cthp'),X=Desk.x.X();if(!box||!X)return;
  const p=box.dataset.thwho==='emp'?EP():PP(X);if(!p)return;choose(p,X,b.dataset.thpick);box.querySelectorAll('[data-thpick]').forEach(q=>q.setAttribute('aria-checked',q===b));
  if(box.dataset.thwho==='pd'){Dash.personDraw?.(p,X)}});
let epRef=null,ppRef=null;const EP=()=>epRef,PP=()=>ppRef;
window.CoTh={MAX,list,of,page,pickHtml,
  emp:(p,X)=>{epRef=p;return pickHtml(p,X,'emp')},empDraw:(p,X)=>pickDraw(p,X,document.querySelector('[data-thwho="emp"]')),
  person:(p,X)=>{ppRef=p;return pickHtml(p,X,'pd')},personDraw:(p,X)=>pickDraw(p,X,document.querySelector('[data-thwho="pd"]'))};
}
