// The QR code designer, as on today's site and a little further: a colour for the pattern, the corner frames, the corner dots and the
// background (or no background), four dot styles, three corner shapes, ready-made themes, and the code's place and size on the card back,
// set by dragging, by sliders or by the arrow keys. A scan check says how well a phone will read the result.
// The same colour palette is used for the three lines of text on the front of a card.
{
const {$,esc,ic}=Desk.x,W=Cards.W,H=Cards.H,SH=H,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const INKS=[['#14160F','Ink Black'],['#1F3A8A','Navy'],['#0F5132','Forest'],['#7A1E2C','Maroon'],['#4A2A7A','Deep Purple']];
// the fifteen named colours of today's site, after five dark inks that read on a white tile
const PAL=[...INKS,['#FFFFFF','Pure White'],['#D4AF37','Luxury Gold'],['#FEF08A','Warm Champagne'],['#E2E8F0','Platinum Silver'],['#94A3B8','Soft Slate'],['#A5B4FC','Indigo Glow'],['#6366F1','Electric Indigo'],['#34D399','Cyber Emerald'],['#10B981','Mint Green'],['#38BDF8','Sky Cyan'],['#C084FC','Royal Violet'],['#A855F7','Purple Neon'],['#FB7185','Sunset Rose'],['#FB923C','Neon Amber'],['#0F172A','Obsidian Dark']];
const DOTS=[['square','Square'],['dots','Rounded dots'],['soft','Smooth'],['leaf','Classy']],EYES=[['square','Square ring'],['rounded','Rounded frame'],['circle','Circle ring']];
const THEMES=[['Classic',{c:'#14160F',bg:'#FFFFFF',s:'square',e:'square'}],['Navy',{c:'#1F3A8A',bg:'#FFFFFF',s:'dots',e:'circle'}],['Forest',{c:'#0F5132',bg:'#FFFFFF',s:'soft',e:'rounded'}],['Maroon',{c:'#7A1E2C',bg:'#FFFFFF',s:'leaf',e:'rounded'}],['Obsidian',{c:'#0F172A',ei:'#6366F1',bg:'#E2E8F0',s:'soft',e:'rounded'}],
  ['Indigo',{c:'#6366F1',ei:'#818CF8',bg:'none',s:'soft',e:'rounded'}],['Gold',{c:'#D4AF37',ei:'#FEF08A',bg:'none',s:'soft',e:'rounded'}],['Violet',{c:'#A855F7',eo:'#C084FC',ei:'#FFFFFF',bg:'none',s:'leaf',e:'rounded'}],['Emerald',{c:'#34D399',eo:'#10B981',ei:'#6EE7B7',bg:'none',s:'dots',e:'circle'}],['White',{c:'#FFFFFF',bg:'none',s:'square',e:'square'}],['Lime',{c:'#C3E86D',ei:'#FFFFFF',bg:'#14160F',s:'dots',e:'circle'}]];
const hexOk=h=>/^#[0-9a-f]{6}$/i.test(h||''),rgb=h=>{const n=parseInt(h.slice(1,7),16);return[n>>16,n>>8&255,n&255]},lin=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};
const lumRGB=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b),lum=h=>lumRGB(...rgb(h)),ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
// A typed colour code: six or three hex digits, with or without the hash.
const hexOf=v=>{v=String(v||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3}$/i.test(v))v=[...v].map(c=>c+c).join('');return /^[0-9a-f]{6}$/i.test(v)?'#'+v.toUpperCase():''};
const eyeOf=q=>q.e||(q.s==='square'?'square':q.s==='dots'?'circle':'rounded');

// ---------- the palette: pick the part, then a swatch, any colour, or a colour code ----------
const PE={};   // id -> {part, parts():[[key,label,value]], set(key,hex), dis, lock(key):bool}
function palette(id){const p=PE[id],parts=p.parts(),cur=parts.find(q=>q[0]===p.part)||parts[0],val=hexOk(cur[2])?cur[2].toUpperCase():'',off=p.dis||(p.lock&&p.lock(cur[0]))?' disabled':'',d=p.dis?' disabled':'';
  return `<div class="pe" data-pe="${id}"><div class="peparts" role="radiogroup" aria-label="${p.label||'Which part to colour'}">${parts.map(([k,l,v])=>`<button type="button" role="radio" aria-checked="${k===cur[0]}" data-pep="${k}"${d}><i class="dot${hexOk(v)?'':' none'}" style="background:${hexOk(v)?v:'transparent'}"></i>${l}</button>`).join('')}</div>${p.extra?p.extra(cur[0]):''}
  <div class="pesw" role="group" aria-label="Colours for the ${esc(cur[1].toLowerCase())}">${PAL.map(([v,l])=>`<button type="button" class="sw1" data-pes="${v}" aria-label="${l}" title="${l}" aria-pressed="${val===v}" style="--c:${v}"${off}></button>`).join('')}</div>
  <div class="pehex"><label class="swc"><i class="dot" style="background:${val||'#FFFFFF'}"></i>Any colour<input type="color" class="sr" value="${(val||'#14160F').toLowerCase()}" data-pec aria-label="Any colour for the ${esc(cur[1].toLowerCase())}"${off}></label><label class="sr" for="peh-${id}">Colour code for the ${esc(cur[1].toLowerCase())}</label><input class="t sm" id="peh-${id}" data-peh value="${val}" placeholder="#14160F" maxlength="7" autocapitalize="characters" autocomplete="off" spellcheck="false"${off}><span class="cap peerr" role="alert"></span></div></div>`}
