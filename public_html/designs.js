// The 25 HappyTap card designs.
// Every design is drawn by code, twice: once in colour, and once as a "finish map" that tells the
// 3D card which parts are raised spot-UV gloss and which parts are metal foil.
{
const W=1024,H=646,TAU=Math.PI*2;
const rnd=s=>()=>((s=Math.imul(s^s>>>15,2246822519)^Math.imul(s^s>>>13,3266489917))>>>0)/4294967296;
const GOLD='#E9BC5B',SILVER='#D5DAE2',COPPER='#E79A6B',INK='#14160F',LIME='#C3E86D';

// Older phones lack roundRect on canvas.
const CP=CanvasRenderingContext2D.prototype;
if(!CP.roundRect)CP.roundRect=function(x,y,w,h,r){const q=(typeof r==='number'?[r,r,r,r]:r.length===1?[r[0],r[0],r[0],r[0]]:r.length===2?[r[0],r[1],r[0],r[1]]:r).map(v=>Math.max(0,Math.min(v,w/2,h/2)));
  this.moveTo(x+q[0],y);this.lineTo(x+w-q[1],y);this.arcTo(x+w,y,x+w,y+q[1],q[1]);this.lineTo(x+w,y+h-q[2]);this.arcTo(x+w,y+h,x+w-q[2],y+h,q[2]);this.lineTo(x+q[3],y+h);this.arcTo(x,y+h,x,y+h-q[3],q[3]);this.lineTo(x,y+q[0]);this.arcTo(x,y,x+q[0],y,q[0]);this.closePath()};

// Painter: draws the same shape on the colour canvas and, when there is one, on the finish map.
// Finish map channels: red = raised, green = roughness, blue = metal.
class P{
  constructor(c,m,fin,initials){this.xs=m?[c,m]:[c];this.m=m;this.fin=fin;this.initials=initials;this.base=fin==='gloss'?46:178}
  fx(k){if(k==='foil')return 'rgb(255,58,170)';if(k==='uv'&&this.fin==='uv')return 'rgb(255,20,0)';return `rgb(0,${this.base},0)`}
  bg(col,k){for(const x of this.xs){x.fillStyle=x===this.m?this.fx(k):typeof col==='function'?col(x):col;x.fillRect(0,0,W,H)}}
  fill(col,k,path,rule){for(const x of this.xs){x.beginPath();path(x);x.fillStyle=x===this.m?this.fx(k):typeof col==='function'?col(x):col;x.fill(rule||'nonzero')}}
  line(col,w,k,path,cap='round'){for(const x of this.xs){x.save();x.beginPath();path(x);x.lineWidth=w;x.lineCap=cap;x.lineJoin='round';x.strokeStyle=x===this.m?this.fx(k):col;x.stroke();x.restore()}}
  // keep: places kept clear for the name and the logo, in the units of the horizontal artwork
  ok(X,Y,r){return !(this.keep||[]).some(([a,b,w,h])=>X+r>a-6&&X-r<a+w+6&&Y+r>b-6&&Y-r<b+h+6)}
  soft(col){for(const [a,b,w,h] of this.keep||[])this.both((x,m)=>{const c=m?this.fx(0):col,q=mk(1,1).getContext('2d');q.fillStyle=c;q.fillRect(0,0,1,1);const p=q.getImageData(0,0,1,1).data,e=v=>`rgba(${p[0]},${p[1]},${p[2]},${v})`;x.translate(a+w/2,b+h/2);x.scale(w/2*1.42,h/2*1.5);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,e(1));g.addColorStop(.66,e(.94));g.addColorStop(1,e(0));x.fillStyle=g;x.fillRect(-1,-1,2,2)})}
  both(fn){for(const x of this.xs){x.save();fn(x,x===this.m);x.restore()}}
}
const dot=(x,a,b,r)=>{x.moveTo(a+r,b);x.arc(a,b,r,0,TAU)};
const poly=(x,pts)=>{pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()};
const lin=(a,b,c,d,...s)=>x=>{const g=x.createLinearGradient(a,b,c,d);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g};
const petal=(x,cx,cy,a,len,wd)=>{const ca=Math.cos(a),sa=Math.sin(a),p=(u,v)=>[cx+u*ca-v*sa,cy+u*sa+v*ca];
  x.moveTo(...p(0,0));x.bezierCurveTo(...p(len*.3,-wd),...p(len*.75,-wd*.8),...p(len,0));x.bezierCurveTo(...p(len*.75,wd*.8),...p(len*.3,wd),...p(0,0));x.closePath()};
// A crack line between two points, made by splitting it again and again with a small sideways push.
const crack=(r,a,b,rough,levels)=>{let pts=[a,b];for(let l=0;l<levels;l++){const n=[pts[0]];for(let i=1;i<pts.length;i++){const p0=pts[i-1],p1=pts[i],dx=p1[0]-p0[0],dy=p1[1]-p0[1],len=Math.hypot(dx,dy)||1,k=(r()-.5)*rough*len;n.push([(p0[0]+p1[0])/2-dy/len*k,(p0[1]+p1[1])/2+dx/len*k],p1)}pts=n;rough*=.6}return pts};

// The Happytap mark on a card: 22 mm wide, the smallest size at which raised gloss keeps its letters apart.
const MARK=263/LOGO.w;
// The Red Circles logo file. tint() gives its shape in one colour, for the finish map.
const RC={img:new Image(),ok:false,t:{},tint(col){let c=this.t[col];if(!c){c=this.t[col]=document.createElement('canvas');c.width=this.img.width;c.height=this.img.height;const x=c.getContext('2d');x.drawImage(this.img,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height)}return c}};
RC.img.onload=()=>{RC.ok=true;cache.clear();window.HT?.redraw?.(true);window.Scene?.ok&&Scene.miniDirty()};RC.img.src='rc-logo.png';

// Cards made from a painting: the picture, and its gloss shape as a see-through picture. Each is drawn once its files have loaded.
const pic=(front,uv)=>{const q={img:new Image(),m:new Image(),t:{},ok:i=>i.complete&&i.naturalWidth>0,tint(col){let c=this.t[col];if(!c){c=this.t[col]=document.createElement('canvas');c.width=this.m.naturalWidth;c.height=this.m.naturalHeight;const x=c.getContext('2d');x.drawImage(this.m,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height)}return c}};
  q.img.onload=q.m.onload=RC.img.onload;q.ready=Promise.all([[q.img,front],[q.m,uv]].map(([i,s])=>{i.src=s;return i.decode?i.decode().catch(()=>0):0}));return q};
const PICS={starry:pic('starry.webp','starry-uv.webp')};
const painted=(p,q,bg)=>{p.bg(bg);p.both((x,isM)=>{if(isM){if(q.ok(q.m))x.drawImage(q.tint(p.fx('uv')),0,0,W,H)}else if(q.ok(q.img))x.drawImage(q.img,0,0,W,H)})};

let CONT=null;
const A={
starry(p){painted(p,PICS.starry,'#0D2E4E')},

// The Red Circles company card, as made on happytap.in: red field, white circles, a ring of smiles.
// The logo is the approved file (rc-logo.png); it is drawn once the file has loaded.
redcircles(p){const RED='#E60000';p.bg(RED);
  p.fill('#FFFFFF',0,x=>{dot(x,16,10,112);dot(x,262,-18,58);dot(x,902,98,106)});
  const spots=[];for(let i=0;i<9;i++)spots.push([150+i*80,178]);for(let i=0;i<10;i++)spots.push([118+i*87.5,520]);for(let i=1;i<4;i++)spots.push([118,178+i*85.5],[905,264+(i-1)*85.3]);
  spots.forEach(([cx,cy],i)=>{const s=31,r=-.18+((i*37)%7-3)*.03,ca=Math.cos(r),sa=Math.sin(r),pt=(u,v)=>[cx+(u*ca-v*sa)*s,cy+(u*sa+v*ca)*s];
    p.fill('#FF6A5C','uv',x=>{dot(x,...pt(-.36,-.42),s*.15);dot(x,...pt(.38,-.34),s*.15)});
    p.line('#FF6A5C',s*.15,'uv',x=>x.arc(...pt(.02,-.12),s*.62,r+.17*Math.PI,r+.86*Math.PI))});
  p.both((x,isM)=>{if(RC.ok){const w=152,h=w*RC.img.height/RC.img.width;x.drawImage(isM?RC.tint(p.fx('uv')):RC.img,902-w/2,104-h/2,w,h)}
    x.fillStyle=isM?p.fx('uv'):'#FFFFFF';x.save();x.translate(56,548);x.scale(MARK,MARK);x.fill(new Path2D(LOGO.d));x.restore()})},

// HappyTap's own card, with no name on it: matte black, the mark raised in lime gloss, quiet gloss rings like a tap spreading out.
// It fills the empty places of a print run and is sold from stock; its code is linked to its owner's page later.
htcard(p){p.bg('#111310');
  for(let i=0;i<7;i++)p.line('#1B1E17',9,'uv',x=>x.arc(512,323,170+i*74,0,TAU));
  p.fill('#111310',0,x=>x.roundRect(232,236,560,174,87));
  const s=2.6;p.both((x,isM)=>{x.fillStyle=isM?p.fx('uv'):LIME;x.translate(512-LOGO.w*s/2,323-LOGO.h*s/2);x.scale(s,s);x.fill(new Path2D(LOGO.d))});
  p.fill(LIME,'uv',x=>dot(x,960,580,9))},

handshake(p){p.bg(LIME);
  for(let i=0;i<6;i++)p.line(INK,34,'uv',x=>x.arc(1024,646,120+i*84,Math.PI,Math.PI*1.5));
  p.fill(INK,'uv',x=>dot(x,1024,646,70));
  p.fill(LIME,0,x=>{x.moveTo(1024,0);x.arc(1024,0,392,Math.PI/2,Math.PI);x.closePath()});
  for(let i=0;i<4;i++)p.line('#FFFFFF',34,'uv',x=>x.arc(1024,0,110+i*84,Math.PI/2,Math.PI));
  p.fill('#FFFFFF','uv',x=>dot(x,1024,0,58))},

antenna(p){const bg='#0F3B32';p.bg(bg);
  for(let i=0;i<8;i++)p.line(COPPER,6,'foil',x=>x.roundRect(40+i*17,40+i*17,944-i*34,566-i*34,Math.max(20,90-i*9)));
  p.line(COPPER,6,'foil',x=>{x.moveTo(159,226);x.lineTo(654,226);x.moveTo(159,258);x.lineTo(654,258)});
  const cx=652,cy=176,cw=164,ch=132;p.fill(COPPER,'foil',x=>x.roundRect(cx,cy,cw,ch,22));
  p.line(bg,5,0,x=>{x.roundRect(cx+56,cy+40,52,52,10);for(const y of [44,88]){x.moveTo(cx,cy+y);x.lineTo(cx+56,cy+y);x.moveTo(cx+108,cy+y);x.lineTo(cx+cw,cy+y)}x.moveTo(cx+82,cy);x.lineTo(cx+82,cy+40);x.moveTo(cx+82,cy+92);x.lineTo(cx+82,cy+ch)},'butt')},

kolam(p){p.bg('#8E1F2F');const s=60,n=4,cx=718,cy=323,be=.2,has=(i,j)=>Math.abs(i)+Math.abs(j)<=n,D=[[1,0],[0,-1],[-1,0],[0,1]];
  // One wavy strand weaves between the dots and loops around the outer ones, as in a sikku kolam.
  p.line('#FBF1E3',6.5,'uv',x=>{for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)if(has(i,j)){const X=cx+i*s,Y=cy+j*s,V=D.map(([a,b])=>[a*s/2,b*s/2]),open=D.map(([a,b])=>has(i+a,j+b));
    for(let k=0;k<4;k++){const a=V[k],b=V[(k+1)%4],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,c=[mx*(1+2*be),my*(1+2*be)],M=[mx*(1+be),my*(1+be)];
      if(open[k]){x.moveTo(X+a[0],Y+a[1]);x.quadraticCurveTo(X+(a[0]+c[0])/2,Y+(a[1]+c[1])/2,X+M[0],Y+M[1])}
      x.moveTo(X+M[0],Y+M[1]);
      if(open[(k+1)%4])x.quadraticCurveTo(X+(c[0]+b[0])/2,Y+(c[1]+b[1])/2,X+b[0],Y+b[1]);
      else{const e=V[(k+2)%4];x.quadraticCurveTo(X+b[0]*(1+be)*1.5,Y+b[1]*(1+be)*1.5,X+(b[0]+e[0])/2*(1+be),Y+(b[1]+e[1])/2*(1+be))}}}});
  p.fill('#F6B33C','uv',x=>{for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)if(has(i,j))dot(x,cx+i*s,cy+j*s,6)})},

