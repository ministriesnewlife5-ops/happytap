// The 3D stage. One WebGL canvas sits over the page; every 3D object follows an ordinary HTML box
// (a "stage": #sHero, #sGal, #sTap, #sMake, #sDone), so the page layout decides where things go
// on any screen size and the 3D never needs its own breakpoints.
{
let T=window.THREE;const still=matchMedia('(prefers-reduced-motion:reduce)').matches,D=Cards.DESIGNS,TAU=Math.PI*2;
const S=window.Scene={onMini(){},onHand(){},ok:false,view:'home',stage:'sMake',mode:'card',flip:0,pos:0,goal:0,cur:0,mark:0,full:false,paused:false,data:null,onPick(){},onSettle(){}};
const $=i=>document.getElementById(i),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,damp=(a,b,l,dt)=>mix(a,b,1-Math.exp(-l*dt));
const backOut=q=>1+2.70158*(q-1)**3+1.70158*(q-1)**2;
const bounce=q=>{const n=7.5625,d=2.75;return q<1/d?n*q*q:q<2/d?n*(q-=1.5/d)*q+.75:q<2.5/d?n*(q-=2.25/d)*q+.9375:n*(q-=2.625/d)*q+.984375};
// Sizes in scene units: a card is 3.17 x 2 (the real 85.6 x 54 mm shape). The camera sees 10 units of height.
const CW=3.17,CH=2,CT=.045,CR=.125,PW=2.02,PH=4.2,PT=.2,DIST=5/Math.tan(14*Math.PI/180);
// Lighting, tuned so a matte card facing you shows its true printed colour.
const LOOK={base:.07,amb:1.0,key:.4,bump:2};
// The shine. On a spot UV or matte card only the raised gloss may catch the light: the red channel of the finish map says where that is. uAll 1: the whole card shines (Gloss).
const shine=(m,mask,all=0)=>{m.uAll={value:all};m.onBeforeCompile=q=>{q.uniforms.uAll=m.uAll;q.fragmentShader='uniform float uAll;\n'+q.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
  float uvm=max(uAll,${mask?'smoothstep(.25,.75,texelRoughness.r)':'0.'});material.specularColor*=uvm;material.specularF90*=uvm;`)};m.customProgramCacheKey=()=>'shine'+(mask?1:0);return m};
// The track of the small cards around the hero card: a rounded frame, 680 x 470, measured from its middle, as x and y in turn. The steps are spaced so that neighbours
// never touch, on the straights or in the corners. h: cards lying down (84 wide), v: upright cards (54 wide). It has room for SEATS cards.
const SEATS=18,TRACK={h:[-198,-209,-177,-209,-157,-209,-136,-209,-115,-209,-95,-209,-74,-209,-53,-209,-33,-209,-12,-209,9,-209,29,-209,50,-209,71,-209,91,-209,112,-209,133,-209,153,-209,174,-209,195,-209,216,-207,237,-201,256,-190,271,-177,283,-162,291,-146,296,-130,298,-115,298,-99,298,-84,298,-69,298,-54,298,-39,298,-24,298,-9,298,6,298,21,298,37,298,51,298,67,298,82,298,97,298,112,296,128,292,143,284,159,273,174,258,188,240,199,219,206,198,209,177,209,157,209,136,209,115,209,95,209,74,209,53,209,33,209,12,209,-9,209,-29,209,-50,209,-71,209,-91,209,-112,209,-133,209,-153,209,-174,209,-195,209,-216,207,-237,201,-256,190,-271,177,-283,162,-291,146,-296,130,-298,115,-298,99,-298,84,-298,69,-298,54,-298,39,-298,24,-298,9,-298,-6,-298,-21,-298,-37,-298,-51,-298,-67,-298,-82,-298,-97,-298,-112,-296,-128,-292,-143,-284,-159,-273,-174,-258,-188,-240,-199,-219,-206],v:[-213,-192,-197,-192,-181,-192,-164,-192,-148,-192,-132,-192,-116,-192,-100,-192,-83,-192,-67,-192,-51,-192,-35,-192,-18,-192,-2,-192,14,-192,30,-192,46,-192,63,-192,79,-192,95,-192,112,-192,128,-192,144,-192,160,-192,176,-192,193,-192,209,-192,225,-191,242,-188,258,-181,275,-171,291,-155,303,-135,311,-113,313,-91,313,-69,313,-47,313,-25,313,-3,313,19,313,41,313,63,313,85,312,107,306,129,294,150,279,167,262,179,246,187,230,191,213,192,197,192,181,192,164,192,148,192,132,192,116,192,100,192,83,192,67,192,51,192,35,192,18,192,2,192,-14,192,-30,192,-46,192,-63,192,-79,192,-95,192,-112,192,-128,192,-144,192,-160,192,-176,192,-193,192,-209,192,-225,191,-242,188,-258,181,-275,171,-291,155,-303,135,-311,113,-313,91,-313,69,-313,47,-313,25,-313,3,-313,-19,-313,-41,-313,-63,-313,-85,-312,-107,-306,-129,-294,-150,-279,-167,-262,-179,-246,-187,-230,-191]};
const onTrack=(k,q)=>{const t=TRACK[k],n=t.length/2,u=((q%1)+1)%1*n,i=Math.floor(u)%n,j=(i+1)%n,f=u-Math.floor(u);return[mix(t[i*2],t[j*2],f),mix(t[i*2+1],t[j*2+1],f)]};
let R,scene,cam,key,main,phone,screen,hphone,hprof,hshade,minis=[],box,lid,tray,rings=[],conf,shadow,lockTex,profTex,ready=false,bufF,bufB;
// The first screen: a phone stands at the left of the frame and the big card has the open space on its right. hc: seconds in the round. The card rests, glides to the
// top edge of the phone and presses it (TAP), the profile opens, the card glides back, turns to its back and to its front. hopen: how far the profile has opened.
let hc=0,hopen=0;const TAP=3.8,ease5=t=>t*t*t*(t*(t*6-15)+10),reach=c=>ease5(cl((c-1.9)/1.85))*(1-ease5(cl((c-4.35)/1.7)));
let slT=-1,slD=1,slFrom=0,slOff=0,slP=null; // one person's card slides out, the next one slides in
let revealed=false,px=0,py=0,sx=0,sy=0,spin=0,vel=0,flipA=0,drag=null,wob=0,swapT=-1,pend=null,tapT=-1,doneT=-1,phoneOn=0,enterK=1,liftA=0,aS=0,time=0,shown=0,last=0,wasSettled=true,pop=0,blank=false,spPx=220;
const dirty=new Set();
// seat: the designs now on the track, by place. ringT: how far the track has turned. over: the mouse is on the cards, so they wait. fc: the time since the hero card last turned by itself.
let seat=[],lastCur=-1,ringT=0,ringV=1,over=false,fc=0,selfTurn=false,trk=0;
const shown_=i=>i>=0&&i<minis.length&&D[i]&&!D[i].hide&&!D[i].gone;
function seats(){const n=minis.length,free=()=>{for(let k=1;k<n;k++){const i=(S.cur+k)%n;if(shown_(i)&&i!==S.cur&&!seat.includes(i))return i}return -1};
  const at=seat.indexOf(S.cur);if(at>=0)seat[at]=lastCur!==S.cur&&shown_(lastCur)&&!seat.includes(lastCur)?lastCur:free();
  seat=seat.map(i=>i>=0&&shown_(i)?i:free()).filter(i=>i>=0);while(seat.length<SEATS){const i=free();if(i<0)break;seat.push(i)}lastCur=S.cur}let INK,room,roomA,roomHex='#C3E86D';
// the tap plays by itself each time the phone section arrives; tapArm is set again once the visitor has scrolled away
let tapArm=true,tapWait=0,tapGap=9;
// fly: a small card picked from the ring is carried to the centre and dropped there, while the card it replaces goes back to its place
let fly=null,landT=1;
// hold: a small card in someone's hand. k runs from 0 (in the ring) to 1 (under the pointer); over says that it is above the middle card.
// demo: until a visitor has done it once, a hand picks up a small card and drops it in the middle, to show that it can be done.
let hold=null,overK=0,hovI=-1,demo=null,idleT=0,demos=0;const used=()=>{try{return !!localStorage.getItem('ht-drag')}catch(e){return false}};let known=used();
const learnt=()=>{known=true;stopDemo();try{localStorage.setItem('ht-drag','1')}catch(e){}},stopDemo=()=>{if(demo){demo=null;if(hold&&hold.auto)hold.on=false;S.onHand(null)}};
// left in the middle of the showing: the visitor's own card comes back
const undo=()=>{const d=demo;stopDemo();if(d&&d.drop){landNow();if(S.cur===d.i)S.onMini(d.o)}};
const onMid=(x,y)=>[S.mid,S.midP].some(c=>!!c&&Math.abs(x-c.x)<c.w&&Math.abs(y-c.y)<c.h);

function rounded(w,h,r){const s=new T.Shape(),a=-w/2,b=-h/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.absarc(a+w-r,b+r,r,-Math.PI/2,0);s.lineTo(a+w,b+h-r);s.absarc(a+w-r,b+h-r,r,0,Math.PI/2);s.lineTo(a+r,b+h);s.absarc(a+r,b+h-r,r,Math.PI/2,Math.PI);s.lineTo(a,b+r);s.absarc(a+r,b+r,r,Math.PI,Math.PI*1.5);return s}
function face(w,h,r){const g=new T.ShapeGeometry(rounded(w,h,r),10),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g}
function slab(w,h,r,t,b=.008){const g=new T.ExtrudeGeometry(rounded(w-b*2,h-b*2,r),{depth:t-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:10});g.translate(0,0,-t/2+b);return g}
const ct=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

// A small photo studio to reflect: a dim room, one big soft light overhead and two tall strip lights.
// The strips are what glide across gloss and foil when the card turns.
function env(){const e=new T.Scene(),m=k=>new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide});
  e.add(new T.Mesh(new T.SphereGeometry(40,32,16),m(LOOK.base)));
  const panel=(dx,dy,dz,w,h,k)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),m(k));p.position.copy(new T.Vector3(dx,dy,dz).normalize().multiplyScalar(14));p.lookAt(0,0,0);e.add(p)};
  panel(0,.12,1,9,6,.75);        // soft light behind the viewer: keeps foil bright when the card faces you
  panel(0,.95,1,16,6,1.1);      // big soft light overhead
  panel(-.18,.05,1,.5,12,10);   // narrow strips close to the centre: the idle sway is enough to sweep them across
  panel(.27,.1,1,.35,11,8);
  panel(-.72,.05,1,1,12,6);panel(.9,.1,1,.8,11,5); // wider strips for when the card is dragged round
  panel(-1,.2,-.5,3,12,3);panel(1,-.1,-.6,3,12,2.2); // rim lights from behind
  const g=new T.PMREMGenerator(R),t=g.fromScene(e,0).texture;g.dispose();return t}

S.init=canvas=>{T=T||window.THREE;if(!T)return false;try{R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){return false}
  V1=new T.Vector3();V2=new T.Vector3();E1=new T.Euler();Q1=new T.Quaternion();Q2=new T.Quaternion();
  INK=new T.Color('#14160F');room=new T.Color(roomHex);roomA=new T.Color(roomHex);
  R.setClearColor(0,0);R.outputColorSpace=T.SRGBColorSpace;scene=new T.Scene();scene.environment=env();scene.fog=new T.Fog('#C3E86D',DIST+.3,DIST+16);
  cam=new T.PerspectiveCamera(28,1,2,90);cam.position.z=DIST;
  key=new T.DirectionalLight('#fff',LOOK.key);key.position.set(2,3,9);scene.add(new T.AmbientLight('#fff',LOOK.amb),key);
  // The main card: both faces carry the print and its finish map.
  bufF={c:Cards.mk(1024,646),m:Cards.mk(1024,646),h:Cards.mk(1024,646)};bufB={c:Cards.mk(1024,646),m:Cards.mk(1024,646),h:Cards.mk(1024,646)};
  const fg=face(CW-.02,CH-.02,CR),pm=b=>{const m=ct(b.m,false);return shine(new T.MeshPhysicalMaterial({map:ct(b.c),roughnessMap:m,metalnessMap:m,bumpMap:ct(b.h,false),roughness:1,metalness:1,specularIntensity:.6,bumpScale:LOOK.bump,clearcoat:.0001,clearcoatRoughness:.06,iridescence:.0001,iridescenceIOR:1.7,iridescenceThicknessRange:[240,620]}),true)};
  main=new T.Group();main.k=new T.Group();main.f=new T.Mesh(fg,pm(bufF));main.b=new T.Mesh(fg,pm(bufB));main.f.position.z=CT/2+.002;main.b.position.z=-CT/2-.002;main.b.rotation.y=Math.PI;
  main.e=new T.Mesh(slab(CW,CH,CR,CT),new T.MeshStandardMaterial({color:'#fff',roughness:.5}));main.k.add(main.f,main.b,main.e);main.add(main.k);main.visible=false;scene.add(main);
  // one small card for each design
  const halo=new T.MeshBasicMaterial({map:null,transparent:true,depthWrite:false,opacity:.34,fog:false}),hg=new T.PlaneGeometry(CW*1.34,CH*1.5);
  const mb=slab(CW,CH,CR,CT);D.forEach((d,i)=>{const g=new T.Group();g.k=new T.Group();g.buf={c:Cards.mk(512,323)};g.f=new T.Mesh(fg,shine(new T.MeshStandardMaterial({map:ct(g.buf.c),roughness:.5}),false));g.f.position.z=CT/2+.002;
    const bm=new T.MeshStandardMaterial({color:d.back[0],roughness:.55});g.b=new T.Mesh(fg,bm);g.b.position.z=-CT/2-.002;g.b.rotation.y=Math.PI;g.e=new T.Mesh(mb,bm);g.h=new T.Mesh(hg,halo);g.h.position.set(.05,-.14,-.08);g.k.add(g.f,g.b,g.e);g.add(g.k,g.h);g.pop=0;g.has=false;g.visible=false;minis.push(g);scene.add(g);dirty.add(i)});
  // Phone
  phone=new T.Group();lockTex=ct(drawLock());
  screen=new T.Mesh(face(PW-.13,PH-.13,.245),new T.MeshBasicMaterial({map:lockTex,fog:false}));screen.position.z=PT/2+.004;
  const pill=new T.Mesh(face(.5,.13,.065),new T.MeshBasicMaterial({color:'#050505',fog:false}));pill.position.set(0,PH/2-.2,PT/2+.008);
  phone.add(new T.Mesh(slab(PW,PH,.3,PT,.035),new T.MeshStandardMaterial({color:'#1A1B1E',metalness:.9,roughness:.32,fog:false})),screen,pill);phone.visible=false;scene.add(phone);
  // the phone of the first screen has its own glass: the lock screen, and the profile that fades in over it
  hphone=phone.clone();hphone.children[1].material=new T.MeshBasicMaterial({map:lockTex,fog:false});hprof=new T.Mesh(screen.geometry,new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,fog:false}));hprof.position.z=PT/2+.006;hprof.visible=false;hphone.add(hprof);hphone.visible=false;scene.add(hphone);
  for(let i=0;i<3;i++){const m=new T.Mesh(new T.RingGeometry(.972,1,96),new T.MeshBasicMaterial({color:'#C3E86D',transparent:true,opacity:0,depthWrite:false,fog:false}));m.visible=false;rings.push(m);scene.add(m)}
  // Gift box for the finished order
  box=new T.Group();const bm=new T.MeshStandardMaterial({color:'#1B1D16',roughness:.6,fog:false}),inn=new T.MeshStandardMaterial({color:'#C3E86D',roughness:.85,fog:false});
  tray=new T.Group();const bw=3.9,bh=2.75,bd=.7,wall=.09,B=(w,h,d,x,y,z,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);tray.add(q)};
  B(bw,bh,wall,0,0,-bd/2,bm);B(bw,wall,bd,0,bh/2,0,bm);B(bw,wall,bd,0,-bh/2,0,bm);B(wall,bh,bd,bw/2,0,0,bm);B(wall,bh,bd,-bw/2,0,0,bm);B(bw-.18,bh-.18,.1,0,0,-.12,inn);
  const lt=Cards.mk(1024,722),lx=lt.getContext('2d');lx.fillStyle='#1B1D16';lx.fillRect(0,0,1024,722);lx.fillStyle='#C3E86D';lx.translate(262,296);lx.scale(500/LOGO.w,500/LOGO.w);lx.fill(new Path2D(LOGO.d));
  lid=new T.Group();const lb=new T.Mesh(new T.BoxGeometry(bw+.14,bh+.14,.3),[bm,bm,bm,bm,new T.MeshStandardMaterial({map:ct(lt),roughness:.55,fog:false}),inn]);lb.position.set(0,-bh/2,0);lid.add(lb);box.add(tray,lid);box.visible=false;scene.add(box);
  conf=new T.InstancedMesh(new T.PlaneGeometry(.16,.1),new T.MeshBasicMaterial({side:T.DoubleSide,fog:false}),90);conf.p=[...Array(90)].map((_,i)=>{conf.setColorAt(i,new T.Color(['#C3E86D','#FFFFFF','#FF7A1A','#5B8CFF','#FFC629'][i%5]));return{a:Math.random()*TAU,v:2+Math.random()*4.5,up:4+Math.random()*5,s:Math.random()*8,z:Math.random()*3-1}});conf.visible=false;scene.add(conf);
  const sc=Cards.mk(256,256),q=sc.getContext('2d'),gr=q.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#000000A0');gr.addColorStop(.5,'#00000048');gr.addColorStop(1,'#00000000');q.fillStyle=gr;q.fillRect(0,0,256,256);
  const st=ct(sc);halo.map=st;shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,opacity:.5,fog:false}));shadow.renderOrder=-1;shadow.visible=false;scene.add(shadow);hshade=new T.Mesh(shadow.geometry,shadow.material.clone());hshade.renderOrder=-1;hshade.visible=false;scene.add(hshade);
  size();addEventListener('resize',size);new ResizeObserver(size).observe(canvas);bind();
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
  S.ok=true;requestAnimationFrame(loop);return true};

function size(){const c=R.domElement,w=c.clientWidth,h=c.clientHeight;if(!w||!h||(w===S.w&&h===S.h))return;R.setPixelRatio(Math.min(devicePixelRatio||1,PR));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();S.w=w;S.h=h;blank=false}

// Dragging: on a card stage it spins the card (a tap flips it); on the gallery it turns the ring.
// Which small card is under this point of the screen? -1: the main card or nothing.
let ray,v2;function pick(x,y){if(!ray){ray=new T.Raycaster();v2=new T.Vector2()}ray.setFromCamera(v2.set(x/S.w*2-1,1-y/S.h*2),cam);
  for(const h of ray.intersectObjects([main,...minis.filter(m=>m.visible)],true)){let o=h.object;if(minis.some(m=>m.h===o))continue;while(o.parent&&o.parent!==scene)o=o.parent;return o===main?-1:minis.indexOf(o)}return -1}
let hov=0;
function pickUp(i){if(fly||i===S.cur)return;const m=minis[i];if(still||!m.visible){S.onMini(i);return}
  fly={i,o:S.cur,t:0,from:{x:m.position.x,y:m.position.y,z:m.position.z,s:m.scale.x,rx:m.rotation.x,ry:m.rotation.y,rz:m.rotation.z}};S.flip=0;flipA=flipA%TAU;spin=0;S.onMini(i)}
function landNow(){if(!fly)return;if(pend){pend();pend=null}minis[fly.o].pop=1;fly=null;landT=0}
function bind(){addEventListener('pointermove',e=>{px=e.clientX/S.w*2-1;py=e.clientY/S.h*2-1;over=e.pointerType==='mouse'&&!!e.target.closest?.('#sHero');
    if(!drag&&e.pointerType==='mouse'&&S.view==='home'&&aS<.5&&performance.now()-hov>70){hov=performance.now();document.body.classList.toggle('overmini',!!e.target.closest?.('#sHero')&&(hovI=pick(e.clientX,e.clientY))>=0);if(!e.target.closest?.('#sHero'))hovI=-1}
    if(!drag)return;const dx=e.clientX-drag.x,now=performance.now(),step=Math.max(8,now-drag.t);drag.m+=Math.abs(dx)+Math.abs(e.clientY-drag.y)*(drag.mini>=0?1:.3);
    if(drag.mini>=0){drag.x=e.clientX;drag.y=e.clientY;if(!hold&&drag.m>=6&&!fly&&(drag.go||e.pointerType!=='touch'))hold={i:drag.mini,k:0,on:true};if(hold){hold.x=e.clientX;hold.y=e.clientY;hold.over=onMid(e.clientX,e.clientY)}return}
    if(drag.ring){S.pos-=dx/spPx;vel=mix(vel,-dx/spPx/step*1000,.4)}else{spin+=dx*.011;vel=mix(vel,dx*.011/step*1000,.4)}drag.x=e.clientX;drag.y=e.clientY;drag.t=now});
  const end=ev=>{if(!drag)return;const d=drag;drag=null;document.body.classList.remove('grab');
    if(d.mini>=0){const h=hold,no=ev.type==='pointercancel';if(h){h.on=false;if(h.over&&!no){learnt();hold=null;pickUp(h.i)}else h.over=false}else if(d.m<6&&!no){learnt();pickUp(d.mini)}return}if(ev.type==='pointercancel'&&d.m<6)return;
    if(d.ring){if(d.m<6){if(d.side)S.goal=Math.round(S.pos)+d.side;else{S.goal=Math.round(S.pos);S.flip++}}else S.goal=Math.round(S.pos+cl(vel*.22,-3,3));return}
    if(d.m<6){if(!fly)S.flip++;return}S.flip=Math.round((flipA+spin+cl(vel*.2,-4,4))/Math.PI)};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  document.querySelectorAll('[data-drag]').forEach(el=>el.addEventListener('pointerdown',e=>{if(e.target.closest('button,a,input'))return;const ring=el.dataset.drag==='ring',f=(e.clientX-S.w/2)/spPx;vel=0;idleT=0;stopDemo();const mini=S.view==='home'&&aS<.5&&!fly&&!hold&&el.id==='sHero'?pick(e.clientX,e.clientY):-1;drag={mini,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,t:performance.now(),m:0,ring,side:Math.abs(f)>.55?Math.sign(f):0};document.body.classList.add('grab')}));
  // A finger on a small card carries it when it moves towards the middle. Any other way, the page scrolls as usual.
  $('sHero').addEventListener('touchmove',e=>{if(!drag||!(drag.mini>=0))return;if(hold)return e.preventDefault();const q=e.touches[0],c=S.mid,dx=q.clientX-drag.sx,dy=q.clientY-drag.sy;if(!c||e.touches.length>1)return;
    if(dx*(c.x-drag.sx)+dy*(c.y-drag.sy)>0){e.preventDefault();drag.go=1}else drag.mini=-1},{passive:false})}

const TEX=innerWidth>=900&&devicePixelRatio>=1.5?1536:1024; // print size of the main card: larger on sharp desktop screens
// sweep: a quick turn of the card so the light runs across it
S.sweep=(k=1)=>{wob=Math.max(wob,k)};S.tap=()=>{tapT=0;tapArm=false;if(!still)screen.material.map=lockTex};S.unbox=()=>{doneT=0;revealed=false};
S.setRoom=hex=>{roomHex=hex;if(!room)return;room.set(hex);if(!ready)roomA.set(hex)};
S.probe=(x,y)=>pick(x,y);
S.go=i=>{const n=minis.length;let d=((i-S.pos)%n+n)%n;if(d>n/2)d-=n;S.goal=Math.round(S.pos+d)};
S.miniDirty=()=>{for(let i=0;i<minis.length;i++)dirty.add(i)};
// Redraw the main card. With swap, the card turns edge-on, changes, and swings back.
// A vertical card is the same card turned a quarter: its picture is drawn lying down and the card is rolled upright.
const UP=Math.PI/2;let vtA=0,vtOn=false;S.upright=()=>vtOn;
S.setCard=(d,data,fin,swap)=>{const V=Cards.isV(d,data),raw=V?{...data,vr:1}:data;Cards.front(d,raw,fin,TEX,bufF);Cards.back(d,raw,fin,TEX,bufB);S.data=data;vtOn=V;
  // emboss: the raised mask is averaged over nine slightly shifted copies, so its edges become smooth slopes
  for(const b of [bufF,bufB]){const x=b.h.getContext('2d');for(let k=0;k<9;k++){const t=k*Math.PI/4;x.globalAlpha=1/(k+1);x.drawImage(b.m,k?Math.cos(t)*2.4:0,k?Math.sin(t)*2.4:0,1024,646)}x.globalAlpha=1}
  
  const apply=()=>{for(const m of [main.f,main.b]){const M=m.material;M.map.needsUpdate=M.roughnessMap.needsUpdate=M.bumpMap.needsUpdate=true;M.clearcoat=fin==='gloss'?1:.0001;M.uAll.value=fin==='gloss'?1:0;M.bumpScale=fin==='uv'?LOOK.bump:LOOK.bump*.35;M.iridescence=d.id==='hologram'?1:.0001}main.e.material.color.set(d.back[0]);main.k.rotation.z=main.roll=V?UP:0};
  if(typeof swap==='string'&&!fly&&!still&&ready&&main.visible&&S.view==='make'&&S.mode!=='phone'){slP=apply;if(slT<0||slT>=SLO){slT=0;slFrom=slOff}slD=swap==='next'?1:-1;blank=false;return}
  slP=null;if(fly)pend=apply;else if(swap&&!still&&ready&&main.visible&&(swapT<0||pend)){pend=apply;if(swapT<0)swapT=0}else{pend=null;apply()}ready=true;blank=false};
const SLO=.24,SLI=.5;
// Where a point of the window lands on the glass of the phone: x and y from 0 to 1, or null when it is beside the phone.
S.onGlass=(x,y)=>{if(!ready||!phone.visible)return null;pick(x,y);const h=ray.intersectObject(screen,false)[0];return h&&h.uv?{x:h.uv.x,y:1-h.uv.y}:null};
S.setProfile=c=>{if(!profTex)profTex=ct(c);profTex.needsUpdate=true;if(S.view==='make')screen.material.map=profTex;S.marks=c.marks};
S.enter=v=>{undo();hold=null;landNow();S.view=v;enterK=0;spin=0;blank=false;if(v==='make'){S.flip=0;flipA=0;if(profTex)screen.material.map=profTex}if(v==='home'){S.goal=S.pos=S.cur;wasSettled=true}};

function rect(id){const e=$(id);if(!e)return null;const r=e.getBoundingClientRect();if(!r.width||!r.height)return null;const u=10/S.h;return{x:(r.left+r.width/2-S.w/2)*u,y:(S.h/2-r.top-r.height/2)*u,w:r.width*u,h:r.height*u}}
const fitS=(r,w,h)=>Math.min(r.w/w,r.h/h),set=(o,p)=>{o.position.set(p.x,p.y,p.z||0);o.rotation.set(p.rx||0,p.ry||0,p.rz||0);o.scale.setScalar(Math.max(1e-4,p.s))};
const mp=(a,b,t)=>{const o={};for(const k of ['x','y','z','s','rx','ry','rz'])o[k]=mix(a[k]||0,b[k]||0,t);return o};

// for the checks: how deep the card is inside the phone, in phone widths (0 when they do not touch)
S.overlap=()=>{if(!main.visible||!phone.visible)return 0;main.updateMatrixWorld(true);phone.updateMatrixWorld(true);const box=(o,w,h,d)=>{const e=o.matrixWorld.elements,c=[e[12],e[13],e[14]],ax=[0,4,8].map((k,i)=>{const v=[e[k],e[k+1],e[k+2]],l=Math.hypot(...v)||1;return{u:v.map(x=>x/l),r:l*[w,h,d][i]/2}});return{c,ax}},A=box(main,vtOn?CH:CW,vtOn?CW:CH,CT),B=box(phone,PW,PH,PT),d=[0,1,2].map(i=>B.c[i]-A.c[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],L=[...A.ax.map(q=>q.u),...B.ax.map(q=>q.u)];
  for(const p of A.ax)for(const q of B.ax){const c=[p.u[1]*q.u[2]-p.u[2]*q.u[1],p.u[2]*q.u[0]-p.u[0]*q.u[2],p.u[0]*q.u[1]-p.u[1]*q.u[0]],l=Math.hypot(...c);if(l>1e-4)L.push(c.map(x=>x/l))}
  let m=1e9;for(const u of L){const r=[...A.ax,...B.ax].reduce((t,q)=>t+q.r*Math.abs(dot(q.u,u)),0),g=r-Math.abs(dot(d,u));if(g<=0)return 0;m=Math.min(m,g)}return m/(phone.scale.x*PW)};
// Keeps the card in front of the phone. Where the two would share the same place on screen, the card is moved out along the phone's own
// front until its nearest corner clears the glass; just beside the phone the move fades in, so nothing jumps.
let V1,V2,E1,Q1,Q2; // made in init, because the 3D library can arrive after this file
const w2=()=>vtOn?CH:CW,h2=()=>vtOn?CW:CH;
function clear(P,ph){Q1.setFromEuler(E1.set(ph.rx,ph.ry,ph.rz)).invert();Q2.setFromEuler(E1.set(P.rx,P.ry,P.rz)).premultiply(Q1);
  let ex=0,ey=0,ez=0;for(const [x,y,z] of [[w2(),0,0],[0,h2(),0],[0,0,CT]]){V2.set(x,y,z).multiplyScalar(P.s/2).applyQuaternion(Q2);ex+=Math.abs(V2.x);ey+=Math.abs(V2.y);ez+=Math.abs(V2.z)}
  V1.set(P.x-ph.x,P.y-ph.y,P.z-ph.z).applyQuaternion(Q1);const need=ph.s*PT/2+ez+ph.s*.008,g=Math.max(Math.abs(V1.x)-ph.s*PW/2-ex,Math.abs(V1.y)-ph.s*PH/2-ey);
  if(V1.z<need)V1.z=mix(V1.z,need,sm(1-cl(g/(ph.s*.5))));tapGap=g<0?(V1.z-need)/ph.s:9;V1.applyQuaternion(Q1.invert());return{...P,x:ph.x+V1.x,y:ph.y+V1.y,z:ph.z+V1.z}}
S.tapState=()=>({gap:tapGap,touch:tapT>.9&&tapT<1.55&&tapGap<.03,screen:screen.material.map===lockTex?'lock':'profile'});
// If this device cannot keep up, draw at a lower resolution instead of stuttering. Judged on two seconds of drawing at a time, never raised again.
let PR=2,slow=0,cnt=0;
function pace(ms){if(ms>400)return;slow+=ms;if(++cnt<60)return;const avg=slow/cnt;slow=cnt=0;if(avg>26&&PR>1&&!blank){PR=PR>1.5?1.5:1;S.w=0;size()}}
S.quality=()=>PR;S.busy=()=>S.view==='home'&&dirty.size>0;
function loop(ms){requestAnimationFrame(loop);const raw=ms-last,dt=Math.min(.05,raw/1000||.016);last=ms;if(document.hidden||S.paused)return;S.frame(dt);if(shown>=1&&!dirty.size)pace(raw)}
function draw(){const any=main.visible||phone.visible||hphone.visible||box.visible||minis.some(m=>m.visible);if(!any){if(!blank){R.clear();blank=true}return}blank=false;R.render(scene,cam)}

S.frame=dt=>{if(!ready||!S.w)return;time+=dt;if(shown<1)shown=Math.min(1,shown+dt/(still?.01:2));
  // draw the small card faces a few milliseconds at a time so loading never blocks the page
  if(S.view==='home'&&dirty.size){const t0=performance.now();for(const i of dirty){const m=minis[i];const V=Cards.isV(D[i],S.data);Cards.front(D[i],V?{...S.data,vr:1}:S.data,'uv',512,m.buf,false);m.k.rotation.z=V?UP:0;m.up=V;m.h.scale.set(V?.66:1,V?1.5:1,1);m.f.material.map.needsUpdate=true;m.has=true;dirty.delete(i);if(performance.now()-t0>6)break}}
  sx=damp(sx,px,5,dt);sy=damp(sy,py,5,dt);if(!drag)spin=damp(spin,0,4,dt);flipA=damp(flipA,S.flip*Math.PI,still?99:8,dt);wob=Math.max(0,wob-dt/1.1);pop=Math.max(0,pop-dt*3);
  let swapA=0;if(swapT>=0){swapT+=dt;if(swapT<.14)swapA=(swapT/.14)**2*Math.PI/2;else{if(pend&&!fly){pend();pend=null}const q=cl((swapT-.14)/.5);swapA=-Math.PI/2*(1-backOut(q));if(q>=1)swapT=-1}}
  const idle=still?0:1,sway=Math.sin(time*.8)*.11*idle+Math.sin(wob*Math.PI*2)*wob*.5,nod=Math.cos(time*.63)*.05*idle,yaw=flipA+spin+swapA;
  key.position.set(sx*6+Math.sin(time*.5)*2*idle,3-sy*4,9);
  trk=damp(trk,S.data&&S.data.dir==='v'?1:0,still?99:9,dt);
  // the room the card takes: wide and low, or narrow and tall
  vtA=damp(vtA,vtOn?1:0,still?99:9,dt);const w1=mix(CW,CH,vtA),h1=mix(CH,CW,vtA);if(S.view!=='done')main.k.rotation.z=main.roll||0;
  const look={rx:sy*.2+nod,ry:yaw+sx*.3+sway};
  main.visible=phone.visible=hphone.visible=hshade.visible=box.visible=conf.visible=shadow.visible=false;for(const m of minis)m.visible=false;for(const r of rings)r.visible=false;
  let mainP=null,sh=null;const narrow=S.w<600,col=S.w<900; // phone width, and the single-column layout

  if(S.view==='home'){const h=rect('sHero'),g=rect('sGal'),t=rect('sTap');if(!h||!g||!t)return draw();
    if(t.y-t.h/2>7)return draw(); // scrolled past everything 3D
    const gT=$('gallery').offsetTop,tT=$('tap').offsetTop,sc=scrollY,n=minis.length;
    // a: hero to gallery, b: gallery to the phone. While the name is being typed the card stays in the hero.
    aS=damp(aS,document.activeElement===$('heroName')&&sc<gT*.6?0:sm(cl((sc-gT*.1)/(gT*.8))),still?99:14,dt);const a=aS,b=sm(cl((sc-gT-(tT-gT)*.15)/((tT-gT)*.75)));
    if(!drag){S.pos=damp(S.pos,S.goal,still?99:7,dt);if(Math.abs(S.pos-S.goal)<.003)S.pos=S.goal}
    const near=((Math.round(S.pos)%n)+n)%n;if(near!==S.cur){S.cur=near;S.onPick(near)}
    const settled=!drag&&Math.abs(S.pos-S.goal)<.04;if(settled&&!wasSettled){S.onSettle(S.cur);pop=1}wasSettled=settled;
    roomA.lerp(room,1-Math.exp(-5*dt));scene.fog.color.copy(roomA).lerp(INK,b);
    const U=fitS(h,610,470),UW=cl(h.w/(690*U),.88,1.3),PHH=mix(402,316,trk)*U,hps=PHH/PH,HPW=hps*PW/U/2,side=mix((680*UW-84)*.535-23.5,(680*UW-54)*.52-15,trk),room_=2*(side-HPW),hs=mix(Math.min(442,room_-9)/CW,Math.min(194,room_-23)/CH,vtA)*U,gs=Math.min(fitS(g,w1*(narrow?1.26:1.1),h1*mix(1.34,1.16,vtA)),narrow?9:S.w/S.h*(col?4.6:2.9)/CW),ps=fitS(t,PW*(col?1.7:2.1),PH*1.08);
    // the phone of the first screen, and the card's move to it and back: one unbroken curve each way, straightening on the way
    const he=still?0:reach(hc),harc=Math.sin(Math.PI*he),hback=hc>4.35?-1:1,press=still?0:Math.sin(Math.PI*cl((hc-3.6)/.7)),since=still?-1:hc-TAP,kick=since>0&&since<1.2?Math.exp(-since*5)*Math.sin(Math.min(1,since*9)*Math.PI*.5):0;
    const hin=1-(1-sm(shown))**2,hph={x:h.x-(side-HPW)*U,y:h.y-(10+kick*8)*U-(1-hin)*hps*.6,z:0,s:hps*mix(.8,1,hin),rx:.02+sy*.05-kick*.09,ry:.13+sx*.12+sway*.3,rz:0};
    const hR={x:h.x+(HPW+10-0)*U,y:h.y-2*U},hH={x:hph.x,y:h.y+mix(158,86,vtA)*U},hV={x:(hR.x+hH.x)/2,y:hH.y+7*U},hq=k=>(1-he)**2*hR[k]+2*he*(1-he)*hV[k]+he*he*hH[k],hz=hps*(.26*sm(cl(he*2.5))+.3*harc-.1*press);
    const hp0={x:hq('x')*(DIST-hz)/DIST,y:(hq('y')-press*5*U)*(DIST-hz)/DIST,z:hz,s:mix(hs,mix(223/CW,99/CH,vtA)*U,he)*(1+harc*.05)*(1-press*.03)*(DIST-hz)/DIST,rx:look.rx*(1-.7*he)-.02+harc*.1,ry:yaw+(sx*.3+sway)*(1-.85*he),rz:mix(.07,-.03,he)+harc*.05*hback},hp=he>.01?clear(hp0,hph):hp0,gp={x:g.x,y:g.y+gs*.05,z:0,s:gs*(1+sm(pop)*.05),rx:look.rx*.5,ry:yaw+sx*.22+sway*.5,rz:0};
    const ph={x:t.x+ps*(col?.38:.5),y:t.y-ps*.02,z:0,s:ps,rx:.03+sy*.06,ry:-.28+sx*.16+sway*.35,rz:.03};
    // the tap: the card swings up to the top edge of the phone, touches it, the phone wakes up, and the card goes back beside it
    if(b<.3&&!tapArm&&tapT<0||b<.05){tapArm=true;tapWait=0;if(tapT>=0)tapT=-1;if(profTex)screen.material.map=still?profTex:lockTex}
    if(tapArm&&b>.985&&t.y>-t.h*.45&&t.y<t.h*.45){tapWait+=dt;if(tapWait>.25)still?(tapArm=false):S.tap()}
    let go=0,push=0,glow=-1;if(tapT>=0){tapT+=dt;const q=tapT;go=q<1.55?sm(cl(q/.8)):1-sm(cl((q-1.7)/.95));push=q<1.5?sm(cl((q-.78)/.2)):1-sm(cl((q-1.5)/.25));
      if(q>.97&&profTex&&screen.material.map===lockTex){screen.material.map=profTex;try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}}if(q>.97&&q<2.6){glow=q-.97;const k=Math.exp(-glow*5)*Math.sin(Math.min(1,glow*9)*Math.PI*.5);ph.rx-=.07*k;ph.y-=ps*.03*k}if(q>2.7)tapT=-1}
    // places are given in the phone's own space, so the card keeps to the phone however the phone is turned
    const k=col?.4:.47,restL={x:col?-1.72:-1.86,y:-1.02,z:.45,rx:-.08+sy*.1,ry:.32+sx*.2+sway+yaw,rz:.14},upL={x:-.12,y:1.66,z:.8,rx:-.3,ry:.1+yaw,rz:-.1},hitL={x:-.08,y:1.5,z:.1,rx:0,ry:yaw,rz:-.07};
    const inPhone=l=>{V1.set(l.x*ps,l.y*ps,l.z*ps).applyEuler(E1.set(ph.rx,ph.ry,ph.rz));return{x:ph.x+V1.x,y:ph.y+V1.y,z:ph.z+V1.z,s:ps*k,rx:ph.rx+l.rx,ry:ph.ry+l.ry,rz:ph.rz+l.rz}};
    const L=mp(restL,mp(upL,hitL,push),go);L.z+=Math.sin(Math.PI*go)*.35;L.x-=Math.sin(Math.PI*go)*.3;
    const rest=inPhone(L),pose=()=>{const P=mp(mp(hp,gp,a),rest,b);return b>0?clear(P,ph):a>0&&a<.9?clear(P,hph):P};
    mainP=pose();
    phone.visible=t.y+t.h/2>-6;set(phone,ph);
    hphone.visible=h.y-h.h/2<6;if(hphone.visible){set(hphone,hph);hopen=damp(hopen,still||since>=0&&hc<10.1?1:0,since>=0?11:8,dt);if(profTex&&hprof.material.map!==profTex){hprof.material.map=profTex;hprof.material.needsUpdate=true}hprof.visible=!!profTex&&hopen>.01;hprof.material.opacity=hopen;
      hshade.visible=true;hshade.position.set(hph.x*1.08,(hph.y-PHH*.5)*1.08,-1.5);hshade.scale.set(PHH*.92,PHH*.2,1);hshade.material.opacity=.55*sm(shown)}
    if(glow<0&&since>=0&&since<1.6&&a<.6)rings.forEach((r,i)=>{const q=cl((since-i*.18)/1.1);r.visible=q>0&&q<1;V1.set(0,1.6*hps,.3*hps).applyEuler(E1.set(hph.rx,hph.ry,0));r.position.set(hph.x+V1.x,hph.y+V1.y,V1.z);r.rotation.set(hph.rx,hph.ry,0);r.scale.setScalar(hps*(.2+q*1.7));r.material.color.set(roomA.r*.3+roomA.g*.6+roomA.b*.1>.12?'#14160F':'#C3E86D');r.material.opacity=(1-q)*.8});
    if(glow>=0)rings.forEach((r,i)=>{r.material.color.set('#C3E86D');const q=cl((glow-i*.18)/1.1);r.visible=q>0&&q<1;const R=inPhone({x:-.05,y:1.62,z:.3,rx:0,ry:0,rz:0});r.position.set(R.x,R.y,R.z);r.rotation.set(ph.rx,ph.ry,ph.rz);r.scale.setScalar(ps*(.2+q*2.2));r.material.opacity=(1-q)*.9});
    const intro_=shown,intro=1-(1-sm(shown))**2,inGal=settled||a<.5;main.visible=inGal||b>.02;if(shown<1){mainP.s*=mix(.55,1,intro);mainP.ry+=(1-intro)*-2.4;mainP.y-=(1-intro)*hs*.5}
    const gap=w1*mix(narrow?.98:1.02,1.12,vtA);spPx=Math.max(60,gs*gap*S.h/10);const DA=narrow?.36:.3,Rr=gs*gap/Math.sin(DA);
    // around the phone and the card: a frame of small cards that keeps going round, also under the mouse. It waits only while someone holds a card.
    // The frame stands a little behind the phone and the card, so the small cards pass behind their edges, and it leans back, so those at the top are smaller.
    seats();const busy=fly||demo||hold||drag;ringV=damp(ringV,hold||drag?0:1,6,dt);if(intro_>=1)ringT=(ringT+dt*ringV*idle/58)%1;
    // the round of the card. While a name is typed or the visitor has scrolled on, a move that has begun is finished, and no new one starts.
    if(!still&&shown>=1&&!busy){const free=a<.02&&document.activeElement!==$('heroName');if(free||hc>=1.9&&hc<6.2)hc+=dt;
      if(free){if(hc>6.7&&hc<8.7&&!selfTurn){selfTurn=true;if(!(S.flip%2))S.flip++}if(hc>8.7&&selfTurn){selfTurn=false;if(S.flip%2)S.flip++}if(hc>11)hc=0}else if(hc>=6.2&&a>.7)hc=0}
    if(selfTurn&&(a>.02||document.activeElement===$('heroName'))){selfTurn=false;if(S.flip%2)S.flip++}
    const ringP=i=>{const k=seat.indexOf(i);if(k<0)return{x:h.x,y:h.y,z:-hs*.4,s:1e-4,rx:0,ry:0,rz:0};
      const q=k/Math.max(seat.length,1)+ringT,A=onTrack('h',q),B=onTrack('v',q),up=minis[i].up,e=sm(cl(shown*2.2-.9-k*.022));
      let X=mix(A[0],B[0],trk),Y=mix(A[1],B[1],trk);const f=.5-Y/470,z=-hs*.75,pf=(DIST-z)/DIST;X*=UW*(.955-.03*f);Y*=.92;
      return{x:h.x*pf+X*U*e*pf,y:h.y*pf-Y*U*e*pf,z:z*e,s:Math.max(1e-4,mix(up?59/CW:93/CW,up?60/CH:60/CW,trk)*U*e*pf*(1.03-.13*f)),rx:.05*Math.sin(i*1.7),ry:.12*Math.sin(i*2.3+1),rz:(i%2?1:-1)*(.061+.052*Math.abs(Math.sin(i*1.3)))}};
    // a picked card is lifted, carried in an arc towards you and dropped on the centre; the card it replaces slips back into the ring
    if(landT<1){landT=Math.min(1,landT+dt/.42);mainP.s*=1+.075*Math.sin(Math.PI*landT)*(1-landT)}
    // the middle card, on the screen, for whoever carries a small card to it; it gives way a little when one is above it
    const px1=S.h/10,sX=x=>S.w/2+x*px1,sY=y=>S.h/2-y*px1;S.mid=a<.5?{x:sX(mainP.x),y:sY(mainP.y),w:mainP.s*w1*.5*px1,h:mainP.s*h1*.5*px1}:null;S.midP=a<.5?{x:sX(hph.x),y:sY(hph.y),w:hps*PW*.5*px1,h:PHH*.5*px1}:null;
    if(a>=.5&&(hold||demo)){hold=null;undo()}
    overK=damp(overK,hold&&hold.over?1:0,still?99:12,dt);if(!fly){mainP.s*=1-.07*overK;mainP.z-=.5*overK}
    if(!known&&!still&&!demo&&!hold&&!fly&&!drag&&shown>=1&&a<.02&&he<.001&&hc>6&&demos<3&&!document.hidden&&document.activeElement===document.body&&!document.querySelector('dialog[open]')){idleT+=dt;if(idleT>(demos?8:2.4)){idleT=0;demos++;
      let bi=-1,bd=1e9;minis.forEach((m,i)=>{if(!m.has||m.pop<1||i===S.cur||!seat.includes(i))return;const P=ringP(i),q=Math.abs(P.x-(hR.x+hs*1.9))+Math.abs(P.y-(h.y+hs*.35))*1.3;if(q<bd){bd=q;bi=i}});if(bi>=0)demo={i:bi,o:S.cur,t:0}}}
    if(demo){demo.t+=dt;const q=demo.t,P=ringP(demo.i),X=sX(P.x),Y=sY(P.y),u=sm(cl((q-1)/1.15)),hx=mix(X,S.mid.x,u),hy=mix(Y,S.mid.y,u);
      if(q>.85&&q<2.35){if(!hold&&!demo.drop)hold={i:demo.i,k:0,on:true,auto:true};if(hold){hold.x=hx;hold.y=hy;hold.over=u>.75}}
      if(q>=2.35&&!demo.drop){demo.drop=1;hold=null;minis[demo.i].visible=true;pickUp(demo.i)}
      if(q<3)S.onHand(hx+(1-sm(cl(q/.7)))*70,hy+(1-sm(cl(q/.7)))*60,q>.8&&q<2.35,q<2.35?sm(cl(q/.4)):1-sm(cl((q-2.4)/.5)));else S.onHand(null);
      if(q>5.4&&!fly){const D0=demo;demo=null;S.onHand(null);if(S.cur===D0.i){minis[D0.o].visible=true;pickUp(D0.o)}}}
    if(fly){fly.t+=dt/.9;const q=cl(fly.t),lift=sm(cl(q/.16)),u=sm(sm(cl((q-.1)/.86))),F=fly.from,arc=Math.sin(Math.PI*u),m=minis[fly.i],side=Math.sign(mainP.x-F.x)||1;
      const P=mp(F,mainP,u);P.s=mix(F.s*(1+.3*lift),mainP.s*(1+.05*arc),u);P.z+=arc*hs*1.25+lift*(1-u)*hs*.4;P.y+=arc*hs*.22;P.rz+=arc*.16*side;P.rx+=arc*-.18;m.visible=true;set(m,a<.5?mp(P,clear(P,hph),lift):P);
      const e=sm(cl(q/.72)),O=mp(mainP,ringP(fly.o),e);O.z-=Math.sin(Math.PI*e)*hs*.9;mainP=O;
      if(q>=1){landNow();mainP=pose()}}
    minis.forEach((m,i)=>{if(!m.has||(fly?i===fly.i||i===fly.o:i===S.cur&&main.visible&&b<.02))return;m.pop=Math.min(1,m.pop+dt*1.5);
      const H=ringP(i);H.s*=m.hv=damp(m.hv||1,hovI===i&&!drag&&!hold?1.22:1,12,dt);
      if(hold&&hold.i===i){hold.k=damp(hold.k,hold.on?1:0,still?99:hold.on?16:9,dt);const z=hs*1.5,f=(DIST-z)/DIST,C={x:(hold.x-S.w/2)/px1*f,y:(S.h/2-hold.y)/px1*f,z,s:hs*(narrow?.36:.32),rx:look.rx*.5,ry:(look.ry-yaw)*.5,rz:.08};Object.assign(H,mp(H,C,hold.k));if(!hold.on&&hold.k<.02)hold=null}
      // in the gallery: a carousel, the chosen card in front
      let o=((i-S.pos)%n+n)%n;if(o>n/2)o-=n;const ang=o*DA,vis=cl((1.62-Math.abs(ang))*4);
      const G={x:g.x+Math.sin(ang)*Rr,y:gp.y+Math.sin(time*.8+i)*.03*gs*idle,z:(Math.cos(ang)-1)*Rr,s:gs*(1-.16*Math.min(1,Math.abs(o)))*vis,rx:0,ry:ang,rz:0};
      const P=mp(H,G,sm(cl(a*1.3-(i%7)*.045)));P.s*=sm(m.pop);m.visible=P.s>.004&&Math.abs(P.y)<7.5;if(m.visible)set(m,P)});
    sh={x:mainP.x,y:mainP.y-mainP.s*h1*.68,w:mainP.s*w1*1.04,h:mainP.s*.5,o:(1-b)*.44*sm(shown)}}

  else if(S.view==='make'){const r=rect(S.stage);if(!r)return draw();
    phoneOn=damp(phoneOn,S.mode==='phone'?1:0,still?99:6,dt);enterK=Math.min(1,enterK+dt*(still?99:1.8));const q=sm(phoneOn),e=sm(enterK),land=S.w>=900||S.full,s=fitS(r,w1*1.16,h1*mix(1.28,1.1,vtA));
    scene.fog.color.copy(room);
    mainP={x:r.x-q*(r.w*.5+s*2.4),y:r.y+s*.04,z:-q*2,s:s*mix(.82,1,e),rx:look.rx,ry:look.ry+(1-e)*1.2,rz:0};main.visible=q<.98;
    // out to one side with a gentle lean, then in from the other; the shadow travels with it
    if(slT>=0){slT+=dt;const far=r.w/2+s*w1*.62;if(slT<SLO){const k=(slT/SLO)**2;slOff=mix(slFrom,-slD,k)}else{if(slP){slP();slP=null}const k=cl((slT-SLO)/SLI);slOff=slD*(1-k)**3;if(k>=1){slT=-1;slOff=0}}mainP.x+=slOff*far;mainP.ry+=slOff*.5;mainP.rz-=slOff*.06}
    if(q>.02){// on a phone screen the stage is a window onto the 3D phone, which slides up to the part being edited
      const ps=land?fitS(r,PW*1.12,PH*1.05):Math.min(r.w*.6/PW,2.2*r.h/PH),span=ps*PH,win=r.h/span;
      liftA=damp(liftA,land?0:cl(S.mark-.42*win,0,Math.max(0,1.02-win)),still?99:6,dt);
      const y=land?r.y:r.y+r.h/2-ps*.06-span/2+liftA*span;
      phone.visible=true;set(phone,{x:r.x+(1-q)*(r.w*.5+ps*2),y,z:0,s:ps,rx:sy*.07,ry:(1-q)*-1.5+sx*.2+sway*.5,rz:0})}
    sh={x:mainP.x,y:r.y-s*h1*.58,w:s*w1*1.04,h:s*.32,o:.4*(1-q)*e}}

  else if(S.view==='done'){const r=rect('sDone');if(!r)return draw();const s=fitS(r,4.7,5.9);if(doneT>=0)doneT+=dt;const q=still?9:Math.max(0,doneT);
    // the box drops in, the lid opens, the card rises and turns to face you
    const op=sm(cl((q-.75)/.9)),up=sm(cl((q-1.3)/1.5)),drop=1-bounce(cl(q/.7));if(q>2.7&&!revealed){revealed=true;wob=1}
    box.visible=true;set(box,{x:r.x,y:r.y-s*1.3+drop*s*5,s:s*.86,rx:-.92,ry:0,rz:0});lid.position.set(0,2.75/2,.5+op*.1);lid.rotation.x=-op*1.95;
    mainP=mp({x:r.x,y:r.y-s*1.24+drop*s*5,z:0,s:s*.8,rx:-.92,ry:0,rz:0},{x:r.x,y:r.y+s*1.0,z:1.2,s:s*1.1,rx:look.rx,ry:look.ry+TAU,rz:-.04},up);main.visible=true;main.k.rotation.z=(main.roll||0)*up;if(vtOn){mainP.y+=up*s*.35;mainP.s*=1-.16*up}
    if(q>1.7&&q<6&&!still){conf.visible=true;const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),W=new T.Vector3(),t=q-1.7,f=s*.55;conf.p.forEach((c,i)=>{E.set(c.s+t*5,c.s*2+t*3,t*4);Q.setFromEuler(E);M.compose(V.set(r.x+Math.cos(c.a)*c.v*f*Math.min(t*1.4,2.2),r.y-s*.4+(c.up*t-3.4*t*t)*f,c.z+Math.sin(c.a)*2),Q,W.setScalar(f*1.4*cl(4.2-t)));conf.setMatrixAt(i,M)});conf.instanceMatrix.needsUpdate=true}}

  if(mainP)set(main,mainP);if(sh&&sh.o>.02&&main.visible){shadow.visible=true;shadow.position.set(sh.x,sh.y,-1.5);shadow.scale.set(sh.w*1.25,sh.h*2,1);shadow.material.opacity=sh.o}
  draw()};
}