// draw one palette again where it stands, and keep the keyboard where it was
function keepFocus(root,fn){const a=document.activeElement,inn=a&&root&&root.contains(a),sel=inn&&(a.id?'#'+CSS.escape(a.id):['pep','pes','qd','qr','x'].map(k=>a.dataset[k]!=null?`[data-${k}="${a.dataset[k]}"]`:'').join('')||(a.dataset.pec!=null?'[data-pec]':''));
  const next=fn();if(sel&&next){const q=next.querySelector(sel);if(q&&!q.disabled)q.focus({preventScroll:true})}return next}
function peRefresh(id){const n=document.querySelector(`.pe[data-pe="${id}"]`);if(!n)return;keepFocus(n,()=>{n.outerHTML=palette(id);return document.querySelector(`.pe[data-pe="${id}"]`)})}
function peSet(id,hex){const p=PE[id];if(!p||p.dis)return;const parts=p.parts(),k=(parts.find(q=>q[0]===p.part)||parts[0])[0];if(p.lock&&p.lock(k))return;p.set(k,hex)}

// ---------- how well a phone will read the code ----------
const SCR={};
function check(d,data){const Q=Cards.qset(d,data),B=Cards.qbox(d,data);let lo,hi;   // the darkest and the lightest thing under the code
  if(Q.bg!=='none')lo=hi=lum(Q.bg);
  else{const o=Cards.back(d,{...data,qrOff:true},'uv',256,SCR,false),k=256/W,n=Math.max(12,Math.round(B.s*k)),x0=clamp(Math.round(B.x*k),0,o.c.width-n),y0=clamp(Math.round(B.y*k),0,o.c.height-n),im=o.c.getContext('2d',{willReadFrequently:true}).getImageData(x0,y0,n,n).data,g=6,cell=Math.floor(n/g);lo=1;hi=0;
    for(let gy=0;gy<g;gy++)for(let gx=0;gx<g;gx++){let r=0,gr=0,b=0,c=0;for(let y=gy*cell;y<(gy+1)*cell;y+=2)for(let x=gx*cell;x<(gx+1)*cell;x+=2){const i=(y*n+x)*4;r+=im[i];gr+=im[i+1];b+=im[i+2];c++}const l=lumRGB(r/c,gr/c,b/c);lo=Math.min(lo,l);hi=Math.max(hi,l)}}
  return grade(Q,lo,hi)}
function grade(Q,lo,hi){const worst=Math.min(...[Q.c,Q.eo,Q.ei].map(h=>{const l=lum(h);return Math.min(ratio(l,lo),ratio(l,hi))})),light=lum(Q.c)>(lo+hi)/2,busy=Q.bg==='none'&&ratio(hi,lo)>1.7;
  const level=worst<2.2?'bad':worst<3.6||light||busy?'warn':'ok';
  return{level,worst,light,busy,text:level==='bad'?'Too faint to scan. Press Auto-fix contrast, or pick colours that stand out from what is under the code.':level==='ok'?'Scan check: strong contrast. This reads well.':worst<3.6?'Scan check: the contrast is low, so the code may scan slowly.':busy?'Scan check: the artwork under the code is busy. A filled background reads better.':'Scan check: a light code on a dark card. Most phones read it, some older ones do not. Test one card before a print run.'}}
const plainQ=q=>{const c=hexOk(q.c)?q.c:'#14160F';return{l:q.l||'ht',s:q.s||'square',e:q.e||'',c,eo:hexOk(q.eo)?q.eo:c,ei:hexOk(q.ei)?q.ei:c,bg:q.bg==='none'?'none':hexOk(q.bg)?q.bg:'#FFFFFF'}};
// A colour dark enough for a white tile, in the same hue.
const darker=h=>{let [r,g,b]=rgb(hexOk(h)?h:'#14160F');for(let i=0;i<40&&ratio(lumRGB(r,g,b),1)<5;i++){r=Math.round(r*.88+20*.12);g=Math.round(g*.88+22*.12);b=Math.round(b*.88+15*.12)}return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()};