blackout(p){p.bg('#161616');p.both((x,m)=>{x.fillStyle=m?p.fx('uv'):'#080808';x.font='800 900px Gabarito, sans-serif';x.textAlign='right';x.textBaseline='alphabetic';x.fillText('hi',1010,610)})},

grid(p){p.bg('#F2360C');p.fill('#FFFFFF','uv',x=>dot(x,742,250,300));
  p.fill('#F2360C',0,x=>x.rect(742,-60,320,310));p.fill('#14110F','uv',x=>{x.moveTo(742,250);x.arc(742,250,300,-Math.PI/2,0);x.closePath()});
  p.fill('#F2360C',0,x=>dot(x,742,250,96))},

kanchi(p){p.bg('#B3125E');
  for(let i=0;i<13;i++)for(let j=0;j<8;j++)if(p.ok(34+i*56+(j%2)*28,38+j*82,14))p.fill('#D23A83','uv',x=>{const X=34+i*56+(j%2)*28,Y=38+j*82;for(let q=0;q<4;q++)petal(x,X,Y,q*Math.PI/2+.785,13,5)});
  p.fill('#1E1246',0,x=>x.rect(724,0,300,646));
  p.fill(GOLD,'foil',x=>{x.rect(714,0,10,646);x.rect(700,0,5,646);x.rect(1000,0,8,646)});
  for(let j=0;j<10;j++){const y=j*64.6;p.fill(GOLD,'foil',x=>poly(x,[[726,y+3],[838,y+32],[726,y+61]]));p.fill('#1E1246',0,x=>poly(x,[[726,y+16],[788,y+32],[726,y+48]]));p.fill(GOLD,'foil',x=>dot(x,744,y+32,7))}
  for(let j=0;j<5;j++){const y=64.6+j*129.2;p.fill(GOLD,'foil',x=>{for(let q=0;q<8;q++)petal(x,922,y,q*TAU/8,46,13)});p.fill('#B3125E',0,x=>dot(x,922,y,12));p.fill(GOLD,'foil',x=>dot(x,922,y,6))}},

aurora(p){p.bg('#1B0F4A');p.both((x,m)=>{if(m)return;const b=[[140,60,430,'#FF5C8A'],[880,100,470,'#FF9F43'],[560,420,430,'#7A3CFF'],[980,600,440,'#16D6C9'],[90,640,420,'#2443FF'],[640,60,240,'#FFE08A']];for(const [X,Y,R,c] of b){const g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,c);g.addColorStop(.35,c+'B0');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,W,H)}});
  for(let i=0;i<4;i++)p.line('#FFFFFF',3,'uv',x=>x.arc(1024,0,110+i*64,Math.PI/2,Math.PI))},

weimar(p){p.bg('#F3E7CF');const s=162,ox=538,c=['#D9381E','#1F4E9E','#F0B41C','#191716'];
  p.fill(c[1],'uv',x=>x.rect(ox,0,s,s));p.fill(c[2],'uv',x=>{x.moveTo(ox+s,0);x.arc(ox+s,0,s,0,Math.PI/2);x.closePath()});p.fill(c[0],'uv',x=>dot(x,ox+s*2.5,s/2,s/2));
  p.fill(c[0],'uv',x=>poly(x,[[ox,s*2],[ox+s,s],[ox+s,s*2]]));p.fill(c[3],'uv',x=>x.rect(ox+s,s,s,s));p.fill('#F3E7CF',0,x=>dot(x,ox+s*1.5,s*1.5,s*.27));p.fill(c[1],'uv',x=>{x.moveTo(ox+s*3,s);x.arc(ox+s*3,s,s,Math.PI/2,Math.PI);x.closePath()});
  p.fill(c[3],'uv',x=>{x.arc(ox+s/2,s*3,s/2,Math.PI,0);x.closePath()});p.fill(c[2],'uv',x=>x.rect(ox+s,s*2,s,s));p.fill(c[0],'uv',x=>{x.moveTo(ox+s,s*3);x.arc(ox+s,s*3,s,-Math.PI/2,0);x.closePath()});p.fill(c[3],'uv',x=>poly(x,[[ox+s*2,s*2],[ox+s*3,s*2],[ox+s*3,s*3]]));
  p.fill(c[2],'uv',x=>poly(x,[[ox,s*3],[ox+s,s*3],[ox,s*4]]));p.fill(c[1],'uv',x=>dot(x,ox+s*1.5,s*3.5,s/2));p.fill(c[0],'uv',x=>x.rect(ox+s*2,s*3,s,s))},

gatsby(p){p.bg('#0E2A2B');const cx=960,cy=582;
  // A quarter sunburst in the corner, the Art Deco signature.
  for(let i=1;i<18;i++){const a=Math.PI+i/18*Math.PI/2,long=i%2===1,r=long?468:392;p.line(GOLD,long?7:2.5,'foil',x=>{x.moveTo(cx+Math.cos(a)*158,cy+Math.sin(a)*158);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)},'butt');
    if(long)p.fill(GOLD,'foil',x=>dot(x,cx+Math.cos(a)*490,cy+Math.sin(a)*490,7))}
  for(const [r,w] of [[50,14],[84,3],[112,10],[140,3]])p.line(GOLD,w,'foil',x=>x.arc(cx,cy,r,Math.PI,Math.PI*1.5),'butt');
  p.fill(GOLD,'foil',x=>dot(x,cx,cy,16));
  p.line(GOLD,4,'foil',x=>x.rect(26,26,972,594));p.line(GOLD,1.5,'foil',x=>x.rect(40,40,944,566))},

moire(p){p.bg('#FFFFFF');const f=(u,v)=>{const dx=u-700,dy=v-323,r=Math.hypot(dx,dy*1.05),k=Math.max(0,1-r/300);return Math.sin(k*k*(3-2*k)*Math.PI/2)*118*(dx/300+.25)};
  for(let i=-6;i<62;i++)p.fill('#111111','uv',x=>{const b=i*24;x.moveTo(b+f(b,-4),-4);for(let y=-4;y<=652;y+=8)x.lineTo(b+f(b,y),y);for(let y=652;y>=-4;y-=8)x.lineTo(b+12+f(b+12,y),y);x.closePath()});
  if(!p.free)p.fill('#FFFFFF',0,x=>x.rect(0,452,560,194))},

highway(p){p.bg('#0E7C86');const c=['#FFC629','#F0482E','#FFFFFF','#1C2B6B'];
  p.fill(c[3],0,x=>{x.rect(0,0,W,54);x.rect(0,592,W,54)});for(let i=0;i<26;i++)for(const y of [27,619]){p.fill(c[i%2?0:1],'uv',x=>poly(x,[[i*40,y],[i*40+20,y-20],[i*40+40,y],[i*40+20,y+20]]))}
  p.fill(c[0],0,x=>{x.rect(0,54,W,8);x.rect(0,584,W,8)});const X=780,Y=323;
  for(const [n,l,w,k,o] of [[16,236,40,c[3],0],[16,214,36,c[0],0],[12,174,38,c[1],.13],[10,128,34,c[2],0],[8,84,24,c[1],.2]])p.fill(k,'uv',x=>{for(let q=0;q<n;q++)petal(x,X,Y,o+q*TAU/n,l,w)});
  p.fill(c[0],'uv',x=>dot(x,X,Y,32));p.fill(c[3],'uv',x=>dot(x,X,Y,14))},

ma(p){p.bg('#EDEBE4');const r=rnd(5);
  p.both((x,m)=>{x.translate(735,300);for(let i=0;i<90;i++){const R=205+(i-45)*.62,s=-1.1+r()*.12,e=s+5.25+r()*.5;x.beginPath();x.arc((r()-.5)*5,(r()-.5)*5,R,s,e);x.lineWidth=.6+r()*2.4;x.globalAlpha=m?1:.35+r()*.6;x.strokeStyle=m?p.fx('uv'):'#1B1B1A';x.stroke()}});
  p.fill('#D6401F','uv',x=>x.roundRect(906,520,56,56,8));p.both((x,m)=>{const k=38/MNEM.h;x.translate(934-(MNEM.x+MNEM.w/2)*k,548-(MNEM.y+MNEM.h/2)*k);x.scale(k,k);x.fillStyle=m?p.fx(0):'#EDEBE4';x.fill(new Path2D(MNEM.d))})},

