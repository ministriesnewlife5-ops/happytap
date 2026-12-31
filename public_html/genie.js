// Jinni, the HappyTap helper: three genies rendered from their 3D models. The customer taps him to meet the next one, and the site remembers the choice.
// Each picture sheet (jinni-<id>.webp) holds 24 frames, 6 across and 4 down: 0 to 9 he waves, 10 to 23 he turns once round.
// Jinni.set(element, mood) shows him and changes what he is doing. Moods: idle, wave, point, think, cheer. Jinni.next(element) changes the genie.
{
const G=[{id:'signature',n:'Jinni',far:'2e770ad1-5581-462d-b130-72ee540aabea'},{id:'royal',n:'Royal Jinni',far:'f77fbf53-989f-439a-94f3-6a4c9dddbfa4'},{id:'little',n:'Little Jinni',far:'d471de58-8845-4237-99e9-f02c656d8c29'}],K='happytap-jinni',COL=6,ROW=4,WAVE=10,SPIN=14;
const still=matchMedia('(prefers-reduced-motion:reduce)');
let at=0;try{const i=G.findIndex(g=>g.id===localStorage.getItem(K));if(i>0)at=i}catch(e){}
// the sheet beside this file is used when it is there; until it is uploaded, the same sheet comes from HappyTap's Higgsfield storage
const FAR='https://d2ol7oe51mr4n9.cloudfront.net/user_3Nvkb3ZGg8h1y9sfQcHqOpDm8qJ/',ims={},from=i=>[`jinni-${G[i].id}.webp`,`${FAR}${G[i].far}.webp`],src=i=>G[i].src||from(i)[0];
const load=i=>ims[i]||(ims[i]=new Promise(r=>{const L=from(i),go=k=>{if(k>=L.length){delete ims[i];return r(false)}const m=new Image();m.onload=()=>{G[i].src=L[k];r(true)};m.onerror=()=>go(k+1);m.src=L[k]};go(0)}));
const CSS=`.jin{display:block;width:100%;height:100%;background-size:${COL*100}% ${ROW*100}%;background-repeat:no-repeat;transform-origin:50% 96%;pointer-events:none}
.jin.cheer{animation:jch .7s ease-in-out infinite}.still .jin{animation:none}@keyframes jch{50%{transform:translateY(-6%)}}
.jspk{position:absolute;inset:0;pointer-events:none}.jspk i{position:absolute;left:50%;top:50%;width:11px;height:11px;background:#FFC629;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:jsp .7s ease-out both}@keyframes jsp{0%{transform:translate(-50%,-50%) scale(.2)}40%{opacity:1}100%{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.1);opacity:0}}
.jname{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);background:#14160F;color:#fff;font:700 13px/1 Manrope,sans-serif;padding:7px 11px;border-radius:99px;white-space:nowrap;pointer-events:none;z-index:2}
#guide .gj{position:relative;padding:0;border:0;background:none;color:inherit}#guide button.gj{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#guide .gm .gj{position:absolute}
#guide .jsw{position:absolute;right:4px;bottom:4px;width:26px;height:26px;border-radius:50%;background:#33270A;color:#FFF7DC;display:grid;place-items:center;pointer-events:none}#guide .jsw svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}#guide:not(.corner) .jsw,#guide .gm .jsw{display:none}
@media(prefers-reduced-motion:reduce){.jin.cheer,.jspk i{animation:none}.jspk{display:none}}`;
const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
const put=(e,f)=>{const j=e._j;if(!j||j._f===f)return;j._f=f;j.style.backgroundPosition=`${f%COL/(COL-1)*100}% ${Math.floor(f/COL)/(ROW-1)*100}%`};
const build=e=>{if(e._j&&e._j.isConnected)return;e.querySelectorAll('.jin').forEach(x=>x.remove());const j=document.createElement('span');j.className='jin';j.setAttribute('aria-hidden','true');e.prepend(j);e._j=j;show(e)};
const show=e=>{const i=at;load(i).then(ok=>{if(i===at&&e._j&&ok)e._j.style.backgroundImage=`url(${src(i)})`})};
// One clock for whichever Jinni is on the page. A wave lasts one second, then he rests a moment; spinning goes once round and changes the genie half way.
let el=null,t0=0,spin=null,raf=0;
const frame=now=>{raf=0;if(!el||!el.isConnected)return;raf=requestAnimationFrame(frame);if(document.hidden)return;
  if(spin){const q=(now-spin.t)/620;if(q>=.5&&!spin.done){spin.done=1;at=spin.to;el._j.style.backgroundImage=`url(${src(at)})`}if(q>=1){spin=null;t0=now;put(el,0)}else put(el,WAVE+Math.floor(q*SPIN)%SPIN);return}
  if(still.matches||el.classList.contains('still')){put(el,0);return}
  const m=el._m,len=m==='cheer'?800:m==='wave'?1150:1700,rest=m==='cheer'?0:m==='wave'?900:2600,t=(now-t0)%(len*2+rest);put(el,t<len*2?Math.floor(t/len*WAVE)%WAVE:0)};
const run=()=>{if(!raf)raf=requestAnimationFrame(frame)};
const fx=(e,name)=>{e.querySelectorAll('.jspk,.jname').forEach(x=>x.remove());const s=document.createElement('span');s.className='jspk';s.setAttribute('aria-hidden','true');s.innerHTML=[...Array(8)].map((_,i)=>{const a=i*Math.PI/4+.3;return `<i style="--x:${Math.cos(a)*52|0}px;--y:${Math.sin(a)*58|0}px;animation-delay:${200+i%3*50}ms"></i>`}).join('');
  const b=document.createElement('span');b.className='jname';b.textContent=name;b.setAttribute('aria-hidden','true');e.append(s,b);setTimeout(()=>s.remove(),1100);setTimeout(()=>b.remove(),1700)};
window.Jinni={ok:true,list:G.map(g=>g.id),get id(){return G[at].id},get name(){return G[at].n},
  set(e,m){el=e;build(e);if(e._m!==m){e._m=m;t0=performance.now();e._j.classList.toggle('cheer',m==='cheer')}run()},
  next(e){if(spin)return Promise.resolve();const to=(at+1)%G.length;return load(to).then(ok=>{if(!ok||spin)return;try{localStorage.setItem(K,G[to].id)}catch(x){}
    if(e&&e.isConnected){el=e;build(e);if(still.matches){at=to;show(e)}else spin={t:performance.now(),to};fx(e,G[to].n);run()}else at=to;load((to+1)%G.length);return G[to].n})}};
addEventListener('load',()=>setTimeout(()=>load((at+1)%G.length),4000));
}