// ---------- the designer ----------
const CTX={},part={};   // key -> {canvas,get(),set(patch,quiet),clear(keys),design(),data(),dis,plain,after()}
const eff=key=>{const c=CTX[key];return c.plain?plainQ(c.get()):Cards.qset(c.design(),c.data())};
const dm=c=>c.plain?{W,H}:Cards.dim(c.design(),c.data()),lim=(s,D={W,H})=>({x0:(20+s/2)/D.W,x1:1-(20+s/2)/D.W,y0:(20+s/2)/D.H,y1:1-(20+s/2)/D.H});
function html(key){const c=CTX[key],Q=eff(key),dis=c.dis?' disabled':'',B=c.plain?null:Cards.qbox(c.design(),c.data()),{W,H}=dm(c),L=B&&lim(B.s,{W,H}),pct=(v,a,b)=>Math.round(clamp((v-a)/(b-a||1),0,1)*100);
  PE['q-'+key]={part:part['q-'+key]||'c',dis:c.dis,label:'Which part of the code to colour',parts:()=>{const q=eff(key);return[['c','Pattern',q.c],['eo','Corner frame',q.eo],['ei','Corner dot',q.ei],['bg','Background',q.bg]]},lock:k=>k==='bg'&&eff(key).bg==='none',
    extra:k=>k==='bg'?`<div class="mailopt slim qbg"><button type="button" class="swt" role="switch" aria-checked="${eff(key).bg==='none'}" aria-label="No background behind the code" data-qd="bgnone"${dis}><i></i></button><span><b>No background</b><small>The code sits straight on the card.</small></span></div>`:'',
    set:(k,hex)=>{part['q-'+key]=k;change(key,{[k]:hex})}};
  const th=THEMES.findIndex(([,t])=>t.c===Q.c&&(t.eo||t.c)===Q.eo&&(t.ei||t.c)===Q.ei&&(t.bg===Q.bg||(t.bg==='none'&&(Q.bg==='#0F172A'||Q.bg==='#FFFFFF')))&&t.s===Q.s&&t.e===eyeOf(Q));
  return `<div class="qrd${c.one?' one':''}" id="qrd-${key}" data-qk="${key}"><div class="qrleft">
  <div class="qrstage${c.plain?' plain':W<H?' upr':''}" data-qk="${key}"><canvas id="${c.canvas}" width="${c.plain?480:640}" height="${c.logo?528:c.plain?480:404}" role="img" aria-label="${c.plain?'The QR code with these settings':'Back of the card with the QR code'}"></canvas>${c.plain?'':`<div class="qrbox" tabindex="${c.dis?-1:0}" role="group" aria-label="The QR code on the card. Drag it to move it and pull its corner to resize it. The arrow keys move it, plus and minus resize it."${c.dis?' data-dis="1"':''}><i class="qrhd" aria-hidden="true"></i></div>`}</div>
  ${c.plain?'':`<p class="cap qrhint">${c.dis?'This card is with the printer, so its code stays as printed.':'Drag the code to move it. Pull its corner to resize it.'}</p>`}
  <div class="qrbar"><span class="st" id="qv-${key}" role="status"></span><button type="button" class="chip sm" data-qd="fix"${dis}>${ic('check')}Auto-fix contrast</button></div></div><div class="qrright">
  <h3 class="sh">Ready-made themes</h3><div class="qthemes" role="group" aria-label="Ready-made QR themes">${THEMES.map(([n,t],i)=>`<button type="button" data-qd="th:${i}" aria-pressed="${i===th}"${dis}><i class="dot two" style="--a:${t.c};--b:${t.bg==='none'?'transparent':t.bg}"></i>${n}</button>`).join('')}</div>
  <h3 class="sh">Colours</h3>${palette('q-'+key)}
  <h3 class="sh">Pattern dots</h3><div class="stpick four" role="radiogroup" aria-label="Shape of the pattern dots">${DOTS.map(([v,l])=>`<button type="button" role="radio" aria-checked="${Q.s===v}" data-qd="s:${v}"${dis}>${l}</button>`).join('')}</div>
  <h3 class="sh">Corner shape</h3><div class="stpick three" role="radiogroup" aria-label="Shape of the three corners">${EYES.map(([v,l])=>`<button type="button" role="radio" aria-checked="${eyeOf(Q)===v}" data-qd="e:${v}"${dis}>${l}</button>`).join('')}</div>
  ${c.logo?`<h3 class="sh">Logo in the middle</h3><div class="stpick three" role="radiogroup" aria-label="Logo in the middle of the code">${[['ht','Happytap'],['own','My logo'],['no','No logo']].map(([v,l])=>`<button type="button" role="radio" aria-checked="${Q.l===v}" data-qd="l:${v}">${l}</button>`).join('')}</div><input type="file" class="sr" id="qrLogoF" accept="image/*" tabindex="-1" aria-label="Your logo">${Q.l==='own'?`<div class="acts" style="justify-content:flex-start;margin-top:8px"><button type="button" class="chip sm" data-qd="lpick">${ic('upload')}Choose another picture</button></div>`:''}<p class="cap" style="margin-top:6px">A simple logo with a clear background reads best. The code gets extra safety dots so it still scans.</p>`:''}
  ${c.plain?'':`<h3 class="sh">Place and size</h3>${c.dis?'':'<p class="cap qhint2">Drag the code on the card to move it, and pull its corner to resize it. The sliders do the same.</p>'}<div class="qsl">${[['x','Across',pct((B.x+B.s/2)/W,L.x0,L.x1),'Left','Centre','Right'],['y','Up and down',pct((B.y+B.s/2)/H,L.y0,L.y1),'Top','Middle','Bottom'],['z','Size',pct(B.s/SH,.33,.8),'Small','','Large']].map(([k,l,v,a,m,z])=>`<label class="qs1"><span class="lab">${l}</span><input type="range" min="0" max="100" step="1" value="${v}" data-qr="${k}"${dis}><span class="qends" aria-hidden="true"><i>${a}</i><i>${m}</i><i>${z}</i></span></label>`).join('')}</div>
  <div class="acts" style="justify-content:flex-start;margin-top:10px"><button type="button" class="chip sm" data-qd="reset"${dis||(B.moved?'':' disabled')}>${ic('redo')}Reset place and size</button></div>`}</div></div>`}