hologram(p){p.bg(lin(0,0,1024,646,'#FF9CDA','#9DB8FF','#8EF0D0','#FFE66D','#FF9BB8','#B79CFF','#8EE3FF'),'foil');
  p.both((x,m)=>{if(m)return;for(const [X,Y,R,c] of [[220,90,420,'#FFFFFF'],[900,560,380,'#FFFFFF'],[620,330,300,'#FFF7C9']]){const g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,c+'AA');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,W,H)}});
  // Guilloche rosettes, the fine looping lines of banknotes and passports.
  const ros=(cx,cy,R,n,amp,k,ph,w)=>p.line('#FFFFFF',w,'uv',x=>{for(let j=0;j<k;j++)for(let i=0;i<=420;i++){const t=i/420*TAU,r=R+amp*Math.sin(n*t+j*ph),X=cx+Math.cos(t)*r,Y=cy+Math.sin(t)*r;i?x.lineTo(X,Y):x.moveTo(X,Y)}});
  ros(752,292,196,14,44,10,TAU/10/14*7,1.7);ros(752,292,92,9,30,7,TAU/7/9*4.5,1.7);p.fill('#FFFFFF','uv',x=>dot(x,752,292,15));
  for(let i=0;i<9;i++)p.line('#FFFFFF',1.4,'uv',x=>{for(let u=0;u<=1024;u+=8){const Y=604+i*5+Math.sin(u/46+i*.7)*7;u?x.lineTo(u,Y):x.moveTo(u,Y)}})},

memphis(p){p.bg('#FF9EBB');const r=rnd(11);p.fill('#19B5A5','uv',x=>dot(x,900,120,190));p.fill('#FFD23F','uv',x=>poly(x,[[470,0],[690,0],[580,190]]));
  p.fill('#2B2A6B','uv',x=>{x.moveTo(760,646);x.arc(760,646,190,Math.PI,TAU);x.closePath()});
  p.line('#FFFFFF',20,'uv',x=>{x.moveTo(640,330);for(let i=0;i<7;i++)x.lineTo(640+i*46+23,i%2?330:270)});
  if(p.ok(215,110,60)&&p.ok(100,110,40)&&p.ok(330,110,40))p.line('#14160F',16,'uv',x=>{x.moveTo(60,110);for(let i=0;i<5;i++)x.quadraticCurveTo(60+i*62+31,i%2?170:50,60+(i+1)*62,110)});
  for(let i=0;i<30;i++){const X=790+(i%6)*34,Y=40+Math.floor(i/6)*34;p.fill('#14160F','uv',x=>dot(x,X,Y,6))}
  for(let i=0;i<22;i++){const X=430+r()*570,Y=200+r()*420,a=r()*3;if(p.ok(X,Y,34))p.line(['#14160F','#2B2A6B','#FFFFFF'][i%3],9,'uv',x=>{x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*28,Y+Math.sin(a)*28)})}
  for(let i=0;i<6;i++)p.line('#FFD23F',9,'uv',x=>{x.moveTo(690+i*34,626-Math.sqrt(Math.max(0,1-((690+i*34-790)/130)**2))*20);x.lineTo(690+i*34,560)})},

seigaiha(p){p.bg('#14306B');const R=74;for(let j=0;j<17;j++)for(let i=-1;i<9;i++){const X=i*R*2+(j%2?R:0),Y=j*37+36;
    const lit=X>420+Math.sin(j*.7)*120;p.fill('#14306B',0,x=>dot(x,X,Y,R));
    for(const r of [70,50,30])p.line(lit?SILVER:'#2B4C93',lit?6:5,lit?'foil':'uv',x=>x.arc(X,Y,r,Math.PI,TAU));p.fill(lit?SILVER:'#2B4C93',lit?'foil':'uv',x=>{x.arc(X,Y,12,Math.PI,TAU);x.closePath()})}
  if(!p.free)p.both((x,m)=>{if(m){x.fillStyle=p.fx(0);x.fillRect(0,440,560,206)}else{const g=x.createLinearGradient(0,380,0,520);g.addColorStop(0,'#14306B00');g.addColorStop(.5,'#14306B');x.fillStyle=g;x.fillRect(0,380,560,266)}})},

contour(p){p.bg('#1D4A3A');const c=[[760,220,1],[420,120,.55],[930,560,.7]],h=(u,v)=>{let s=0;for(const [a,b,k] of c)s+=k*Math.exp(-((u-a)**2+((v-b)*1.35)**2)/52000);return s+.05*Math.sin(u/60)*Math.cos(v/48)};
  // the heights are worked out once for the whole grid and used by all sixteen lines
  const S=9,nu=Math.ceil(W/S)+1,nv=Math.ceil(H/S)+1,g=CONT||(CONT=Float64Array.from({length:nu*nv},(_,i)=>h((i%nu)*S,(i/nu|0)*S)));
  for(let L=1;L<17;L++){const lv=L*.062,col=L%4===0?'#F2B84B':'#7FB89C';p.line(col,L%4===0?5:3,'uv',x=>{for(let u=0;u<W;u+=S)for(let v=0;v<H;v+=S){const k=u/S+v/S*nu,a=g[k],b=g[k+1],d=g[k+1+nu],f0=g[k+nu];if((a<lv&&b<lv&&d<lv&&f0<lv)||(a>=lv&&b>=lv&&d>=lv&&f0>=lv))continue;const q=[[u,v],[u+S,v],[u+S,v+S],[u,v+S]],z=[a-lv,b-lv,d-lv,f0-lv],o=[];
      for(let e=0;e<4;e++){const f=(e+1)%4;if(z[e]*z[f]<0){const t=z[e]/(z[e]-z[f]);o.push([q[e][0]+(q[f][0]-q[e][0])*t,q[e][1]+(q[f][1]-q[e][1])*t])}}if(o.length>=2){x.moveTo(...o[0]);x.lineTo(...o[1])}}})}
  p.soft('#1D4A3A');p.fill('#F2B84B','uv',x=>poly(x,[[760,178],[784,218],[736,218]]))},

monogram(p){p.bg('#FFD400');p.both((x,m)=>{x.fillStyle=m?p.fx('uv'):'#141414';x.font='400 850px Anton, sans-serif';x.textAlign='right';x.textBaseline='alphabetic';const t=p.initials,w=x.measureText(t).width||1;x.translate(1012,690);x.scale(Math.min(1,520/w),1);x.fillText(t,0,0)})},

monsoon(p){p.bg('#F4B9A7');const L=[[1000,640,-2.5,430,95,'#0F5257'],[1030,420,-2.9,360,80,'#E4572E'],[760,690,-1.75,430,90,'#1F7A8C'],[1040,150,2.75,330,78,'#F2C14E'],[880,-30,1.9,300,72,'#0F5257'],[590,690,-1.35,260,62,'#F2C14E'],[1030,30,2.3,200,50,'#FFFFFF']];
  for(const [X,Y,a,l,w,c] of L){p.fill(c,'uv',x=>petal(x,X,Y,a,l,w));const ca=Math.cos(a),sa=Math.sin(a);p.line('#F4B9A7',5,0,x=>{x.moveTo(X+ca*l*.06,Y+sa*l*.06);x.lineTo(X+ca*l*.9,Y+sa*l*.9);for(let k=2;k<8;k++){const u=l*k/9.5,e=w*.62*Math.sin(Math.PI*Math.min(1,k/9+.12));for(const s of[1,-1]){x.moveTo(X+ca*u,Y+sa*u);x.lineTo(X+ca*(u+e*.7)-sa*e*s,Y+sa*(u+e*.7)+ca*e*s)}}})}},

kintsugi(p){p.bg(lin(0,0,1024,646,'#F6F3EC','#ECE7DC'));const r=rnd(41);
  // Broken porcelain mended with gold: a few long seams, each with a branch, thick and thin like brushed lacquer.
  const seam=(pts,base,seed)=>{for(let i=1;i<pts.length;i++){const w=base*(.62+.5*Math.abs(Math.sin(i*.83+seed)))+(i%5===0?base*.5:0);p.line(GOLD,w,'foil',x=>{x.moveTo(...pts[i-1]);x.lineTo(...pts[i])})}};
  const a=crack(r,[612,-12],[1036,318],.3,4),b=crack(r,[1036,148],[676,658],.26,4),c=crack(r,a[6],[318,-12],.24,3),d=crack(r,b[9],[1036,566],.3,3),e=crack(r,c[4],[-12,150],.22,3);
  seam(a,10,1);seam(b,11,2);seam(c,7.5,3);seam(d,7.5,4);const corner=p.ok(60,115,40)&&!p.up;if(corner)seam(e,5.5,5);
  for(const [X,Y,R] of [[a[6][0],a[6][1],15],[b[9][0],b[9][1],16],...(corner?[[c[4][0],c[4][1],10]]:[])])p.fill(GOLD,'foil',x=>{const n=7;for(let k=0;k<n;k++){const t=k/n*TAU,q=R*(.7+r()*.6);k?x.lineTo(X+Math.cos(t)*q,Y+Math.sin(t)*q):x.moveTo(X+Math.cos(t)*q,Y+Math.sin(t)*q)}x.closePath()})},

