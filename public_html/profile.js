// Draws the public profile (what people see after a tap) onto the 3D phone's screen.
{
const W=600,H=1290,C=Cards.mk(W,H),x=C.getContext('2d');
const lum=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)};
const best=bg=>lum(bg)>.3?'#14160F':'#FFFFFF';
const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const icon=(k,cx,cy,s,col,lw=2)=>{x.save();x.translate(cx-s/2,cy-s/2);x.scale(s/24,s/24);x.strokeStyle=col;x.lineWidth=lw;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(ICON[k]));x.restore()};
const cover=(im,a,b,w,h)=>{const k=Math.max(w/im.width,h/im.height),sw=w/k,sh=h/k;x.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,a,b,w,h)};
function wrap(t,cx,y,max,lh,lines){const ws=t.split(/\s+/);let l='',n=0;for(let i=0;i<ws.length;i++){const q=l?l+' '+ws[i]:ws[i];if(x.measureText(q).width>max&&l){n++;if(n===lines){x.fillText(l+'…',cx,y);return y+lh}x.fillText(l,cx,y);y+=lh;l=ws[i]}else l=q}x.fillText(l,cx,y);return y+lh}

// p: {design,name,title,company,bio,photo,cover,theme,look,focus,links:[{k,label}],products:[{name,link,photo}],videos:[{id,title}]}
// look is the theme (the layout and manner of the page); theme is its colour; tint holds the colours of single parts.
const LONG=3200,INKC='#14160F',rgb=h=>{const n=parseInt(h.slice(1,7),16);return[n>>16,n>>8&255,n&255]};
const fitN=(nm,max,size,wt,min=24)=>{let s=size;do x.font=`${wt} ${s}px Gabarito, sans-serif`;while(x.measureText(nm).width>max&&--s>min);return s};
// the banner: the person's own picture, softly darkened so the greeting reads, or one plain colour
const shade=(h,k)=>{const c=rgb(h).map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k));return `rgb(${c})`};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'';
const SLATE='#2B3648';
function banner(p,h,col,r=44){x.save();x.beginPath();x.roundRect(0,-60,W,h+60,r);x.clip();
  if(p.cover){cover(p.cover,0,0,W,h);x.fillStyle='#0F172A70';x.fillRect(0,0,W,h)}else{const g=x.createLinearGradient(0,0,W,h);g.addColorStop(0,shade(col,.1));g.addColorStop(1,shade(col,-.32));x.fillStyle=g;x.fillRect(0,0,W,h);paintPat(LK,'ban',0,h,best(col),col)}x.restore()}
function hello(t,cx,y,size,ink,al='center'){x.save();x.fillStyle=ink;x.textAlign=al;x.font=`italic 800 ${size}px Manrope, sans-serif`;x.fillText(t,cx,y);x.restore()}
// each app's own colour, dark enough to read on a white disc
const APP={phone:'#0B7A54',mail:'#2456C9',whatsapp:'#18A34A',instagram:'#C2307A',web:'#4B4FCF',upi:'#6A35B8',linkedin:'#0A66C2',maps:'#C2410C',youtube:'#E00000',facebook:'#1666D6',x:'#14160F',link:'#475569'};
// a profile button's own mark, solid so that it reads at arm's length; anything without one keeps its line icon
const glyph=(k,cx,cy,s,col)=>{if(!SOLID[k])return icon(k,cx,cy,s,col);const z=s*(k==='mail'||k==='phone'||k==='web'||k==='maps'||k==='upi'?1.08:.9);x.save();x.translate(cx-z/2,cy-z/2);x.scale(z/24,z/24);x.fillStyle=col;x.fill(new Path2D(SOLID[k]));x.restore()};
window.APPCOL=APP;window.shadeHex=shadeHex;
function face(p,cx,cy,r,fg,bg,sq){x.save();x.beginPath();sq?x.roundRect(cx-r,cy-r,2*r,2*r,r*.34):x.arc(cx,cy,r,0,7);x.clip();
  if(p.photo)cover(p.photo,cx-r,cy-r,2*r,2*r);else{x.fillStyle=fg;x.fillRect(cx-r,cy-r,2*r,2*r);x.fillStyle=bg;x.textAlign='center';x.font=`700 ${Math.round(r*.8)}px Gabarito, sans-serif`;x.fillText(Cards.initials(p.name),cx,cy+r*.29)}x.restore()}