const midOf=(c,Q)=>c.logo&&Q.l!=='no'?{mid:Q.l==='own'&&c.logo.get()||'ht'}:{};
let raf=0;
function draw(key){const c=CTX[key],cv=c&&$(c.canvas);if(!cv)return;let v;
  if(c.plain){const Q=plainQ(c.get()),x=cv.getContext('2d'),S=cv.width,TH=cv.height;x.clearRect(0,0,S,TH);if(Q.bg==='none'){x.fillStyle='#fff';x.fillRect(0,0,S,TH);x.fillStyle='#E3E7D6';for(let i=0;i<12;i++)for(let j=i%2;j<14;j+=2)x.fillRect(i*S/12,j*S/12,S/12,S/12)}else{x.fillStyle=Q.bg;x.fillRect(0,0,S,TH)}if(c.logo)Cards.caption(x,S,Q.c);
    Cards.drawQR(x,(c.text&&c.text())||'https://happytap.in',S*.09,S*.09,S*.82,Q.s,Q.c,{eye:Q.e,eo:Q.eo,ei:Q.ei,...midOf(c,Q)});const l=Q.bg==='none'?1:lum(Q.bg);v=grade(Q,l,l)}
  else{const d=c.design(),data=c.data();Cards.back(d,data,'uv',640,{c:cv},false);place(key);v=check(d,data)}
  const n=$('qv-'+key);if(n){n.className='st '+(v.level==='ok'?'ok':'fix')+(v.level==='bad'?' bad':'');n.innerHTML=ic(v.level==='ok'?'check':'alert')+`<span>${v.text}</span>`}}
function place(key){const c=CTX[key],bx=document.querySelector(`.qrstage[data-qk="${key}"] .qrbox`);if(!bx||!c)return;const {W,H}=dm(c),B=Cards.qbox(c.design(),c.data());bx.style.left=B.x/W*100+'%';bx.style.top=B.y/H*100+'%';bx.style.width=B.s/W*100+'%';bx.style.height=B.s/H*100+'%'}
function refresh(key){const n=$('qrd-'+key);if(!n||!CTX[key])return;keepFocus(n,()=>{n.outerHTML=html(key);return $('qrd-'+key)});draw(key)}
// A ready-made theme as it lands on this card. A theme with no background is made for a dark card: on a light card it gets a dark tile,
// so pressing a theme never gives a code that is too faint to scan.
function themed(i,d,data){const t=THEMES[i][1],q={c:t.c,eo:t.eo||t.c,ei:t.ei||t.c,bg:t.bg,s:t.s,e:t.e};if(q.bg!=='none')return q;
  const bad=d?check(d,{...data,qrOwn:false,qrInk:'',q:{...(data.q||{}),...q}}).level==='bad':grade(q,1,1).level==='bad';if(bad)q.bg=['#0F172A','#FFFFFF'].map(bg=>[bg,grade({...q,bg},lum(bg),lum(bg)).worst]).sort((x,y)=>y[1]-x[1])[0][0];return q}   // the tile, dark or white, that every colour of the theme stands out from