groove(p){const c=['#7A1E48','#C8373A','#EE6C2B','#F7A823','#FBE3B2'];p.bg(c[4]);for(let i=22;i>=0;i--)p.fill(c[i%5],i%2?'uv':0,x=>{const R=30+i*42;for(let a=0;a<=200;a++){const t=a/200*TAU,q=R*(1+.17*Math.sin(t*5+i*.32)*Math.min(1,i/5));const X=790+Math.cos(t)*q*1.1,Y=250+Math.sin(t)*q;a?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()});
  if(!p.free)p.fill(c[0],0,x=>x.roundRect(34,412,510,200,44))},

blueprint(p){p.bg('#1346A0');for(let i=0;i<=32;i++)p.line(i%4?'#2A5DB8':'#4F7FD4',i%4?1:2,0,x=>{x.moveTo(i*32,0);x.lineTo(i*32,H)});for(let i=0;i<=20;i++)p.line(i%4?'#2A5DB8':'#4F7FD4',i%4?1:2,0,x=>{x.moveTo(0,i*32);x.lineTo(W,i*32)});
  const w='#FFFFFF';p.line(w,4,'uv',x=>x.roundRect(512,96,416,262,24));p.line(w,2,'uv',x=>{x.moveTo(512,58);x.lineTo(928,58);x.moveTo(512,44);x.lineTo(512,72);x.moveTo(928,44);x.lineTo(928,72);x.moveTo(966,96);x.lineTo(966,358);x.moveTo(952,96);x.lineTo(980,96);x.moveTo(952,358);x.lineTo(980,358)});
  for(const r of [34,62,90])p.line(w,4,'uv',x=>x.arc(690,227,r,-.8,.8));p.fill(w,'uv',x=>dot(x,690,227,9));
  p.both((x,m)=>{x.fillStyle=m?p.fx('uv'):w;x.font='500 24px "DM Mono", monospace';x.textAlign='center';x.fillText('85.6 mm',720,46);x.save();x.translate(1000,227);x.rotate(Math.PI/2);x.fillText('54 mm',0,8);x.restore();x.textAlign='left';x.fillText('NFC, 13.56 MHz',530,340)});
  p.line(w,2,'uv',x=>{x.setLineDash([12,8]);x.moveTo(512,227);x.lineTo(660,227);x.moveTo(800,227);x.lineTo(928,227);x.moveTo(720,96);x.lineTo(720,130);x.moveTo(720,300);x.lineTo(720,318)},'butt')},

terrazzo(p){p.bg('#F6F1EA');const r=rnd(77),c=['#E4572E','#2E5EAA','#F2A65A','#1F2A36','#8FB8DE','#D9CBB8'];const put=[];
  for(let i=0;i<900&&put.length<120;i++){const R=10+r()**2*52,X=r()*W,Y=r()*H;if(X<610&&Y>420)continue;if(put.some(q=>Math.hypot(q[0]-X,q[1]-Y)<q[2]+R+5))continue;put.push([X,Y,R]);
    const n=5+Math.floor(r()*3),a0=r()*6,pts=[...Array(n)].map((_,k)=>{const a=a0+k/n*TAU,q=R*(.7+r()*.45);return[X+Math.cos(a)*q,Y+Math.sin(a)*q]});if(p.ok(X,Y,R*1.1))p.fill(c[put.length%6],'uv',x=>poly(x,pts))}},

halftone(p){p.bg('#1D3FBB');p.fill('#FF7A1A','uv',x=>{for(let j=-1;j<34;j++)for(let i=-1;i<54;i++){const X=i*20+(j%2)*10,Y=j*20,d=Math.hypot(X-800,(Y-270)),r=12.5*Math.max(0,1-Math.abs(d-190)/230);if(r>1)dot(x,X,Y,r)}});
  p.fill('#FFFFFF','uv',x=>{for(let j=0;j<34;j++)for(let i=0;i<54;i++){const X=i*20+(j%2)*10,Y=j*20,d=Math.hypot(X-800,Y-270),r=9*Math.max(0,1-d/150);if(r>1)dot(x,X,Y,r)}})},

atomic(p){p.bg('#1C7C7D');const boom=(X,Y,s,a,c)=>p.both((x,m)=>{x.translate(X,Y);x.rotate(a);x.scale(s,s);x.beginPath();x.moveTo(-100,40);x.bezierCurveTo(-120,-60,-20,-100,20,-70);x.bezierCurveTo(60,-40,140,-30,120,20);x.bezierCurveTo(100,60,20,0,-20,20);x.bezierCurveTo(-60,40,-90,90,-100,40);x.fillStyle=m?p.fx('uv'):c;x.fill()});
  boom(610,130,1.25,.3,'#E9A23B');boom(910,470,1.5,2.4,'#F4E8D0');boom(650,520,.8,4,'#D3502F');
  const star=(X,Y,R,c)=>{if(!p.ok(X,Y,R+8))return;p.line(c,5,'uv',x=>{for(let i=0;i<8;i++){const a=i*TAU/8,r=i%2?R*.55:R;x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}});for(let i=0;i<8;i++){const a=i*TAU/8,r=i%2?R*.55:R;p.fill(c,'uv',x=>dot(x,X+Math.cos(a)*r,Y+Math.sin(a)*r,i%2?7:11))}};
  star(850,180,120,'#F4E8D0');star(480,330,58,'#F4E8D0');star(770,370,46,'#E9A23B');star(180,110,60,'#E9A23B')},

blocks(p){p.bg('#2A1B5E');const s=78,h=s*.866;for(let j=-1;j<6;j++)for(let i=0;i<9;i++){const X=560+i*h*2+(j%2?h:0)-h,Y=j*s*1.5+40;if(X<520+j*14)continue;
    p.fill('#FF8A5B','uv',x=>poly(x,[[X,Y-s],[X+h,Y-s/2],[X,Y],[X-h,Y-s/2]]));p.fill('#6C4BD8',0,x=>poly(x,[[X-h,Y-s/2],[X,Y],[X,Y+s],[X-h,Y+s/2]]));p.fill('#3F2A9A',0,x=>poly(x,[[X+h,Y-s/2],[X,Y],[X,Y+s],[X+h,Y+s/2]]))}},
};

const M='minimal',G='signature',F='foil';
const PRICE={minimal:749,signature:749,foil:840,premium:999};
const TIER={minimal:'Minimal',signature:'Signature',foil:'Foil',premium:'Premium'};
// id, name, where the idea comes from, tier, room colour, text on the room colour, back colours, name colour, small text colour, font, weight
const R=[
['redcircles','Red Circles','A company card, made for one team',G,'#14160F','#FFFFFF',['#E60000','#FFFFFF'],'#FFFFFF','#FFC72C','Poppins',700],
['blackout','Blackout','Black gloss on matte black',M,'#C3E86D','#14160F',['#161616','#FFFFFF'],'#FFFFFF','#A6A6A6','Gabarito',600],
['handshake','Handshake','HappyTap house design',G,'#14160F','#FFFFFF',['#C3E86D','#14160F'],'#14160F','#3B4425','Gabarito',700],
['antenna','Antenna','The real NFC coil, in copper',F,'#E9A47C','#14160F',['#0F3B32','#F6D9C6'],'#FFE9DC','#E3B79C','Manrope',700],
['kolam','Kolam','Tamil Nadu threshold drawing',G,'#F7B267','#14160F',['#8E1F2F','#FBF1E3'],'#FFFFFF','#F3CFC4','Marcellus',400],
['grid','Grid Nine','Swiss international style',M,'#FFD9CC','#14160F',['#F2360C','#FFFFFF'],'#FFFFFF','#FFFFFF','Manrope',800],
['kanchi','Kanchi','Kanchipuram silk borders',F,'#F6C453','#14160F',['#B3125E','#FFE7B8'],'#FFFFFF','#FFD3E6','Marcellus',400],
['aurora','Aurora','Digital light gradients',M,'#FFD7A8','#14160F',['#241463','#FFFFFF'],'#FFFFFF','#E5DDFF','Manrope',700],
['weimar','Weimar','Bauhaus geometry, 1920s',G,'#1F4E9E','#FFFFFF',['#F3E7CF','#191716'],'#191716','#4C4640','Gabarito',700],
['gatsby','Gatsby','Art Deco sunburst, 1920s',F,'#D9B46A','#14160F',['#0E2A2B','#F0CF86'],'#F6DDA2','#D9BE86','Poiret One',400],
['moire','Moiré','Op art, 1960s',M,'#111111','#FFFFFF',['#FFFFFF','#111111'],'#111111','#444444','Manrope',800],
['highway','Horn OK','Indian truck painting',G,'#FFC629','#14160F',['#0E7C86','#FFFFFF'],'#FFFFFF','#D9F3F2','Gabarito',800],
['ma','Ma','Japanese ink and empty space',M,'#D6401F','#FFFFFF',['#EDEBE4','#1B1B1A'],'#1B1B1A','#57544D','Marcellus',400],
['hologram','Hologram','Rainbow foil with banknote lines',F,'#2B2166','#FFFFFF',['#E9DDFB','#1D1440'],'#1D1440','#3E3270','Gabarito',700],
['memphis','Memphis','Milan pattern design, 1980s',G,'#2B2A6B','#FFFFFF',['#FF9EBB','#14160F'],'#14160F','#3A2430','Gabarito',800],
['seigaiha','Seigaiha','Japanese wave pattern',F,'#B9CBF2','#14160F',['#14306B','#FFFFFF'],'#FFFFFF','#C7D4F2','Manrope',700],
['contour','Contour','Survey map lines',M,'#F2B84B','#14160F',['#1D4A3A','#FFFFFF'],'#FFFFFF','#BFE0D0','Manrope',700],
['monogram','Monogram','Your initials, poster size',G,'#141414','#FFFFFF',['#FFD400','#141414'],'#141414','#4B4100','Gabarito',800],
['monsoon','Monsoon','Cut-paper leaves',G,'#0F5257','#FFFFFF',['#F4B9A7','#0F3B40'],'#0F3B40','#3D4A4A','Gabarito',700],
['kintsugi','Kintsugi','Japanese gold repair',F,'#23262E','#FFFFFF',['#F3F0E9','#2B2B2B'],'#2B2B2B','#5C5C5C','Marcellus',400],
['groove','Groove','Psychedelic posters, 1960s',G,'#F7A823','#14160F',['#7A1E48','#FBE3B2'],'#FFFFFF','#FBE3B2','Gabarito',800],
['blueprint','Blueprint','Architect’s cyanotype',M,'#BCD3FA','#14160F',['#1346A0','#FFFFFF'],'#FFFFFF','#CFE0FF','DM Mono',500],
['terrazzo','Terrazzo','Italian stone chips',M,'#E4572E','#14160F',['#F6F1EA','#1F2A36'],'#1F2A36','#56606B','Gabarito',700],
['halftone','Halftone','Pop print dots',G,'#FF7A1A','#14160F',['#1D3FBB','#FFFFFF'],'#FFFFFF','#D3DCFF','Gabarito',800],
['atomic','Atomic','Mid-century modern, 1950s',G,'#F4E8D0','#14160F',['#1C7C7D','#F4E8D0'],'#FFFFFF','#D8EFEA','Gabarito',700],
['blocks','Blocks','Isometric illusion',G,'#FF8A5B','#14160F',['#2A1B5E','#FFFFFF'],'#FFFFFF','#CFC4F7','Manrope',800],
['starry','Starry Night','After Van Gogh, 1889','premium','#F7D75E','#14160F',['#0D2E4E','#FFFFFF'],'#FFFFFF','#FBE36A','Gabarito',700],
['htcard','HappyTap card','HappyTap’s own card, no name',G,'#C3E86D','#14160F',['#111310','#C3E86D'],'#C3E86D','#8C9478','Gabarito',700],
];
// Each design's own layout: x, lift from the bottom, widest line, and then its name size (ns) and whether the text is centred (ctr).
const TOP=434,MID=226;
const SPOT={redcircles:[512,206,560],gatsby:[84,392,400,{ns:64}],antenna:[186,150,410],groove:[82,20,410],highway:[52,88,460],starry:[58,0,330],
  aurora:[512,MID-8,660,{ctr:true,ns:88}],blackout:[512,MID-8,820,{ctr:true,ns:92}],kanchi:[350,MID,560,{ctr:true,ns:72}],
  handshake:[58,TOP,520,{ns:76}],grid:[58,TOP,370,{ns:70}],weimar:[58,TOP,440,{ns:72}],hologram:[58,TOP,420,{ns:70}],monogram:[58,TOP,410,{ns:68}],
  kolam:[58,MID,330,{ns:66}],ma:[58,MID,400,{ns:70}],monsoon:[58,MID,440,{ns:76}],blocks:[58,MID,400,{ns:70}],kintsugi:[58,MID,600,{ns:84}],halftone:[58,0,340,{ns:66}],contour:[58,0,420,{ns:66}]};