let LK='classic',ZOOM=null; // LK: the theme being drawn. ZOOM: {k:'qr'|'share',v:0 to 1} makes one of the two small buttons grow, to show that it is there
const topBtns=(fill,ink)=>{for(const [k,cx] of [['qr',478],['share',544]]){if(ZOOM?.k===k&&ZOOM.v>0)continue;x.fillStyle=fill;x.beginPath();x.arc(cx,98,27,0,7);x.fill();icon(k,cx,98,26,ink)}};
function zoomBtn(){if(!(ZOOM?.v>0))return;const v=ZOOM.v,k=ZOOM.k,cx=(k==='qr'?478:544)-(k==='qr'?14:42)*v,cy=98+34*v,q=27+43*v;x.save();x.globalAlpha=.32*v;x.fillStyle='#0B1220';x.fillRect(0,0,W,H);x.globalAlpha=1;x.shadowColor='#0008';x.shadowBlur=26*v;x.fillStyle='#FFFFFF';x.beginPath();x.arc(cx,cy,q,0,7);x.fill();x.shadowBlur=0;x.strokeStyle='#C3E86D';x.lineWidth=7*v;x.stroke();icon(k,cx,cy,26+40*v,'#14160F',2.1);
  if(v>.55){const t=k==='qr'?'Your QR code':'Share your page';x.globalAlpha=(v-.55)/.45;x.font='800 27px Manrope, sans-serif';const w=x.measureText(t).width+44,a=Math.min(W-w-20,cx-w/2);x.fillStyle='#FFFFFF';rr(a,cy+q+16,w,54,27);x.fill();x.fillStyle='#14160F';x.textAlign='center';x.fillText(t,a+w/2,cy+q+52)}x.restore()}
// the two chat buttons under Save contact: WhatsApp when a number is given, SMS when the phone is a mobile
let CHAT=[];
const CHATS={whatsapp:['whatsapp','Chat on WhatsApp','#0F7A3D','#FFFFFF'],sms:['sms','Chat via SMS','#C3E86D','#14160F']};window.CHATCOL=CHATS;
function saveBtn(a,y,w,h,r,fill,ink){x.fillStyle=fill;rr(a,y,w,h,r);x.fill();x.textAlign='center';x.font='700 27px Manrope, sans-serif';x.fillStyle=ink;x.fillText('Save contact',a+w/2+18,y+h/2+10);icon('save',a+w/2-100,y+h/2,30,ink);y+=h;for(const [k,l,bg,fg] of CHAT){y+=12;x.fillStyle=bg;rr(a,y,w,66,33);x.fill();x.font='700 25px Manrope, sans-serif';x.fillStyle=fg;x.textAlign='center';x.fillText(l,a+w/2+20,y+42);glyph(k,a+w/2+20-x.measureText(l).width/2-30,y+33,30,fg);y+=66}return y+34}
// round buttons, four to a row. fill: one colour for all, or 'app' for each app's own colour. ink: the icon. fg: the words
function grid(L,y,fg,fill,ink){const n=L.length;L.forEach((l,i)=>{const row=i/4|0,inRow=Math.min(4,n-row*4),cx=300+((i%4)-(inRow-1)/2)*134,cy=y+42+row*132;
    const own=fill==='app';x.save();if(own){x.shadowColor='#0F172A40';x.shadowBlur=12;x.shadowOffsetY=4}x.fillStyle=own?'#FFFFFF':fill;x.beginPath();x.arc(cx,cy,own?45:43,0,7);x.fill();x.restore();
    glyph(l.k,cx,cy,own?46:40,own?APP[l.k]||APP.link:ink);x.fillStyle=fg;x.textAlign='center';let s=20,t=l.label;x.font=`600 ${s}px Manrope, sans-serif`;while(x.measureText(t).width>128&&t.length>3)t=t.slice(0,-2)+'…';x.fillText(t,cx,cy+74)});return y+Math.ceil(n/4)*132+16}
// full-width rows, or two columns of tiles when there are many
function rows(L,y,o){const two=o.two||o.two!==false&&L.length>6,cw=two?(o.w-14)/2:o.w,pad=o.pad||20;L.forEach((l,i)=>{const col=two?i%2:0,row=two?i>>1:i,a=o.x0+col*(cw+14),b=y+row*(o.h+o.gap),m=b+o.h/2;
    if(o.fill){x.fillStyle=o.fill;rr(a,b,cw,o.h,o.r);x.fill()}if(o.stroke){x.strokeStyle=o.stroke;x.lineWidth=3;rr(a+1.5,b+1.5,cw-3,o.h-3,o.r);x.stroke()}
    if(o.line&&row){x.fillStyle=o.line;x.fillRect(a,b-o.gap/2-1,cw,2)}
    const ix=a+pad+(o.dot?27:17);if(o.dot){x.fillStyle=o.dot;x.beginPath();x.arc(ix,m,27,0,7);x.fill()}glyph(l.k,ix,m,o.dot?28:34,o.ic||o.fg);
    x.fillStyle=o.fg;x.textAlign='left';x.font=`${o.wt||600} ${two?22:25}px Manrope, sans-serif`;let t=l.label;const tx=ix+(o.dot?42:32),mw=a+cw-pad-tx-(two?0:34);while(t.length>3&&x.measureText(t).width>mw)t=t.slice(0,-2)+'…';x.fillText(t,tx,m+9);
    if(!two&&!o.plain)icon('next',a+cw-pad-12,m,24,o.fg,2.2)});
  return y+Math.ceil(L.length/(two?2:1))*(o.h+o.gap)-o.gap+24}