// Auto-fix contrast: a white tile behind the code, and each colour made dark enough to scan
const fixed=Q=>({bg:'#FFFFFF',c:darker(Q.c),eo:darker(Q.eo),ei:darker(Q.ei)});
// a change from a button, a swatch or a theme: kept at once, and the designer is drawn again
function change(key,patch){const c=CTX[key];if(!c||c.dis)return;c.set(patch,false);refresh(key);c.after&&c.after()}
// a move or a resize in progress: only the picture follows, nothing is kept until the hand lets go
function live(key,patch){const c=CTX[key];if(!c||c.dis||c.plain)return;const {W,H}=dm(c),B=Cards.qbox(c.design(),c.data()),s=patch.z!=null?clamp(patch.z*SH,.33*SH,.8*SH):B.s,L=lim(s,{W,H});
  c.set({x:clamp(patch.x!=null?patch.x:(B.x+B.s/2)/W,L.x0,L.x1),y:clamp(patch.y!=null?patch.y:(B.y+B.s/2)/H,L.y0,L.y1),z:s/SH},true);
  cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const cv=$(c.canvas);if(cv){Cards.back(c.design(),c.data(),'uv',640,{c:cv},false);place(key)}})}
const commit=key=>{const c=CTX[key];if(!c)return;c.set({},false);refresh(key);c.after&&c.after()};
const keyOf=n=>{const r=n&&n.closest&&n.closest('[data-qk]');return r&&CTX[r.dataset.qk]?r.dataset.qk:''};

// ---------- presses, typing, dragging ----------
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  const pe=t.closest('.pe');if(pe&&PE[pe.dataset.pe]){const id=pe.dataset.pe,p=PE[id];if(t.dataset.pep){p.part=part[id]=t.dataset.pep;peRefresh(id);return}if(t.dataset.pes){peSet(id,t.dataset.pes);return}}
  const a=t.dataset.qd,key=a&&keyOf(t);if(!a||!key)return;const Q=eff(key),c=CTX[key];
  if(a==='fix')change(key,fixed(Q));
  else if(a==='bgnone'){part['q-'+key]='bg';change(key,{bg:Q.bg==='none'?'#FFFFFF':'none'})}
  else if(a==='reset'){if(c.dis)return;c.clear(['x','y','z']);refresh(key);c.after&&c.after()}
  else if(a.startsWith('th:'))change(key,c.plain?themed(+a.slice(3)):themed(+a.slice(3),c.design(),c.data()));
  else if(a==='lpick'||a==='l:own'&&!c.logo.get()){const f=$('qrLogoF');f.onchange=async()=>{if(f.files[0]&&await c.logo.pick(f.files[0]))change(key,{l:'own'})};f.click()}
  else if(a.startsWith('l:'))change(key,{l:a.slice(2)});
  else if(a.startsWith('s:'))change(key,{s:a.slice(2)});else if(a.startsWith('e:'))change(key,{e:a.slice(2)})});
document.addEventListener('change',e=>{const t=e.target,pe=t.closest&&t.closest('.pe');
  if(pe&&PE[pe.dataset.pe]){if(t.dataset.pec!=null){peSet(pe.dataset.pe,t.value.toUpperCase());return}
    if(t.dataset.peh!=null){const h=hexOf(t.value),er=pe.querySelector('.peerr');if(!t.value.trim())return;if(!h){if(er)er.textContent='A colour code has six letters or numbers, such as #1F3A8A.';return}peSet(pe.dataset.pe,h);return}}
  if(t.dataset&&t.dataset.qr&&keyOf(t))commit(keyOf(t))});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset&&t.dataset.qr,key=k&&keyOf(t);if(!key)return;const c=CTX[key],B=Cards.qbox(c.design(),c.data()),v=+t.value/100,L=lim(B.s,dm(c));
  live(key,k==='x'?{x:L.x0+(L.x1-L.x0)*v}:k==='y'?{y:L.y0+(L.y1-L.y0)*v}:{z:.33+(.8-.33)*v})});