// Company designs are samples of the team service: they are shown, but only that company can order them.
const EXTRA={redcircles:{co:'Red Circles',demo:['Your Name','Your job title, Company'],ctr:true,ts:30},htcard:{co:'HappyTap',house:true,hide:true}}; // htcard: printed by HappyTap only, never offered in the studio
// NOPIC: a server that does not have the painted pictures yet does not offer those cards
const DESIGNS=R.filter(r=>!(window.NOPIC&&PICS[r[0]])).map(r=>{const s=SPOT[r[0]]||[58,0,470];return{...EXTRA[r[0]],id:r[0],name:r[1],from:r[2],tier:r[3],tierName:TIER[r[3]],price:PRICE[r[3]],stage:r[4],on:r[5],back:r[6],c:r[7],s:r[8],f:r[9],w:r[10],x:s[0],y:s[1],max:s[2],...s[3]}});

const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const initials=n=>{const p=(n||'').trim().split(/\s+/).filter(Boolean);return p.length?((p[0][0]||'')+(p.length>1?p[p.length-1][0]:p[0][1]||'')).toUpperCase():'YN'};

// Artwork is drawn once per design and kept: full size with its finish map for the main card
// (larger still on sharp desktop screens), half size and colour only for the small cards and pictures.
const cache=new Map();
const PLATE=new Set(['moire','groove','seigaiha']);
// ---------- vertical cards ----------
// data.dir 'v' asks for a vertical card, 646 wide and 1024 high. Most artwork is turned a quarter, so its plain side comes to the top, where the name goes.
// Artwork with an up and a down is cut instead (VCUT): from [x,y,w,h] of the horizontal artwork, drawn as wide as the card at the top or the bottom, fading into the card colour.
// data.vr gives the same picture lying down, as the 3D card and the printer need it: the front turned one way, the back the other.
const VCUT={starry:{from:[330,0,694,646],at:'top',bg:'#0D2E4E'},ma:{from:[486,30,498,560],at:'bottom'},monogram:{from:[512,0,512,646],at:'bottom',bg:'back',h:668},blueprint:{from:[470,0,554,420],at:'bottom'},blackout:{from:[250,0,740,646],at:'mid'}};
const VTEXT={aurora:{c:1,m:1,ns:92},blackout:{c:1,m:1,ns:92},redcircles:{c:1,m:1,ns:66},kanchi:{c:1,ns:78},starry:{b:1,ns:72},antenna:{x:188,max:276,y:400,t:196,lw:210},terrazzo:{p:1},gatsby:{x:78,max:500,t:72},highway:{x:110,max:430,t:64}};
// Which ways a design can be held: 'h' lying down, 'v' upright. HappyTap's own drawings follow the admin's setting (d.ways); an uploaded card is made for one way.
const ways=d=>d.img?[d.dir==='v'?'v':'h']:d.ways==='h'?['h']:d.ways==='v'?['v']:['h','v'];
const dirOf=(d,want)=>{const L=ways(d);return L.includes(want)?want:L[0]},dim=v=>v?{W:H,H:W}:{W,H};
const canV=d=>!!d&&!d.img,isV=(d,data)=>dirOf(d,data&&data.dir)==='v';
// small smiles, always the right way up
function smiles(x,L,ink){x.strokeStyle=x.fillStyle=ink;x.lineWidth=4.65;x.lineCap='round';L.forEach(([a,b],i)=>{x.save();x.translate(a,b);x.rotate(-.18+((i*37)%7-3)*.03);x.beginPath();dot(x,-11,-13,4.65);dot(x,12,-10.5,4.65);x.fill();x.beginPath();x.arc(.6,-3.7,19.2,.17*Math.PI,.86*Math.PI);x.stroke();x.restore()});}
function redV(x,isM,pm){const T0=pm.fx('uv');x.fillStyle=isM?pm.fx(0):'#E60000';x.fillRect(0,0,H,W);if(!isM){x.fillStyle='#FFFFFF';x.beginPath();dot(x,16,10,112);dot(x,262,-18,58);dot(x,524,98,106);x.fill()}
  const P0=[];for(let i=0;i<5;i++)P0.push([104+i*88,262],[104+i*109.5,836]);P0.push([542,262]);for(const i of [1,4,5])P0.push([104,262+i*95.6],[542,262+i*95.6]);
  smiles(x,P0,isM?T0:'#FF6A5C');
  if(RC.ok){const w=152,h=w*RC.img.height/RC.img.width;x.drawImage(isM?RC.tint(T0):RC.img,524-w/2,104-h/2,w,h)}
  x.fillStyle=isM?T0:'#FFFFFF';x.save();x.translate(56,916);x.scale(MARK,MARK);x.fill(new Path2D(LOGO.d));x.restore()}
function artV(d,fin,ini,w,map,logo){const print=w>2000,sz=print?w:w>1100?1536:w>640?1024:512,k=[d.id,map?fin:'',d.id==='monogram'?ini:'',sz,map?1:0,KEEP.has(d.id)&&logo?'L':'','v'].join('|');let o=print?null:cache.get(k);if(o){cache.delete(k);cache.set(k,o);return o}
  const K=sz/W,vw=Math.round(sz*H/W),pm=new P(null,null,fin),cut=VCUT[d.id],a=d.id==='redcircles'||d.img?null:art(d,fin,ini,w,map,true,true,logo),J=(a?a.c.width:1)/W;
  if(d.img){const c=mk(vw,sz),m=map?mk(vw,sz):null,cx=c.getContext('2d'),mx=m&&m.getContext('2d');cx.scale(K,K);mx&&mx.scale(K,K);own(d,cx,mx,pm,true);o={c,m};if(!print)cache.set(k,o);return o}
  const paint=(src,isM)=>{const c=mk(vw,sz),x=c.getContext('2d');x.scale(K,K);if(!a){redV(x,isM,pm);return c}
    if(!cut){x.save();x.translate(H,0);x.rotate(Math.PI/2);x.drawImage(src,0,0,W,H);x.restore();if(d.id==='antenna'){x.fillStyle=isM?pm.fx(0):d.back[0];x.fillRect(376,163,56,381)}return c}
    const base=isM?pm.fx(d.id==='hologram'?'foil':0):cut.bg&&cut.bg!=='back'?cut.bg:d.back[0],[sx,sy,sw,sh]=cut.from,dh=cut.h||sh*H/sw,y=cut.at==='top'?0:cut.at==='bottom'?W-dh:(W-dh)/2;x.fillStyle=base;
    // the plain part carries on with the colour at the edge of the cut
    if(!isM&&!cut.bg){const e=src.getContext('2d').getImageData(Math.round(sx*J+2),Math.round((cut.at==='bottom'?sy+3:sy+sh-3)*J),1,1).data;x.fillStyle=`rgb(${e[0]},${e[1]},${e[2]})`}
    const flat=x.fillStyle;x.fillRect(0,0,H,W);x.drawImage(src,sx*J,sy*J,sw*J,sh*J,0,y,H,dh);
    if(d.id!=='monogram'&&d.id!=='ma'&&d.id!=='blackout'){const up=cut.at==='bottom',f0=up?y:y+dh,f1=up?y+150:y+dh-230,g=x.createLinearGradient(0,f0,0,f1),q=mk(1,1).getContext('2d');q.fillStyle=flat;q.fillRect(0,0,1,1);const p=q.getImageData(0,0,1,1).data;g.addColorStop(0,`rgb(${p[0]},${p[1]},${p[2]})`);g.addColorStop(1,`rgba(${p[0]},${p[1]},${p[2]},0)`);x.fillStyle=g;x.fillRect(0,Math.min(f0,f1)-1,H,Math.abs(f1-f0)+2)}
    return c};
  o={c:paint(a&&a.c,false),m:map?paint(a&&a.m,true):null};if(print)return o;cache.set(k,o);let n=0;for(const q of [...cache.keys()].reverse())if(q.endsWith('|v')&&++n>(sz===512?30:4))cache.delete(q);return o}
// The places kept clear on a design: the name at its longest, and the logo when there is one. For a vertical card they are given as they lie on the unturned artwork.
function zones(d,V,logo){const turn=([a,b,w,h])=>[b,H-a-w,h,w];if(V)return[[50,logo?184:80,546,logo?150:150],...(logo?[[50,52,240,108]]:[])].map(turn);
  const bot=H-58-d.y,w=Math.min(d.max||470,d.ctr?620:470),t=[d.ctr?d.x-w/2:d.al==='r'?d.x-w:d.x,bot-112,w,124];return[t,...(logo?[[LSPOT[d.id]?.[0]??58,LSPOT[d.id]?.[1]??(t[1]<170&&t[0]<300?H-152:52),230,100]]:[])]}
const LSPOT={hologram:[58,300],antenna:[628,352]},KEEP=new Set(['memphis','atomic','terrazzo','contour','kintsugi','kanchi']);
function art(d,fin,ini,w,map,moved,V=false,logo=false){const kz=KEEP.has(d.id);const free=!!moved&&PLATE.has(d.id);const print=w>2000,sz=print?w:w>1100?1536:w>640?1024:512,k=[d.id,map?fin:'',d.id==='monogram'?ini:'',sz,map?1:0,free?1:0,kz?(V?'V':'')+(logo?'L':''):''].join('|');let o=print?null:cache.get(k);if(o){cache.delete(k);cache.set(k,o);return o}
  const h=Math.round(sz*H/W),c=mk(sz,h),m=map?mk(sz,h):null,cx=c.getContext('2d');cx.scale(sz/W,sz/W);let mx=null;if(m){mx=m.getContext('2d');mx.scale(sz/W,sz/W)}
  if(d.img)own(d,cx,mx,new P(null,null,fin));else{const p=new P(cx,mx,fin,ini);p.free=free;p.up=V;if(kz)p.keep=zones(d,V,logo);A[d.id](p)}o={c,m};if(print)return o; // print-size artwork is made for one file and not kept
  cache.set(k,o);
  let big=0,small=0;for(const key of [...cache.keys()].reverse())if(key.endsWith('|v'))continue;else if(key.includes('|512|')?++small>30:++big>3)cache.delete(key);
  return o}