// what a sample product or video shows until the person adds their own: a HappyTap card on lime, or a dark still with the tap waves
const pill=y=>{x.save();x.font='800 19px Manrope, sans-serif';x.fillStyle='#FFFFFF';rr(452,y+14,98,36,18);x.fill();x.fillStyle='#14160F';x.textAlign='center';x.fillText('Sample',501,y+39);x.restore()};
function sampleArt(a,b,w,h,dark){x.save();x.fillStyle=dark?'#14160F':'#C3E86D';x.fillRect(a,b,w,h);x.strokeStyle=dark?'#C3E86D':'#14160F';x.lineWidth=dark?13:11;x.globalAlpha=dark?.55:.9;for(let i=0;i<6;i++){x.beginPath();x.arc(a+w,b+h,46+i*34,Math.PI,Math.PI*1.5);x.stroke()}x.globalAlpha=1;
  if(!dark){x.translate(a+168,b+h/2+4);x.rotate(-.13);x.shadowColor='#14160F66';x.shadowBlur=18;x.shadowOffsetY=8;x.fillStyle='#14160F';rr(-104,-62,208,128,14);x.fill();x.shadowColor='transparent';x.fillStyle='#C3E86D';x.translate(-68,-18);x.scale(136/LOGO.w,136/LOGO.w);x.fill(new Path2D(LOGO.d))}
  else{x.fillStyle='#C3E86D';x.translate(a+24,b+24);x.scale(150/LOGO.w,150/LOGO.w);x.fill(new Path2D(LOGO.d))}x.restore()}
// Products come one under the other, each the full width. Videos follow as 16:9 tiles with a play button.
function prodsBox(p,y,fg,soft,M={}){M.products=y;for(const q of p.products.slice(0,6)){x.fillStyle=soft;rr(36,y,528,246,22);x.fill();x.save();rr(36,y,528,160,[22,22,0,0]);x.clip();if(q.photo)cover(q.photo,36,y,528,160);else if(q.sample)sampleArt(36,y,528,160);else{x.fillStyle=soft;x.fillRect(36,y,528,160);icon('bag',300,y+80,50,fg)}x.restore();
    x.textAlign='left';x.fillStyle=fg;let t=q.name||'Product';x.font='700 24px Manrope, sans-serif';while(t.length>3&&x.measureText(t).width>490)t=t.slice(0,-2)+'…';x.fillText(t,54,y+197);const h=hostOf(q.link);x.font='600 20px Manrope, sans-serif';x.globalAlpha=.82;x.fillText(h?'Opens '+h:q.sample?'Your photo, name and link go here':'Tap for details',54,y+227);x.globalAlpha=1;if(h)icon('next',540,y+208,26,fg,2.2);if(q.sample)pill(y);y+=262}
  M.videos=y;for(const v of (p.videos||[]).slice(0,4)){x.fillStyle='#14160F';rr(36,y,528,297,22);x.fill();const g=x.createLinearGradient(36,y,564,y+297);g.addColorStop(0,'#2B3022');g.addColorStop(1,'#14160F');x.fillStyle=g;rr(36,y,528,297,22);x.fill();if(v.sample){x.save();rr(36,y,528,297,22);x.clip();sampleArt(36,y,528,297,1);x.restore()}
    x.fillStyle='#FFFFFF';x.beginPath();x.arc(300,y+136,46,0,7);x.fill();x.fillStyle='#14160F';x.beginPath();x.moveTo(286,y+113);x.lineTo(286,y+159);x.lineTo(324,y+136);x.closePath();x.fill();
    x.fillStyle='#FFFFFF';x.textAlign='left';x.font='700 22px Manrope, sans-serif';let t=v.title||'YouTube video';while(t.length>3&&x.measureText(t).width>480)t=t.slice(0,-2)+'…';x.fillText(t,58,y+262);if(v.sample)pill(y);y+=313}
  M.end=y}