let drag=null;
document.addEventListener('pointerdown',e=>{const bx=e.target.closest&&e.target.closest('.qrbox');if(!bx||bx.dataset.dis||e.button>0)return;const st=bx.parentNode,key=st.dataset.qk,c=CTX[key];if(!c||c.dis)return;const {W,H}=dm(c);e.preventDefault();bx.focus({preventScroll:true});
  const r=st.getBoundingClientRect();drag={key,size:!!e.target.closest('.qrhd'),sx:e.clientX,sy:e.clientY,B:Cards.qbox(c.design(),c.data()),k:W/r.width,W,H,id:e.pointerId,bx,moved:false};try{bx.setPointerCapture(e.pointerId)}catch(er){}bx.classList.add('on')});
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const {W,H}=drag,dx=(e.clientX-drag.sx)*drag.k,dy=(e.clientY-drag.sy)*drag.k,B=drag.B;if(Math.abs(dx)+Math.abs(dy)<2&&!drag.moved)return;drag.moved=true;
  if(drag.size){const s=clamp(B.s+Math.max(dx,dy),.33*SH,.8*SH);live(drag.key,{z:s/SH,x:(B.x+s/2)/W,y:(B.y+s/2)/H})}else live(drag.key,{x:(B.x+B.s/2+dx)/W,y:(B.y+B.s/2+dy)/H})});
const drop=e=>{if(!drag||(e.pointerId!=null&&e.pointerId!==drag.id))return;const d=drag;drag=null;d.bx.classList.remove('on');if(d.moved){cancelAnimationFrame(raf);commit(d.key);document.querySelector(`.qrstage[data-qk="${d.key}"] .qrbox`)?.focus({preventScroll:true})}};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
document.addEventListener('keydown',e=>{const bx=e.target.classList&&e.target.classList.contains('qrbox')?e.target:null;if(!bx||bx.dataset.dis)return;const key=keyOf(bx),c=CTX[key];if(!c)return;const {W,H}=dm(c),B=Cards.qbox(c.design(),c.data()),st=e.shiftKey?.05:.01;let p=null;
  if(e.key==='ArrowLeft')p={x:(B.x+B.s/2)/W-st};else if(e.key==='ArrowRight')p={x:(B.x+B.s/2)/W+st};else if(e.key==='ArrowUp')p={y:(B.y+B.s/2)/H-st*W/H};else if(e.key==='ArrowDown')p={y:(B.y+B.s/2)/H+st*W/H};else if(e.key==='+'||e.key==='=')p={z:B.s/SH+.02};else if(e.key==='-'||e.key==='_')p={z:B.s/SH-.02};
  if(!p)return;e.preventDefault();live(key,p);clearTimeout(bx._t);bx._t=setTimeout(()=>{c.set({},false);const sl=$('qrd-'+key);if(sl){const B2=Cards.qbox(c.design(),c.data()),L=lim(B2.s,dm(c)),set=(k,v)=>{const i=sl.querySelector(`[data-qr="${k}"]`);if(i)i.value=Math.round(clamp(v,0,1)*100)};set('x',((B2.x+B2.s/2)/W-L.x0)/(L.x1-L.x0||1));set('y',((B2.y+B2.s/2)/H-L.y0)/(L.y1-L.y0||1));set('z',(B2.s/SH-.33)/.47);const rb=sl.querySelector('[data-qd="reset"]');if(rb)rb.disabled=false}draw(key);c.after&&c.after()},350)});

// a QR code on its own, in the settings of its designer, as a PNG. "No background" gives a see-through picture.
const png=(key,size=2048)=>{const c=CTX[key],Q=plainQ(c.get()),th=c.logo?Math.round(size*Cards.CAPH):size,cv=Cards.mk(size,th),x=cv.getContext('2d');if(Q.bg!=='none'){x.fillStyle=Q.bg;x.fillRect(0,0,size,th)}if(c.logo)Cards.caption(x,size,Q.c);
  Cards.drawQR(x,(c.text&&c.text())||'https://happytap.in',size*.07,size*.07,size*.86,Q.s,Q.c,{eye:Q.e,eo:Q.eo,ei:Q.ei,...midOf(c,Q)});return new Promise(r=>cv.toBlob(r,'image/png'))};
window.QRD={png,fixed,themed,plainLevel:q=>{const Q=plainQ(q||{}),l=Q.bg==='none'?1:lum(Q.bg);return grade(Q,l,l).level},use:(key,c)=>{CTX[key]=c},part:(id,d)=>part[id]||d,html,draw,refresh,check,level:(d,data)=>check(d,data).level,palette,peRefresh,PE,PAL,THEMES,DOTS,EYES,hexOk,hexOf,lum,ratio,eyeOf,
  // black or white, whichever reads on a colour
  readable:h=>lum(h)>.4?'#14160F':'#FFFFFF'};
}