const fit=(x,t,f,size,max)=>{do x.font=f(size);while(x.measureText(t).width>max&&(size-=2)>16);return size};
// Canvases to draw into. Pass the same "out" again to reuse them instead of making new ones.
function target(out,w,map,v,back){let h=Math.round(w*H/W);const o=out||{},k=w/W,long=w;if(v===1)[w,h]=[h,w];const at=v===2?back?[0,-k,k,0,0,h]:[0,k,-k,0,long,0]:[k,0,0,k,0,0];if(!o.c)o.c=mk(w,h);o.c.classList?.toggle('upr',v===1);if(o.c.style)o.c.style.aspectRatio=v===1?H+'/'+W:'';if(o.c.width!==w||o.c.height!==h){o.c.width=w;o.c.height=h}
  if(map){if(!o.m)o.m=mk(w,h);if(o.m.width!==w||o.m.height!==h){o.m.width=w;o.m.height=h}}return[[o.c,0],...(map?[[o.m,1]]:[])].map(([cv,isM])=>{const x=cv.getContext('2d');x.setTransform(...at);x.globalAlpha=1;return[cv,x,isM]})}

// Uploaded artwork: the picture fills the face. The spot UV mask is a black and white picture, black where the gloss is raised.
const okImg=i=>i&&(i.width||i.naturalWidth)&&(i.complete===undefined||i.complete);
function own(d,cx,mx,pm,v){const {W,H}=dim(v),f=d.img.front;cx.fillStyle=d.back[0];cx.fillRect(0,0,W,H);if(okImg(f))try{cx.drawImage(f,0,0,W,H)}catch(e){}
  if(mx&&okImg(d.img.mask))try{mx.drawImage(uvLayer(d.img.mask,d.img.inv,W,H,pm),0,0)}catch(e){}}
// a spot UV mask picture turned into the raised layer: black in the file is gloss, white is matte
function uvLayer(img,inv,W,H,pm){const t=mk(W,H),tx=t.getContext('2d',{willReadFrequently:true});tx.fillStyle='#fff';tx.fillRect(0,0,W,H);tx.drawImage(img,0,0,W,H);const px=tx.getImageData(0,0,W,H),q=px.data;
  for(let i=0;i<q.length;i+=4){const dark=255-(q[i]*77+q[i+1]*150+q[i+2]*29>>8),a=inv?255-dark:dark;q[i]=q[i+1]=q[i+2]=0;q[i+3]=a}tx.putImageData(px,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=pm.fx('uv');tx.fillRect(0,0,W,H);return t}
// Add or replace a design made from uploaded pictures. o: {id,name,tier,price,co,front,back,mask,inv,pos,col,sub,qr}
const place=(pos,v)=>{const {W,H}=dim(v),p=/^[bmt][lcr]$/.test(pos||'')?pos:'bl',c=p[1]==='c';return{x:{l:58,c:W/2,r:W-58}[p[1]],y:{b:0,m:v?414:225,t:H-58-150}[p[0]],max:v?530:c?560:470,ctr:c,al:p[1]}};
function custom(o){const ps=place(o.pos),t=TIER[o.tier]?o.tier:Object.keys(TIER)[0];
  const d={id:o.id,name:o.name||'Your artwork',from:o.from||'Uploaded artwork',tier:t,tierName:TIER[t],price:+o.price||PRICE[t],stage:o.stage||'#D9DECB',on:'#14160F',back:[o.bg||'#14160F','#FFFFFF'],c:o.col||'#FFFFFF',s:o.sub||o.col||'#FFFFFF',f:'Gabarito',w:700,...ps,pos:o.pos||'bl',dir:o.dir==='v'?'v':'h',tc:o.tc||null,q:o.q||null,co:o.co||'',own:true,qrPos:o.qr||'bl',img:{front:o.front,back:o.back,mask:o.mask,maskB:o.maskB||null,inv:!!o.inv,invB:!!o.invB}};
  const i=DESIGNS.findIndex(x=>x.id===d.id);if(i<0)DESIGNS.push(d);else DESIGNS[i]=d;forget(d.id);return d}
const forget=id=>{for(const k of [...cache.keys()])if(k.startsWith(id+'|'))cache.delete(k)};
// Where the text of a front goes. Every design has its own layout (SPOT). A customer's own choice, data.np, moves it: x and y are the middle of the text
// from 0 to 1, z its size, id the design it was made on, so a choice made on one card never upsets another.
const MX=mk(8,8).getContext('2d'),EDGE=52,npOf=(d,data)=>{const n=data&&data.np;return n&&!!n.v===isV(d,data)&&(!n.id||n.id===d.id)&&n.x!=null&&n.y!=null?n:null},hold=(v,a,b)=>Math.max(a,Math.min(b,v));
function textAt(d0,data){const V=isV(d0,data),WW=V?H:W,HH=V?W:H,vp=V&&(d0.img||d0.pos)?place(d0.pos,true):null,vt=V&&!vp&&VTEXT[d0.id]||{},d1=!V&&d0.id==='antenna'&&data.logo?{...d0,max:400}:d0,d=vp?{...d0,ns:58,...vp}:V?{...d0,ctr:!!vt.c,al:vt.c?'c':'l',x:vt.c?H/2:vt.x||54,max:vt.max||H-108,ns:vt.ns||Math.max(76,d0.ns||0),ts:Math.max(29,d0.ts||0)}:d1,x=MX,np=npOf(d,data),z=np?hold(+np.z||1,.8,1.7):1,demo=!data.name&&d.demo,sub=demo?[d.demo[1]]:d.co?[data.title].filter(Boolean):[data.title||(data.name?'':'Your job title'),data.company||(data.name?'':'Company')].filter(Boolean);
  const ts=(d.ts||25)*(1+(z-1)*.6),lh=ts+7,lines=sub.length&&sub.join(', ').length>30&&sub.length>1?sub:sub.length?[sub.join(', ')]:[],nm=data.name||(d.house?'':demo?d.demo[0]:'Your Name'),max=np?WW-2*EDGE:d.max;
  const nf=s=>`${d.w} ${s}px "${d.f}", Manrope, sans-serif`,lf=s=>`600 ${s}px ${d.ctr?`"${d.f}", `:''}Manrope, sans-serif`,same=Math.min(ts,...lines.map(l=>fit(x,l,lf,ts,max))),ns=fit(x,nm,nf,(d.ns||58)*z,max),nw=x.measureText(nm).width,ls=lines.map(l=>{const s=same;x.font=lf(s);return{l,s,w:x.measureText(l).width}});
  const w=Math.max(nw,...ls.map(q=>q.w)),up=ns*.76,dn=lines.length?ts*.26:ns*.24,gap=lines.length?(lines.length-1)*lh+(np?Math.max(lh+8,ns*.27+ts*.8+8):lh+8):0,h=up+gap+dn;let al=d.ctr?'center':d.al==='r'?'right':'left',tx=d.x,bot=vp?HH-58-d.y:V?(vt.b?HH-64:(vt.m?HH/2-h/2:vt.y||(data.logo&&!d.co?Math.max(196,(vt.t||56)+134):vt.t?vt.t+34:92))+up+gap):H-58-d.y;
  if(np){al=np.x<.38?'left':np.x>.62?'right':'center';const L=hold(np.x*WW-w/2,EDGE,Math.max(EDGE,WW-EDGE-w)),T=hold(np.y*HH-h/2,EDGE,Math.max(EDGE,HH-EDGE-h));tx=al==='left'?L:al==='right'?L+w:L+w/2;bot=T+up+gap}
  return{V,WW,HH,ctr:d.ctr,np,z,demo,sub,lines,ls,nm,ns,ts,lh,nf,lf,al,tx,bot,gap,x:al==='left'?tx:al==='right'?tx-w:tx-w/2,y:bot-gap-up,w,h}}
// Artwork that is busy, or too close to the colour of the name, gets a plain panel under the text, so a moved name can always be read.
const SM=mk(128,40).getContext('2d',{willReadFrequently:true});
function panel(d,src,t,ink){const K=src.width/t.WW;SM.fillStyle=d.back[0];SM.fillRect(0,0,128,40);SM.drawImage(src,t.x*K,t.y*K,t.w*K,t.h*K,0,0,128,40);const p=SM.getImageData(0,0,128,40).data,L=[],f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};
  for(let i=0;i<p.length;i+=12)L.push(.2126*f(p[i])+.7152*f(p[i+1])+.0722*f(p[i+2]));L.sort((a,b)=>a-b);const r=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05),c=lumi(hx(ink)||'#FFFFFF');
  if(Math.min(r(c,L[L.length*.025|0]),r(c,L[L.length*.975|0]))>=2.8)return '';return r(c,lumi(d.back[0]))>=3?d.back[0]:c>.35?'#14160F':'#FFFFFF'}