const softOf=fg=>fg==='#FFFFFF'?'#FFFFFF2E':'#14160F1C';
// where a product's link leads, in a word
const hostOf=u=>{const m=String(u||'').trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?([^\/\s?#]+\.[a-z]{2,})/i);if(!m)return '';const h=m[1].toLowerCase();return /instagram\.com|instagr\.am/.test(h)?'Instagram':/facebook\.com|fb\.(com|me)/.test(h)?'Facebook':/wa\.me|whatsapp\.com/.test(h)?'WhatsApp':/youtu/.test(h)?'YouTube':h};
const lines=(t,max)=>{let l='',n=1;for(const w of t.split(/\s+/)){const q=l?l+' '+w:w;if(x.measureText(q).width>max&&l){n++;l=w}else l=q}return n};
// The words under the photo: name, job and company, one or two lines about the person
function words(p,cx,y,o){x.textAlign=o.al||'center';x.fillStyle=o.fg;fitN(p.nm,o.w||530,o.size||52,o.wt||700);x.fillText(p.nm,cx,y);y+=42;
  if(p.role){x.fillStyle=o.sub||o.fg;x.font='600 25px Manrope, sans-serif';y=wrap(p.role,cx,y,o.w||510,33,2)}
  if(p.bio){x.fillStyle=o.fg;x.globalAlpha=.84;x.font='500 23px Manrope, sans-serif';y=wrap(p.bio,cx,y+4,o.w||490,32,2);x.globalAlpha=1}return y}
// The pattern of each theme, as shapes: d the outline, s a line's width (none: filled), c 'fg', 'acc' or a colour, a how strong.
// 'ban' is the banner (600 wide, 350 high), 'page' is one length of the page (600 by 940) that repeats downwards. The phone preview and the real page both use it.
const PAT=(()=>{const R=(x0,y0,w,h)=>`M${x0} ${y0}h${w}v${h}h${-w}Z`,ci=(a,b,q)=>`M${a-q} ${b}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z`,rings=(a,b,from,to,by,s,al,c='fg')=>{const o=[];for(let q=from;q<=to;q+=by)o.push({d:ci(a,b,q),s,a:al,c});return o};
  const dots=(x0,y0,nx,ny,g,q,al,c='fg')=>({d:Array.from({length:nx*ny},(_,i)=>ci(x0+(i%nx)*g,y0+(i/nx|0)*g,q)).join(''),a:al,c}),hex=(a,b,q)=>'M'+[0,1,2,3,4,5].map(i=>`${(a+q*Math.cos(Math.PI/6+i*Math.PI/3)).toFixed(1)} ${(b+q*Math.sin(Math.PI/6+i*Math.PI/3)).toFixed(1)}`).join('L')+'Z';
  // a wall of quarter circles, half circles and triangles
  const tiles=(cols,rows,g,x0,y0,pick)=>{const f=[[],[]];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=pick(i,j);if(k<0)continue;const a=x0+i*g,b=y0+j*g,h=g/2;f[(i+j)%2].push([`M${a} ${b}h${g}a${g} ${g} 0 0 1 ${-g} ${g}Z`,`M${a+g} ${b+g}h${-g}a${g} ${g} 0 0 1 ${g} ${-g}Z`,`M${a} ${b}L${a+g} ${b+g}H${a}Z`,`M${a} ${b+h}a${h} ${h} 0 0 1 ${g} 0Z`,ci(a+h,b+h,h*.62),`M${a} ${b}H${a+g}V${b+g}Z`][k])}return[{d:f[0].join(''),a:.2,c:'fg'},{d:f[1].join(''),a:.1,c:'fg'}]};
  const seq=(i,j)=>(i*7+j*5+i*j*3)%6,HX=[];for(let j=0;j<12;j++)for(let i=0;i<6;i++)HX.push([i*104+(j%2)*52,j*90-20]);
  return{classic:{ban:[...rings(600,0,70,420,50,15,.11),dots(36,40,6,5,24,3.4,.32)],page:[{d:'M0 60L190 250L0 440ZM600 300L380 520L600 740Z',a:.1,c:'fg'},{d:'M0 250L190 250L0 440ZM600 520H380L600 740ZM0 560L250 810L0 940Z',a:.09,c:'fg'},{d:'M600 40L470 170L600 300ZM250 810L380 940H120Z',a:.07,c:'fg'},...rings(300,900,60,150,30,6,.09)]},
  card:{ban:tiles(6,4,100,0,-25,(i,j)=>i>1&&i<4&&j===1?-1:seq(i,j)),page:[dots(30,520,4,14,26,3.4,.2,'acc'),dots(492,40,4,12,26,3.4,.2,'acc'),...rings(600,860,50,210,40,14,.12,'acc'),...rings(0,120,40,120,40,14,.1,'acc')]},
  spotlight:{ban:tiles(6,6,100,0,0,seq),page:[{d:Array.from({length:19},(_,i)=>`M${-340+i*70} 0L${600+i*70} 940M${600-i*70+340} 0L${-i*70} 940`).join(''),s:2.4,a:.13,c:'fg'},dots(5,5,9,14,70,4,.2)]},
  bold:{ban:[],page:[...rings(600,0,70,560,70,30,.1),{d:'M0 700L240 940H150L0 790ZM0 860L80 940H0ZM0 620L320 940H400L0 540Z',a:.12,c:'fg'}]},
  minimal:{ban:[],page:[...rings(600,0,60,330,30,3,.45,'acc'),...rings(0,940,40,220,30,3,.2,'acc'),{d:'M0 0H96A96 96 0 0 1 0 96Z',a:.16,c:'acc'}]},
  night:{ban:[],page:[{d:HX.map(([a,b])=>hex(a,b,60)).join(''),s:2.4,a:.3,c:'acc'},{d:HX.filter((_,i)=>[3,10,16,27,35,44,50,61,68].includes(i)).map(([a,b])=>hex(a,b,52)).join(''),a:.16,c:'acc'}]}}})();
const paintPat=(look,part,y,h,fg,acc)=>{const L=PAT[look]?.[part]||[];if(!L.length)return;x.save();x.beginPath();x.rect(0,y,W,h);x.clip();for(let k=0;k*940<h;k++){x.save();x.translate(0,y+k*940);for(const q of L){x.globalAlpha=q.a;const c=q.c==='fg'?fg:q.c==='acc'?acc:q.c,d=new Path2D(q.d);if(q.s){x.lineWidth=q.s;x.lineJoin='round';x.strokeStyle=c;x.stroke(d)}else{x.fillStyle=c;x.fill(d)}}x.restore();if(part==='ban')break}x.restore();x.globalAlpha=1};
// the same pattern as a picture for the web page
window.patUrl=(look,part,fg,acc)=>{const L=PAT[look]?.[part]||[];return L.length?`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${part==='ban'?(look==='spotlight'?600:350):940}">${L.map(q=>{const c=q.c==='fg'?fg:q.c==='acc'?acc:q.c;return `<path d="${q.d}" opacity="${q.a}" ${q.s?`fill="none" stroke="${c}" stroke-width="${q.s}"`:`fill="${c}"`}/>`}).join('')}</svg>`)}")`:'none'};
// Six themes. Each keeps to one idea: one banner or none, one kind of button, two lines of text at most.
// tint: the person's own colour for the banner, the greeting, the Save button and the two small buttons at the top.
// My card: the page takes its picture, its colours and the letter style of the name from the card the person carries.
const mix=(a,b)=>{const p=lum(a),q=lum(b);return(Math.max(p,q)+.05)/(Math.min(p,q)+.05)};
const matchArt=(d,name)=>{if(!d||!d.id)return null;try{if(d.img&&!(d.img.front&&(d.img.front.width||d.img.front.naturalWidth)))return null;return Cards.art(d,'uv',Cards.initials(name),1024,false).c}catch(e){return null}};
window.matchInk=(d,bg)=>{const fg=best(bg),a=hex(d.acc||d.stage);return{fg,acc:a&&mix(a,bg)>=2.2?a:fg,sub:hex(d.s)&&mix(d.s,bg)>=4.5&&bg===(d.back||[])[0]?d.s:fg}};
// the same card for a page on the server: a HappyTap design by its name, an uploaded one as a small picture
window.matchPack=(d,name)=>{const o={back:d.back[0],acc:hex(d.stage),art:'',artp:''};if(!d.img){o.art=d.id;return o}const c=matchArt(d,name);if(c){const q=Cards.mk(800,505);q.getContext('2d').drawImage(c,0,0,800,505);o.artp=q.toDataURL('image/jpeg',.84)}return o};
window.matchArt=matchArt;
const LOOK={
match(p,bg,fg,M,t){const d=p.design||{},k=matchInk(d,bg),A=378,im=matchArt(d,p.name);window.matchAcc=k.acc;x.fillStyle=bg;x.fillRect(0,0,W,LONG);
  x.save();x.beginPath();x.rect(0,0,W,A);x.clip();if(im)x.drawImage(im,0,0,W,A);else{x.fillStyle=t.ban||shadeHex(bg,.12);x.fillRect(0,0,W,A);paintPat('classic','ban',0,A,fg,bg)}x.restore();
  x.fillStyle=k.acc;x.fillRect(0,A,W,8);topBtns(t.top||'#0B0D08A6',t.top?best(t.top):'#FFFFFF');
  x.fillStyle=bg;x.beginPath();x.roundRect(30,A-84,188,188,52);x.fill();face(p,124,A+10,82,k.acc,best(k.acc),true);
  let y=A+164;x.textAlign='left';x.fillStyle=k.fg;let s=60;const f=d.f||'Gabarito',wt=d.w||700;do x.font=`${wt} ${s}px "${f}", Gabarito, sans-serif`;while(x.measureText(p.nm).width>528&&--s>26);x.fillText(p.nm,36,y);y+=42;
  if(p.role){x.fillStyle=k.sub;x.font='600 25px Manrope, sans-serif';y=wrap(p.role,36,y,528,33,2)}if(p.bio){x.fillStyle=k.fg;x.globalAlpha=.88;x.font='500 23px Manrope, sans-serif';y=wrap(p.bio,36,y+4,528,32,2);x.globalAlpha=1}
  if(mix('#C3E86D',bg)<1.2)CHAT=CHAT.map(c=>c[0]==='sms'?['sms',c[1],'#FFFFFF','#14160F']:c);const sv=t.save||k.acc;y=saveBtn(36,y+4,528,78,20,sv,best(sv));M.links=y;y=grid(p.L,y,k.fg,k.acc,best(k.acc));prodsBox(p,y,k.fg,softOf(k.fg),M);return[bg,k.fg]},
// Hello, the default: today's happytap.in profile. A dark banner that says hello, the photo on its edge, one page colour, buttons in their own colours
classic(p,bg,fg,M,t){const g=x.createLinearGradient(0,340,0,H);g.addColorStop(0,shade(bg,.06));g.addColorStop(1,shade(bg,-.12));x.fillStyle=g;x.fillRect(0,0,W,H);paintPat('classic','page',350,LONG-350,fg,bg);
  const ban=t.ban||(lum(bg)<.05?shadeHex(bg,.2):SLATE);banner(p,350,ban);hello("hello i'm",300,214,74,t.hi||(p.cover?'#FFFFFF':best(ban)));topBtns(t.top||'#FFFFFF38',t.top?best(t.top):p.cover?'#FFFFFF':best(ban));
  x.save();x.shadowColor='#0F172A4D';x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle=bg;x.beginPath();x.arc(300,352,106,0,7);x.fill();x.restore();const pi=lum(bg)>.6?INKC:bg;face(p,300,352,96,'#FFFFFF',pi);
  let y=words(p,300,512,{fg});const sv=t.save||'#1B2435';y=saveBtn(36,y+4,528,78,39,sv,best(sv));M.links=y;y=grid(p.L,y,fg,'app','#FFFFFF');prodsBox(p,y,fg,softOf(fg),M)},
// Light: the same page on white. The colour is in the banner and the buttons
card(p,acc,_,M,t){const pg='#FFFFFF',on=best(acc),deep=lum(acc)>.4?INKC:acc;x.fillStyle=pg;x.fillRect(0,0,W,H);paintPat('card','page',350,LONG-350,INKC,deep);const ban=t.ban||acc;banner(p,350,ban);hello("hello i'm",300,214,74,t.hi||(p.cover?'#FFFFFF':best(ban)));topBtns(t.top||'#FFFFFF38',t.top?best(t.top):p.cover?'#FFFFFF':best(ban));
  x.fillStyle=pg;x.beginPath();x.arc(300,352,106,0,7);x.fill();face(p,300,352,96,lum(acc)>.4?INKC:acc,'#FFFFFF');
  let y=words(p,300,512,{fg:INKC,sub:'#4F5566'});const sv=t.save||acc;y=saveBtn(36,y+4,528,78,39,sv,best(sv));M.links=y;y=grid(p.L,y,INKC,'#F0F2F5',deep);prodsBox(p,y,INKC,'#F0F2F5',M);return[pg,INKC]},
// Photo: the person's picture fills the top and their name sits on it
spotlight(p,bg,fg,M,t){const hp=p.photo||p.cover;paintPat('spotlight','page',600,LONG-600,fg,bg);x.save();x.beginPath();x.rect(0,0,W,600);x.clip();if(hp)cover(hp,0,0,W,600);else{const g=x.createLinearGradient(0,0,W,600);g.addColorStop(0,shade(t.ban||SLATE,.12));g.addColorStop(1,shade(t.ban||SLATE,-.3));x.fillStyle=g;x.fillRect(0,0,W,600);paintPat('spotlight','ban',0,600,'#FFFFFF',bg);x.fillStyle='#FFFFFF2B';x.textAlign='center';x.font='800 330px Gabarito, sans-serif';x.fillText(Cards.initials(p.name),300,370)}
  const g=x.createLinearGradient(0,250,0,600);g.addColorStop(0,'#0B0D0800');g.addColorStop(1,'#0B0D08E8');x.fillStyle=g;x.fillRect(0,250,W,350);x.restore();topBtns(t.top||'#0B0D0880',t.top?best(t.top):'#FFFFFF');
  hello("hello i'm",40,p.role?452:488,36,t.hi||'#FFFFFF','left');x.fillStyle='#FFFFFF';x.textAlign='left';fitN(p.nm,520,62,800);x.fillText(p.nm,40,p.role?514:552);if(p.role){x.font='600 25px Manrope, sans-serif';wrap(p.role,40,556,520,34,1)}
  let y=648;x.fillStyle=fg;if(p.bio){x.font='500 23px Manrope, sans-serif';x.globalAlpha=.88;y=wrap(p.bio,40,y,520,32,2)+8;x.globalAlpha=1}
  const sv=t.save||fg;y=saveBtn(36,y-16,528,78,39,sv,t.save?best(sv):bg);M.links=y;y=grid(p.L,y,fg,softOf(fg),fg);prodsBox(p,y,fg,softOf(fg),M)},
// Bold: a very large name on one strong colour
bold(p,bg,fg,M,t){paintPat('bold','page',0,LONG,fg,bg);topBtns(t.top||softOf(fg),t.top?best(t.top):fg);face(p,100,150,62,fg,bg);hello("hello i'm",40,284,40,t.hi||fg,'left');x.fillStyle=fg;x.textAlign='left';const ws=p.nm.split(/\s+/),ln=ws.length>1&&ws.slice(1).join(' ').length>2?[ws[0],ws.slice(1).join(' ')]:[p.nm];let s=108;for(const l of ln)s=Math.min(s,fitN(l,524,108,800,40));
  let y=300+s*.86;for(const l of ln){x.font=`800 ${s}px Gabarito, sans-serif`;x.fillText(l,36,y);y+=s*.94}y-=s*.94-50;if(p.role){x.font='700 26px Manrope, sans-serif';y=wrap(p.role,40,y,520,34,2)}
  if(p.bio){x.font='500 23px Manrope, sans-serif';x.globalAlpha=.88;y=wrap(p.bio,40,y+4,520,32,2);x.globalAlpha=1}
  const sv=t.save||fg;y=saveBtn(36,y+8,528,82,41,sv,t.save?best(sv):bg);M.links=y;y=grid(p.L,y,fg,fg,bg);prodsBox(p,y,fg,softOf(fg),M)},
// Minimal: a quiet white page and a plain list. The colour is on the button only
minimal(p,acc,_,M,t){const ink=INKC,pg='#FBFCF5';x.fillStyle=pg;x.fillRect(0,0,W,H);paintPat('minimal','page',0,LONG,ink,lum(acc)>.75?INKC:acc);topBtns(t.top||'#14160F12',t.top?best(t.top):ink);face(p,300,206,82,lum(acc)>.4?INKC:acc,'#FFFFFF');
  let y=words(p,300,350,{fg:ink,sub:'#5B6150',size:46,wt:600});const sv=t.save||acc;y=saveBtn(70,y+6,460,72,36,sv,best(sv))-6;M.links=y;y=rows(p.L,y,{fg:ink,x0:56,w:488,h:68,gap:8,r:0,line:'#E3E7D8',pad:4,two:false,plain:true});prodsBox(p,y,ink,'#14160F0F',M);return[pg,ink]},
// Night: near-black with a glow in the chosen colour
night(p,acc,_,M,t){if(lum(acc)<.09)acc=shadeHex(acc,.45);if(lum(acc)<.09)acc='#C3E86D';const bg='#0E100A',c=rgb(acc);x.fillStyle=bg;x.fillRect(0,0,W,H);const g=x.createRadialGradient(300,250,20,300,250,470);g.addColorStop(0,`rgba(${c},.42)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,W,760);paintPat('night','page',0,LONG,'#FFFFFF',acc);
  topBtns(t.top||'#FFFFFF24',t.top?best(t.top):'#FFFFFF');hello("hello i'm",300,136,46,t.hi||'#FFFFFF');face(p,300,284,98,acc,bg);
  let y=words(p,300,446,{fg:'#FFFFFF',sub:'#D5DAC8'});const sv=t.save||acc;y=saveBtn(36,y+4,528,78,39,sv,best(sv));M.links=y;y=grid(p.L,y,'#FFFFFF','#FFFFFF1C',lum(acc)<.3?'#FFFFFF':acc);prodsBox(p,y,'#FFFFFF','#FFFFFF1C',M);return[bg,'#FFFFFF']}};
// a lighter (or darker) version of a colour, as a hex code
function shadeHex(h,k){return '#'+rgb(h).map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k).toString(16).padStart(2,'0')).join('')}
window.LOOKS=[['classic','Hello'],['match','My card'],['card','Light'],['spotlight','Photo'],['bold','Bold'],['minimal','Minimal'],['night','Night']];
// one list of page colours for every place that offers them. The first is the colour today's happytap.in starts with
window.PAGECOL=[['#D92D2D','Red'],['#5B4FE0','Purple'],['#0B7A5B','Emerald'],['#1F4E9E','Blue'],['#7C3AED','Lavender'],['#0F766E','Teal'],['#C2410C','Rust'],['#F97316','Orange'],['#C3E86D','Lime'],['#1E293B','Dark']];window.PAGE0=PAGECOL[0][0];
// the four parts whose colour can be set one by one, as on today's site
window.TINTS=[['ban','Banner'],['hi','"hello i\'m"'],['save','Save contact'],['top','QR and share']];
window.lookColours=(look,theme)=>{const bg=theme,fg=best(bg);return{ban:look==='classic'?(lum(bg)<.05?shadeHex(bg,.2):SLATE):look==='card'?bg:SLATE,hi:look==='card'?best(bg):look==='bold'?fg:'#FFFFFF',save:look==='match'?(window.matchAcc||fg):look==='classic'?'#1B2435':['card','minimal','night'].includes(look)?bg:fg,top:'#FFFFFF'}};
window.drawProfile=p=>{LK=LOOK[p.look]?p.look:'classic';ZOOM=p.zoom||null;CHAT=[p.links.some(l=>l.k==='whatsapp')&&CHATS.whatsapp,p.sms!==false&&p.links.some(l=>l.k==='phone')&&CHATS.sms].filter(Boolean);const d=p.design,bg=p.theme||d.back[0],fg=best(bg),M={};
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=bg;x.fillRect(0,0,W,H);
  const q={...p,nm:p.name||'Your Name',role:[p.title,p.company].filter(Boolean).join(', '),L:p.links.filter(l=>l.k!=='whatsapp').slice(0,12)},draw=LOOK[p.look]||LOOK.classic,tn=Object.fromEntries(Object.entries(p.tint||{}).map(([k,v])=>[k,hex(v)]));let [fb,ff]=draw(q,bg,fg,M,tn)||[p.look&&p.look!=='classic'&&LOOK[p.look]?bg:shadeHex(bg,-.12),fg];
  const room0=Math.max(0,M.end-(H-110)),room=room0+(p.over||0),off=p.scroll!=null?Math.max(0,Math.min(p.scroll,room)):p.focus&&M[p.focus]!=null?Math.max(0,Math.min(M[p.focus]-150,room)):0;
  if(off>0){x.fillStyle=bg;x.fillRect(0,0,W,H);x.save();x.translate(0,-off);x.beginPath();x.rect(0,off,W,H);x.clip();x.fillStyle=fb;x.fillRect(0,off,W,H);draw(q,bg,fg,M,tn);x.restore()}C.at={products:M.products,videos:M.videos,room:room0,off};
  const c=rgb(fb),fade=x.createLinearGradient(0,H-150,0,H-78);fade.addColorStop(0,`rgba(${c},0)`);fade.addColorStop(1,`rgba(${c},1)`);x.fillStyle=fade;x.fillRect(0,H-150,W,72);
  x.textAlign='center';x.fillStyle=fb;x.fillRect(0,H-78,W,78);x.fillStyle=ff;x.globalAlpha=.8;x.save();x.translate(228,H-58);x.scale(145/LOGO.w,145/LOGO.w);x.fill(new Path2D(LOGO.d));x.restore();x.globalAlpha=1;if(p.bar&&room>0){const h=Math.max(90,(H-320)*H/(H+room)),y=150+(H-320-h)*off/room;x.globalAlpha=.55;x.fillStyle='#0B1220';rr(W-19,y-2,11,h+4,6);x.fill();x.globalAlpha=1;x.fillStyle='#FFFFFF';rr(W-17,y,7,h,4);x.fill()}zoomBtn();
  C.marks={links:((M.links||0)-off)/H,products:((M.products||0)-off)/H};return C};

// Locked screen shown before the tap.
window.drawLock=()=>{const c=Cards.mk(W,H),q=c.getContext('2d'),g=q.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2A2F22');g.addColorStop(1,'#14160F');q.fillStyle=g;q.fillRect(0,0,W,H);q.strokeStyle='#C3E86D';q.lineWidth=5;for(let i=0;i<9;i++){q.globalAlpha=.75-i*.075;q.beginPath();q.arc(300,-30,170+i*92,.25,Math.PI-.25);q.stroke()}q.globalAlpha=1;q.fillStyle='#fff';q.textAlign='center';q.font='600 150px Gabarito, sans-serif';q.fillText('10:45',300,650);q.font='600 30px Manrope, sans-serif';q.fillText('Hold the card near the top',300,722);return c};

// ---------- the colour choices, shared by the studio, the company set-up and the admin's profile editor ----------
// The page colour: ready-made ones, any colour, and one that follows the card
window.pageCols=(box,get,set,same)=>{const paint=()=>{const v=get()||'',own=v&&!PAGECOL.some(([c])=>c===v.toUpperCase());box.innerHTML=PAGECOL.map(([c,l])=>`<button type="button" data-v="${c}" style="background:${c}" aria-label="${l}" title="${l}" aria-pressed="${v.toUpperCase()===c}"></button>`).join('')+`<label class="anyc${own?' on':''}" title="Any colour"><i style="${own?'background:'+v:''}"></i><span>Any colour</span><input type="color" class="sr" value="${/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():'#d92d2d'}" aria-label="Any page colour"></label>`+(same?`<button type="button" class="chip" data-v="" aria-pressed="${!v}">${same}</button>`:'')};
  box.onclick=e=>{const b=e.target.closest('button[data-v]');if(!b)return;const v=b.dataset.v;set(v);paint();[...box.querySelectorAll('button[data-v]')].find(q=>q.dataset.v===v)?.focus()};
  box.oninput=e=>{if(e.target.type==='color'){set(e.target.value.toUpperCase());const i=box.querySelector('.anyc i');i.style.background=e.target.value;box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));box.querySelector('.anyc').classList.add('on')}};paint();return paint};
// The colour of one part at a time: the banner, "hello i'm", Save contact, and the two small buttons at the top
window.tintUI=(box,get,set)=>{const paint=()=>{const g=get(),t=g.tint||{},d=lookColours(g.look,g.theme),L=TINTS.filter(([k])=>k!=='ban'||['classic','card','spotlight'].includes(g.look)).filter(([k])=>k!=='hi'||!['minimal','match'].includes(g.look)),n=L.filter(([k])=>t[k]).length,open=box.querySelector('details')?.open;
    box.innerHTML=`<details class="tint"${open?' open':''}><summary>Change single colours${n?` <b>${n} changed</b>`:''}</summary><div class="tintg">${L.map(([k,l])=>`<div><label><i style="background:${t[k]||d[k]}"></i><span>${l}<small>${t[k]?t[k].toUpperCase():'Follows the theme'}</small></span><input type="color" class="sr" data-tint="${k}" value="${(t[k]||d[k]).toLowerCase()}" aria-label="Colour of ${l.replace(/"/g,'')}"></label>${t[k]?`<button type="button" class="chip sm" data-tx="${k}">Reset</button>`:''}</div>`).join('')}</div></details>`};
  box.oninput=e=>{const k=e.target.dataset.tint;if(!k)return;const v=e.target.value.toUpperCase();set({...(get().tint||{}),[k]:v});const l=e.target.closest('label');l.querySelector('i').style.background=v;l.querySelector('small').textContent=v};
  box.onchange=e=>{if(e.target.dataset.tint){const k=e.target.dataset.tint;paint();box.querySelector(`[data-tint="${k}"]`)?.focus()}};
  box.onclick=e=>{const k=e.target.closest('[data-tx]')?.dataset.tx;if(!k)return;const t={...(get().tint||{})};delete t[k];set(t);paint();box.querySelector(`[data-tint="${k}"]`)?.focus()};paint();return paint};
}