// ---------- where the name sits on the front: drag it, tap one of nine places, or change its size ----------
// use(key,{canvas,get,set(np or null,quiet),design,data,after,dis}); np is {x,y,z,id}
{const {$,ic}=Desk.x,CT={},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),PL=[['Top left',0,0],['Top centre',.5,0],['Top right',1,0],['Middle left',0,.5],['Centre',.5,.5],['Middle right',1,.5],['Bottom left',0,1],['Bottom centre',.5,1],['Bottom right',1,1]];
const st=document.createElement('style');st.textContent='.npw{margin-top:18px}.npg{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center}.nps{position:relative;touch-action:pan-y;max-width:460px}.nps.upr{max-width:260px}.nps canvas{display:block;width:100%;height:auto;border-radius:12px;background:#E9EDDC}.npb{position:absolute;box-sizing:border-box;border-radius:8px;box-shadow:0 0 0 2px #fff,0 0 0 4px var(--ink);cursor:grab;touch-action:none}.npb.on{cursor:grabbing}.npb:focus-visible{outline:3px solid var(--blue);outline-offset:5px}.npc{position:absolute;background:#0072B2;opacity:0;pointer-events:none}.npc.v{left:50%;top:0;bottom:0;width:2px;margin-left:-1px}.npc.h{top:50%;left:0;right:0;height:2px;margin-top:-1px}.nps.sv .v,.nps.sh .h{opacity:1}.np9{display:grid;grid-template-columns:repeat(3,44px);gap:4px}.np9 button{height:44px;border:2px solid var(--line);border-radius:10px;background:#fff;display:grid;place-items:center;cursor:pointer}.np9 i{width:12px;height:12px;border-radius:50%;background:var(--ink)}.np9 button[aria-pressed=true]{background:var(--ink);border-color:var(--ink)}.np9 button[aria-pressed=true] i{background:var(--lime)}.npw .qs1{margin-top:10px;max-width:460px}@media(max-width:620px){.npg{grid-template-columns:minmax(0,1fr)}.np9{grid-template-columns:repeat(3,minmax(0,1fr));max-width:460px}}';document.head.append(st);
const dm=c=>Cards.dim(c.design(),c.data()),up=c=>{const {W,H}=dm(c);return W<H?1:0},now=c=>{const n=c.get();return n&&(!n.id||n.id===c.design().id)&&(n.v?1:0)===up(c)?n:null},box=c=>Cards.nbox(c.design(),{...c.data(),np:now(c)});
const near=c=>{const n=now(c);return n?PL.findIndex(p=>Math.abs(p[1]-n.x)<.004&&Math.abs(p[2]-n.y)<.004):-1};
function html(key){const c=CT[key],n=now(c),d=c.dis?' disabled':'',at=near(c);setTimeout(()=>draw(key),0);setTimeout(()=>draw(key),350);
  return `<div class="npw" data-nk="${key}"><h3 class="sh">Where the name sits</h3><p class="cap" style="margin-bottom:10px">Drag the name on the card, or tap a place. If the picture behind it is busy, a plain panel appears so the name can be read.</p>
  <div class="npg"><div class="nps${up(c)?' upr':''}"><canvas id="${c.canvas}" width="640" height="404" role="img" aria-label="Front of the card"></canvas><i class="npc v"></i><i class="npc h"></i><div class="npb" tabindex="${c.dis?-1:0}" role="group" aria-label="The name on the card. Drag it, or use the arrow keys. Plus and minus change its size."></div></div>
  <div class="np9" role="group" aria-label="Place of the name">${PL.map((p,i)=>`<button type="button" data-np="${i}" aria-label="${p[0]}" title="${p[0]}" aria-pressed="${i===at}"${d}><i></i></button>`).join('')}</div></div>
  <label class="qs1"><span class="lab">Size of the name</span><input type="range" min="80" max="170" step="5" value="${Math.round((n&&n.z||1)*100)}" data-npz${d}><span class="qends" aria-hidden="true"><i>Small</i><i></i><i>Large</i></span></label>
  <div class="acts" style="justify-content:flex-start;margin-top:8px"><button type="button" class="chip sm" data-np="reset"${n?'':' disabled'}>${ic('redo')}Back to the design's own place</button></div></div>`}