// The front of a card. data: {name,title,company,logo,np}
function front(d,data,fin,w,out,map=true){const L=textAt(d,data),{V,WW,HH}=L,lg=!!data.logo&&!d.co,a=V?artV(d,fin,initials(data.name),w,map,lg):art(d,fin,initials(data.name),w,map,!!L.np,false,lg),pm=new P(null,null,fin),T=target(out,w,map,V?data.vr?2:1:0),{demo,sub,lines,lh,bot,tx,al}=L;
  const tc={...(d.tc||{}),...(data.tc||{})},cT=tc.t||d.s,cC=tc.c||tc.t||d.s,cN=tc.n||d.c,roles=demo||d.co?['t']:[(data.title||!data.name)&&'t',(data.company||!data.name)&&'c'].filter(Boolean),pan=V&&VTEXT[d.id]?.p&&!d.pos?d.back[0]:L.np||V&&!L.ctr&&!d.img?panel(d,a.c,L,cN):'';
  // the logo keeps to the top left, or takes the next free corner when the name is there
  const lb=(lw,h)=>{const W=WW,H=HH;if(V&&d.id==='starry'&&!L.np&&!d.pos)return[54,L.y-h-36];if(!V&&LSPOT[d.id]&&!L.np)return LSPOT[d.id];if(V&&VTEXT[d.id]?.x&&!L.np)return[VTEXT[d.id].x,VTEXT[d.id].t];if(V)return[[54,56],[W-54-lw,56],[54,H-56-h],[W-54-lw,H-56-h]].find(([x,y])=>x>L.x+L.w+24||x+lw<L.x-24||y>L.y+L.h+20||y+h<L.y-20)||[54,56];const x0=d.ctr||d.al==='r'||L.np&&!['gatsby','antenna','highway'].includes(d.id)?58:d.x,y0=d.id==='gatsby'||d.id==='highway'?86:d.id==='antenna'?284:52,free=([x,y])=>x>L.x+L.w+24||x+lw<L.x-24||y>L.y+L.h+20||y+h<L.y-20;return[[x0,y0],[x0,H-y0-h],[W-x0-lw,y0],[W-x0-lw,H-y0-h],[58,52],[58,H-52-h],[W-58-lw,52],[W-58-lw,H-52-h]].find(free)||[x0,y0]};
  for(const [cv,x,isM] of T){x.drawImage(isM?a.m:a.c,0,0,WW,HH);x.textBaseline='alphabetic';x.textAlign=al;
    if(pan){x.fillStyle=isM?pm.fx(0):pan;x.beginPath();x.roundRect(L.x-26,L.y-20,L.w+52,L.h+38,20);x.fill()}
    const lift=d.id==='gatsby'||d.id==='antenna'?'foil':'uv';
    x.fillStyle=isM?pm.fx(lift):cN;x.font=L.nf(L.ns);
    if((d.ctr||L.ctr)&&!isM&&!pan){x.shadowColor='#0000003D';x.shadowBlur=8;x.shadowOffsetY=3}
    x.fillText(L.nm,tx,bot-L.gap);x.shadowColor='transparent';x.fillStyle=isM?pm.fx('uv'):cT;
    L.ls.forEach(({l,s},i)=>{x.font=L.lf(s);const y=bot-(lines.length-1-i)*lh;
      if(isM){x.fillText(l,tx,y);return}
      if(lines.length===sub.length||cT===cC){x.fillStyle=lines.length===sub.length&&roles[i]==='c'?cC:cT;x.fillText(l,tx,y);return}
      // job title and company on one line, each in its own colour
      const a=sub[0]+', ',wa=x.measureText(a).width,wl=x.measureText(l).width,x0=al==='center'?tx-wl/2:al==='right'?tx-wl:tx;x.textAlign='left';x.fillStyle=cT;x.fillText(a,x0,y);x.fillStyle=cC;x.fillText(sub[1],x0+wa,y);x.textAlign=al});
    // an uploaded logo is raised in its own shape, as the print file needs it
    if(data.logo&&!d.co){const im=data.logo,k=Math.min((V&&VTEXT[d.id]?.lw||230)/im.width,100/im.height),lw=im.width*k,lh2=im.height*k,[lx,ly]=lb(lw,lh2);if(d.id==='moire'||d.id==='groove'){x.fillStyle=isM?pm.fx(0):d.back[0];x.beginPath();x.roundRect(lx-22,ly-18,lw+44,lh2+36,18);x.fill()}
      if(isM){const t=mk(im.width,im.height),tx=t.getContext('2d');tx.drawImage(im,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=pm.fx('uv');tx.fillRect(0,0,t.width,t.height);x.drawImage(t,lx,ly,lw,lh2)}else x.drawImage(im,lx,ly,lw,lh2)}
    // a painted card has a plain left side: the Happytap H fills its top corner until the customer adds a logo
    else if(PICS[d.id]){const k=84/MNEM.h,[lx,ly]=lb(MNEM.w*k,84);x.save();x.translate(lx-MNEM.x*k,ly-MNEM.y*k);x.scale(k,k);x.fillStyle=isM?pm.fx('uv'):'#FFFFFF';x.fill(new Path2D(MNEM.d));x.restore()}}
  return{c:T[0][0],m:map?T[1][0]:null}}
// The box around the text, in card units, for the editor that moves it
const nbox=(d,data)=>{const t=textAt(d,data);return{W:t.WW,H:t.HH,x:t.x,y:t.y,w:t.w,h:t.h,z:t.z,moved:!!t.np}};

// A real QR code that phones can scan. style: square | dots | soft
// A person's QR code by itself, on a plain tile, in the colours and shapes they chose. Colours too faint to scan are made dark.
const QS=['square','dots','soft','leaf'],hx=v=>/^#[0-9a-f]{6}$/i.test(v||'')?v:'';
const lumi=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)};
function plainCode(x,text,S,q={},pict){let bg=hx(q.bg)||'#FFFFFF';const ok=c=>(lumi(bg)+.05)/(lumi(c)+.05)>=2.6;let c=hx(q.c)||'#14160F';if(!ok(c)){if(!ok('#14160F'))bg='#FFFFFF';if(!ok(c))c='#14160F'}
  const eo=hx(q.eo),ei=hx(q.ei),pad=S*.11;x.fillStyle=bg;x.fillRect(0,0,S,S*CAPH);caption(x,S,c);drawQR(x,text,pad,pad*.8,S-2*pad,QS.includes(q.s)?q.s:'soft',c,{eye:q.e||'',eo:eo&&ok(eo)?eo:c,ei:ei&&ok(ei)?ei:c,mid:q.l==='own'&&pict?pict:q.l==='no'?null:'ht'})}
// The Happytap mnemonic: the small h with three tap waves in a ringed circle, traced from "Happy Tap Mmenoic" in the Canva account (DAHd7Q52LvU). Coordinates are those of that drawing.
const MNEM={x:155.4,y:115.4,w:195.4,h:208.6,cx:222.5,cy:224,r:203,ring:7.6,d:"M155.4 178H178.1V226.2C183.6 217.6 197.5 212 212.3 212C240.5 212 257 229.5 257 260V324H230.1V268C230.1 248 222.5 236.2 206.5 236.2C190.5 236.2 182.1 248 182.1 268V324H155.4ZM256.1 115.5A98.9 98.9 0 0 1 349.5 194.4A8.4 8.4 0 0 1 333.0 197.8A82.0 82.0 0 0 0 255.6 132.4A8.4 8.4 0 0 1 256.1 115.5ZM255.5 150.3A62.7 62.7 0 0 1 315.5 200.8A9.0 9.0 0 0 1 297.8 204.3A44.7 44.7 0 0 0 255.1 168.3A9.0 9.0 0 0 1 255.5 150.3ZM246.2 180.4A43.2 43.2 0 0 1 287.5 215.3A8.6 8.6 0 0 1 270.7 218.6A26.1 26.1 0 0 0 245.7 197.5A8.6 8.6 0 0 1 246.2 180.4Z"};
// tile and ink are other colours only on the finish map, where the h and its waves are raised; the thin ring and the tile stay matte there
function mnem(x,a,b,s,tile='#14160F',ink='#C3E86D'){const k=s/2/MNEM.r,uv=tile!=='#14160F';x.save();x.translate(a+s/2-MNEM.cx*k,b+s/2-MNEM.cy*k);x.scale(k,k);x.fillStyle=tile;x.beginPath();x.arc(MNEM.cx,MNEM.cy,MNEM.r,0,TAU);x.fill();
  if(!uv){x.strokeStyle=ink;x.lineWidth=MNEM.ring;x.beginPath();x.arc(MNEM.cx,MNEM.cy,191.2,0,TAU);x.stroke()}x.fillStyle=ink;x.fill(new Path2D(MNEM.d));x.restore()}
// "happytap.in" under a code: the picture is this much taller than it is wide
const CAPH=1.1;function caption(x,S,ink){x.save();x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';x.font=`800 ${Math.round(S*.078)}px Gabarito, Manrope, sans-serif`;x.fillText('happytap.in',S/2,S*1.005);x.restore()}
// o.mid puts a logo in the middle: 'ht' for the Happytap mnemonic, or a picture. The code is then made with the highest error correction (about 30 in 100
// can be missing) and the logo covers at most 8 in 100 of it, so phones still read it.
function drawQR(x,text,X,Y,S,style,ink,o={}){if(typeof qrcode!=='function')return; // the QR library did not load: leave the white tile empty
  const im=o.mid&&o.mid!=='ht'?o.mid:null,iw=im?im.naturalWidth||im.width:1,ih=im?im.naturalHeight||im.height:1,mid=o.mid&&iw&&ih;
  const q=qrcode(0,mid?'H':'M');q.addData(text);q.make();const n=q.getModuleCount(),u=S/n;x.fillStyle=ink;let mw=0,mh=0;
  if(mid){const k=im?Math.min(n*.34/iw,n*.21/ih,Math.sqrt(n*n*.05/(iw*ih))):n*.25;mw=iw*k;mh=ih*k}const inMid=(r,c)=>mid&&!im?Math.hypot(c+.5-n/2,r+.5-n/2)<mw/2+1.1:mid&&Math.abs(c+.5-n/2)<mw/2+1.05&&Math.abs(r+.5-n/2)<mh/2+1.05;
  const inEye=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7)||inMid(r,c);
  if(mid){const w=mw*u,h=mh*u,a=X+S/2-w/2,b=Y+S/2-h/2;if(o.midbg){const g=u*.8;x.fillStyle=o.midbg;x.beginPath();x.roundRect(a-g,b-g,w+2*g,h+2*g,u);x.fill()}
    if(im)x.drawImage(im,a,b,w,h);else mnem(x,a,b,w,o.tile,o.hink);x.fillStyle=ink}
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c)&&!inEye(r,c)){x.beginPath();const a=X+c*u,b=Y+r*u;
    if(style==='dots')x.arc(a+u/2,b+u/2,u*.45,0,TAU);else if(style==='soft'){const dk=(i,j)=>r+i>=0&&r+i<n&&c+j>=0&&c+j<n&&q.isDark(r+i,c+j),R=u*.5,t=dk(-1,0),bt=dk(1,0),l=dk(0,-1),ri=dk(0,1);x.roundRect(a-.2,b-.2,u+.4,u+.4,[t||l?0:R,t||ri?0:R,bt||ri?0:R,bt||l?0:R])}
    else if(style==='leaf')x.roundRect(a-.2,b-.2,u+.4,u+.4,[u*.5,0,u*.5,0]);else x.rect(a-.2,b-.2,u+.4,u+.4);x.fill()}
  // the three corners: a square ring, a rounded frame or a circle ring, with a colour for the frame and one for the dot inside
  const k=o.eye?({square:0,rounded:2,circle:3.5}[o.eye]??2):style==='square'?0:style==='dots'?3.5:2;
  for(const [r,c] of [[0,0],[0,n-7],[n-7,0]]){const a=X+c*u,b=Y+r*u;x.fillStyle=o.eo||ink;x.beginPath();x.roundRect(a,b,7*u,7*u,k*u);x.roundRect(a+u,b+u,5*u,5*u,Math.max(0,k-1)*u*.8);x.fill('evenodd');x.fillStyle=o.ei||ink;x.beginPath();x.roundRect(a+2*u,b+2*u,3*u,3*u,k*u*.43);x.fill()}}

// The back: QR code, tap mark, profile link.
// The QR code follows the person's own choice first, then the design's setting, then the plain default.
const QSPOT={bl:[58,H-58-300],bc:[W/2-150,H-58-300],br:[W-58-300,H-58-300],tl:[58,58],tc:[W/2-150,58],tr:[W-58-300,58],ml:[58,H/2-150],mc:[W/2-150,H/2-150],mr:[W-58-300,H/2-150]};
// Everything about the code on one card: s dot style, e corner shape, c pattern colour, eo corner frame, ei corner dot, bg tile colour or 'none', x y z place and size.
function qset(d,data){const o={...(d.q||{}),...(data.q||{})},rc=d.id==='redcircles',s=(data.qrOwn&&data.qr)||o.s||data.qr||(rc?'soft':'square'),c=data.qrInk||o.c||(rc?'#E60000':'#14160F');
  return{s,e:o.e||'',c,eo:o.eo||c,ei:o.ei||c,bg:o.bg||'#FFFFFF',x:o.x,y:o.y,z:o.z,p:data.qrPos||o.p||d.qrPos||''}}
// Where the tile sits, in card units: the design's own place unless the code was moved or resized. It always stays inside the card.
function qbox(d,Q,V){if(V){const q0=d.img?(/^[bmt][lcr]$/.test(Q.p||'')?Q.p:'bl'):'',s0=d.img?300:344,M=20,s=Q.z?Math.max(.33*H,Math.min(.8*H,Q.z*H)):s0,cx=Q.x!=null?Q.x*H:q0?{l:208,c:H/2,r:H-208}[q0[1]]:H/2,cy=Q.y!=null?Q.y*W:q0?{t:208,m:W/2,b:W-208}[q0[0]]:W/2-12;return{W:H,H:W,x:Math.max(M,Math.min(H-M-s,cx-s/2)),y:Math.max(M,Math.min(W-M-s,cy-s/2)),s,moved:Q.x!=null||Q.y!=null||!!Q.z}}const own=!!d.img,rc=d.id==='redcircles',s0=rc?292:own?300:344,def=rc?[634,150]:own?(QSPOT[Q.p]||QSPOT.bl):[W/2-172,H/2-190],M=20;
  const s=Q.z?Math.max(.33*H,Math.min(.8*H,Q.z*H)):s0,cx=Q.x!=null?Q.x*W:def[0]+s0/2,cy=Q.y!=null?Q.y*H:def[1]+s0/2;
  return{W,H,x:Math.max(M,Math.min(W-M-s,cx-s/2)),y:Math.max(M,Math.min(H-M-s,cy-s/2)),s,moved:Q.x!=null||Q.y!=null||!!Q.z}}
// Every printed code has the Happytap H in its middle and is raised in spot UV, whatever the card or the colours.
function qdraw(x,isM,pm,Q,B,url,off){const pad=B.s*.078;
  if(isM){x.fillStyle=pm.fx(0);x.beginPath();x.roundRect(B.x,B.y,B.s,B.s,B.s*.078);x.fill();if(!off)drawQR(x,url,B.x+pad,B.y+pad,B.s-2*pad,Q.s,pm.fx('uv'),{eye:Q.e,mid:'ht',tile:pm.fx(0),hink:pm.fx('uv')});return}
  if(Q.bg!=='none'){x.fillStyle=Q.bg;x.beginPath();x.roundRect(B.x,B.y,B.s,B.s,B.s*.078);x.fill()}
  if(!off)drawQR(x,url,B.x+pad,B.y+pad,B.s-2*pad,Q.s,Q.c,{eye:Q.e,eo:Q.eo,ei:Q.ei,mid:'ht'})}
// The artwork of the front, cut to a quarter circle in the top left and the bottom right corner. FOCUS is the liveliest part of each front, as x and y from 0 to 1.
const FOCUS={starry:[.82,.2],antenna:[.84,.3],kolam:[.72,.5],kanchi:[.9,.55],gatsby:[.86,.78],weimar:[.82,.6],highway:[.74,.5],ma:[.62,.3],hologram:[.72,.4],monogram:[.82,.5],kintsugi:[.86,.6],blueprint:[.75,.38],atomic:[.8,.45],aurora:[.8,.4],handshake:[.88,.7],grid:[.82,.42],blackout:[.82,.45]};
function corners(x,src,id,WW=W,HH=H){const [fx,fy]=FOCUS[id]||[.82,.55],K=src.width/W;for(const [cx,cy,r,turn] of [[WW,HH,262,0],[0,0,178,1]]){
  // the source square is as large as the quarter circle and stays inside the front
  const a=Math.max(0,Math.min(W-r,fx*W-r/2)),b=Math.max(0,Math.min(H-r,fy*H-r/2));x.save();x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,r,turn?0:Math.PI,turn?Math.PI/2:Math.PI*1.5);x.closePath();x.clip();
  if(turn){x.translate(r,r);x.rotate(Math.PI);x.drawImage(src,a*K,b*K,r*K,r*K,0,0,r,r)}else x.drawImage(src,a*K,b*K,r*K,r*K,WW-r,HH-r,r,r);x.restore()}}
function back(d,data,fin,w,out,map=true){const V=isV(d,data),Q=qset(d,data),B=qbox(d,Q,V),off=!!data.qrOff;const pm=new P(null,null,fin),[bg,fg]=d.back,T=target(out,w,map,V?data.vr?2:1:0,true),link=(data.url||'https://happytap.in/'+(d.demo?d.demo[0].toLowerCase():'your-name')).replace('https://','').split('?')[0];
  if(d.id==='redcircles'&&!V){for(const [cv,x,isM] of T){const col=c=>isM?pm.fx('uv'):c;
    x.fillStyle=isM?pm.fx(0):bg;x.fillRect(0,0,W,H);x.fillStyle=isM?pm.fx(0):'#FFFFFF';x.beginPath();dot(x,-25,185,501);dot(x,1024,0,150);x.fill();
    if(isM)x.fillStyle=pm.fx('uv');else{const g=x.createLinearGradient(96,0,560,0);g.addColorStop(0,'#FFE9A8');g.addColorStop(.55,'#FFC72C');g.addColorStop(1,'#F6A800');x.fillStyle=g}
    x.textAlign='left';x.textBaseline='alphabetic';x.font='500 540px Poppins, Gabarito, sans-serif';x.fillText('hi',84,530);
    qdraw(x,isM,pm,Q,B,data.url||'https://'+link,off);
    x.fillStyle=col('#FFFFFF');x.save();x.translate(672,470);x.scale(MARK,MARK);x.fill(new Path2D(LOGO.d));x.restore();fit(x,link,s=>`600 ${s}px Manrope, sans-serif`,22,300);x.fillText(link,676,568);
    x.strokeStyle=col('#E60000');x.lineWidth=2;x.lineCap=x.lineJoin='round';x.save();x.translate(924,26);x.scale(2.6,2.6);x.stroke(new Path2D(ICON.nfc));x.restore()}
    return{c:T[0][0],m:map?T[1][0]:null}}
  if(d.img){
    for(const [cv,x,isM] of T){x.fillStyle=isM?pm.fx(0):bg;x.fillRect(0,0,V?H:W,V?W:H);if(!isM&&okImg(d.img.back))try{x.drawImage(d.img.back,0,0,V?H:W,V?W:H)}catch(e){}if(isM&&okImg(d.img.maskB))try{x.drawImage(uvLayer(d.img.maskB,d.img.invB,V?H:W,V?W:H,pm),0,0)}catch(e){}
      qdraw(x,isM,pm,Q,B,data.url,off)}
    return{c:T[0][0],m:map?T[1][0]:null}}
  const a=art(d,fin,initials(data.name),w,map);
  const WW=V?H:W,HH=V?W:H,hits=(l,t,r,b)=>B.x<r+16&&B.x+B.s>l-16&&B.y<b+16&&B.y+B.s>t-16;
  for(const [cv,x,isM] of T){const src=isM?a.m:a.c;x.fillStyle=isM?pm.fx(d.id==='hologram'?'foil':0):bg;x.fillRect(0,0,WW,HH);if(d.id==='redcircles'&&V)smiles(x,[...[0,1,2,3,4,5].map(i=>[104+i*88,216]),...[0,1,2,3,4].map(i=>[104+i*109.5,836])].filter(([u,v])=>!hits(u-26,v-26,u+26,v+26)),isM?pm.fx('uv'):'#FF6A5C');else corners(x,src,d.id,WW,HH);
    qdraw(x,isM,pm,Q,B,data.url,off);x.fillStyle=x.strokeStyle=isM?pm.fx('uv'):fg;x.textBaseline='alphabetic';
    if(!hits(58,HH-112,300,HH-52)){x.save();x.translate(58,HH-110);x.scale(MARK,MARK);x.fill(new Path2D(LOGO.d));x.restore()}
    if(!hits(WW-150,46,WW-52,120)){x.beginPath();x.arc(WW-136,84,9,0,7);x.fill();x.lineWidth=7;x.lineCap='round';for(const r of [28,48,68]){x.beginPath();x.arc(WW-136,84,r,-.62,.62);x.stroke()}}
    const below=HH-(B.y+B.s)>62;if(below||B.y>62){x.textAlign='center';fit(x,link,s=>`600 ${s}px Manrope, sans-serif`,26,400);x.fillText(link,Math.max(210,Math.min(WW-210,B.x+B.s/2)),below?B.y+B.s+44:B.y-20)}}
  return{c:T[0][0],m:map?T[1][0]:null}}

// The card lying down, whichever way it is held: the 3D card and the print page are always horizontal.
const flat=(side,d,data,fin,w,out,map=true)=>(side==='back'?back:front)(d,{...data,vr:1},fin,w,out,map);
// The two ways a card can be held, as a pair of buttons. attr is added to each button, cur is the one chosen.
const WAYN={h:'Horizontal',v:'Vertical'},pick=(cur,attr='',only=['h','v'])=>only.map(k=>`<button type="button" ${attr} data-v="${k}" data-dir="${k}" aria-pressed="${k===cur}"><i class="dc ${k}" aria-hidden="true"></i>${WAYN[k]}</button>`).join('');
window.Cards={canV,isV,ways,dir:dirOf,dim:(d,data)=>dim(isV(d,data)),flat,pick,WAYN,nbox,ready:d=>d&&PICS[d.id]?PICS[d.id].ready:Promise.resolve(),plainCode,CAPH,caption,mnem,DESIGNS,PRICE,TIER,front,back,art,initials,drawQR,mk,W,H,custom,place,forget,qset,qbox:(d,data)=>qbox(d,qset(d,data),isV(d,data)),BASE:DESIGNS.length,OPEN:DESIGNS.filter(d=>!d.co).length,
// the card an order starts with: Aurora, or the first one on the website if Aurora is taken off
start(){const f=d=>!d.co&&!d.hide&&!d.gone,a=DESIGNS.findIndex(d=>d.id==='aurora'&&f(d));if(a>=0)return a;const o=window.Dash?.order?.().find(i=>f(DESIGNS[i]));return o??Math.max(0,DESIGNS.findIndex(f))}};
}