function sync(key){const w=document.querySelector(`.npw[data-nk="${key}"]`),c=CT[key];if(!w||!c)return;const at=near(c),n=now(c);w.querySelectorAll('.np9 button').forEach((b,i)=>b.setAttribute('aria-pressed',i===at));w.querySelector('[data-np="reset"]').disabled=!n;const r=w.querySelector('[data-npz]');if(document.activeElement!==r)r.value=Math.round((n&&n.z||1)*100)}
function draw(key){const c=CT[key],cv=c&&$(c.canvas);if(!cv||!cv.offsetParent)return;const d=c.design(),np=now(c);if(!d)return;const {W,H}=dm(c);Cards.front(d,{...c.data(),np},'uv',640,{c:cv},false);const b=box(c),e=cv.parentNode.querySelector('.npb'),p=12;cv.parentNode.classList.toggle('upr',W<H);
  e.style.left=(b.x-p)/W*100+'%';e.style.top=(b.y-p)/H*100+'%';e.style.width=(b.w+2*p)/W*100+'%';e.style.height=(b.h+2*p)/H*100+'%';sync(key)}
// the first touch on a name that is still in the design's own place starts from where it stands now
const base=c=>{const n=now(c),b=box(c),{W,H}=dm(c);return{x:n?n.x:(b.x+b.w/2)/W,y:n?n.y:(b.y+b.h/2)/H,z:n&&n.z||1,id:c.design().id,v:up(c)}};
const put=(key,p,quiet)=>{const c=CT[key];if(!c||c.dis)return;c.set(p&&{x:+cl(p.x,0,1).toFixed(4),y:+cl(p.y,0,1).toFixed(4),z:+cl(p.z||1,.8,1.7).toFixed(2),id:c.design().id,...(up(c)?{v:1}:{})},quiet);draw(key);if(!quiet&&c.after)c.after()};
const keyOf=e=>e.target.closest?.('.npw')?.dataset.nk;
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-np]'),k=b&&keyOf(e);if(!k||!CT[k])return;if(b.dataset.np==='reset')return put(k,null);const p=PL[+b.dataset.np];put(k,{...base(CT[k]),x:p[1],y:p[2]})});
document.addEventListener('input',e=>{if(e.target.dataset?.npz==null)return;const k=keyOf(e);if(k&&CT[k])put(k,{...base(CT[k]),z:e.target.value/100},true)});
document.addEventListener('change',e=>{if(e.target.dataset?.npz==null)return;const k=keyOf(e);if(k&&CT[k])put(k,{...base(CT[k]),z:e.target.value/100})});
let g=null;
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('.npb'),k=b&&keyOf(e),c=k&&CT[k];if(!c||c.dis||e.button>0)return;e.preventDefault();b.focus({preventScroll:true});const q=box(c),r=b.parentNode.getBoundingClientRect(),{W,H}=dm(c);g={k,b,W,H,id:e.pointerId,sx:e.clientX,sy:e.clientY,s:W/r.width,cx:q.x+q.w/2,cy:q.y+q.h/2,z:base(c).z,p:null};try{b.setPointerCapture(e.pointerId)}catch(er){}b.classList.add('on')});
document.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const {W,H}=g,dx=(e.clientX-g.sx)*g.s,dy=(e.clientY-g.sy)*g.s;if(!g.p&&Math.abs(dx)+Math.abs(dy)<4)return;let x=(g.cx+dx)/W,y=(g.cy+dy)/H;const v=Math.abs(x-.5)<.018,h=Math.abs(y-.5)<.028;if(v)x=.5;if(h)y=.5;
  g.p={x,y,z:g.z};g.b.parentNode.classList.toggle('sv',v);g.b.parentNode.classList.toggle('sh',h);cancelAnimationFrame(g.f);g.f=requestAnimationFrame(()=>g&&g.p&&put(g.k,g.p,true))});
const drop=e=>{if(!g||e.pointerId!==g.id)return;const q=g;g=null;cancelAnimationFrame(q.f);q.b.classList.remove('on');q.b.parentNode.classList.remove('sv','sh');if(q.p)put(q.k,q.p)};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
let kt;document.addEventListener('keydown',e=>{if(!e.target.classList?.contains('npb'))return;const k=keyOf(e),c=CT[k];if(!c||c.dis)return;const {W,H}=dm(c),q=box(c),p={...base(c),x:(q.x+q.w/2)/W,y:(q.y+q.h/2)/H},s=e.shiftKey?.05:.01;
  if(e.key==='ArrowLeft')p.x-=s;else if(e.key==='ArrowRight')p.x+=s;else if(e.key==='ArrowUp')p.y-=s*1.6;else if(e.key==='ArrowDown')p.y+=s*1.6;else if(e.key==='+'||e.key==='=')p.z+=.05;else if(e.key==='-')p.z-=.05;else return;e.preventDefault();put(k,p,true);clearTimeout(kt);kt=setTimeout(()=>put(k,now(c)),300)});
window.NP={use:(k,c)=>{CT[k]=c},html,draw}}
