// More products on the same tap: a review stand and review card that open the Google review page, a keychain and a phone tag
// that open the profile. Each one is set up in a small sheet and sent as an order on WhatsApp, like the card.
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const INK='#14160F',LIME='#C3E86D',GOLD='#FFC72C';
const COLS=[[INK,'Black'],['#FFFFFF','White'],[LIME,'Lime']];
const P=[{id:'stand',name:'Review stand',line:'Sits on the counter. One tap opens your Google review page.',kind:'review'},
  {id:'rcard',name:'Review card',line:'For your staff to hold out at the door or the billing desk.',kind:'review'},
  {id:'key',name:'Keychain',line:'Your profile on your keys. It taps just like the card.',kind:'profile'},
  {id:'dot',name:'Phone tag',line:'A thin tag for the back of your phone. Tap phone to phone.',kind:'profile'}];
const st={id:'stand',col:INK,biz:'',link:'',shape:'round',qty:1,dest:'google',v:''};
// What HappyTap sets on its own desk: a price for each product, which products are on the site, and the coupon codes.
const KEY='happytap-alt-shop',rs=n=>'₹'+Number(n).toLocaleString('en-IN');let SET=null;
const DEF={stand:['HT-STAND','Review products'],rcard:['HT-RCARD','Review products'],key:['HT-KEY','Tap accessories'],dot:['HT-TAG','Tap accessories']};
const store=()=>{if(SET)return SET;SET={price:{},off:{},coupons:{WELCOME10:{pct:10,on:true}},meta:{},items:[],gone:{},order:[],log:[],blank:{}};try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o==='object'){for(const k of ['price','off','meta','gone','blank'])if(o[k]&&typeof o[k]==='object')Object.assign(SET[k],o[k]);for(const k of ['items','order','log'])if(Array.isArray(o[k]))SET[k]=o[k];if(o.coupons&&typeof o.coupons==='object')SET.coupons=o.coupons}}catch(e){}return SET};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(SET));return true}catch(e){return false}};
// every product as the website and the admin panel see it: HappyTap's four, then the ones added in the admin panel
const all=every=>{const s=store(),L=[...P.filter(p=>!s.gone[p.id]).map(p=>{const m=s.meta[p.id]||{};return{...p,built:true,vars:[],bundle:[],name:m.name||p.name,line:m.line||p.line,desc:m.desc||'',cat:m.cat||DEF[p.id][1],sku:m.sku||DEF[p.id][0],price:+s.price[p.id]||0,mrp:+m.mrp||0,track:!!m.track,stock:+m.stock||0,low:m.low==null?5:+m.low,gst:m.gst==null?18:+m.gst,hsn:m.hsn||'',wt:+m.wt||0,imgs:[],buy:'',on:!s.off[p.id]}}),
    ...s.items.map(it=>({kind:'other',line:'',desc:'',cat:'',sku:'',mrp:0,track:false,stock:0,low:5,gst:18,hsn:'',wt:0,imgs:[],buy:'',vars:[],bundle:[],...it,built:false,price:+it.price||0,on:it.on!==false}))],o=s.order,at=id=>{const i=o.indexOf(id);return i<0?1e6:i};
  L.sort((a,b)=>at(a.id)-at(b.id));return every?L:L.filter(p=>p.on)};
// '' when stock is not counted, else out, low or ok
const state=p=>!p.track?'':p.stock<=0?'out':p.stock<=p.low?'low':'ok';
const pct=code=>{const c=store().coupons[String(code||'').trim().toUpperCase()];return c&&c.on?+c.pct||0:0};
const lum=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)},on=c=>lum(c)>.4?INK:'#FFFFFF';
const star=(x,cx,cy,r)=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fill()};
const nfc=(x,cx,cy,s,col)=>{x.save();x.translate(cx-s/2,cy-s/2);x.scale(s/24,s/24);x.strokeStyle=col;x.lineWidth=2;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(ICON.nfc));x.restore()};
const fit=(x,t,f,size,max)=>{let s=size;do x.font=f(s);while(x.measureText(t).width>max&&--s>12);return s};
const DEST={google:['Google reviews','Review us','on Google','g.page/r/…/review',/^(https?:\/\/)?([\w-]+\.)*(g\.page|goo\.gl|google\.[a-z.]+)\//i,true,'In your Google Business Profile choose "Ask for reviews" and copy the link.'],
 trip:['Tripadvisor reviews','Review us','on Tripadvisor','tripadvisor.in/UserReview-…',/^(https?:\/\/)?([\w-]+\.)*tripadvisor\.[a-z.]+\//i,true,'On your Tripadvisor listing choose "Write a review" and copy that page\'s address.'],
 fb:['Facebook reviews','Review us','on Facebook','facebook.com/yourpage/reviews',/^(https?:\/\/)?([\w-]+\.)*(facebook\.com|fb\.com|fb\.me)\//i,true,'Open the Reviews tab of your Facebook page and copy its address.'],
 insta:['Instagram follow','Follow us','on Instagram','instagram.com/yourpage',/^(https?:\/\/)?([\w-]+\.)*(instagram\.com|instagr\.am)\//i,false,'Copy the address of your Instagram page.'],
 yt:['YouTube subscribe','Subscribe','on YouTube','youtube.com/@yourchannel',/^(https?:\/\/)?([\w-]+\.)*(youtube\.com|youtu\.be)\//i,false,'Copy the address of your YouTube channel.'],
 link:['Any other page','Tap here','to open our page','yourshop.com/offers',/^(https?:\/\/)?[^\s./]+\.[^\s]{2,}$/i,false,'Paste the address of the page the tap should open.']};
const destLink=(d,v)=>{v=String(v||'').trim();const D=DEST[d]||DEST.google;return D[4].test(v)?(/^https?:/i.test(v)?v:'https://'+v):''},rvLink=v=>destLink(st.dest,v);
// what the tap opens
const opens=o=>o.kind==='review'?(destLink(o.dest||'google',o.link)||'https://'+(DEST[o.dest||'google'][3]).replace('…','your-business')):(window.HT&&HT.url&&(window.SRV?.slug||HT.S.f.name)?HT.url():window.HT?'https://happytap.in/'+Auto.slug(HT.S.f.name||'your-name'):'https://happytap.in/your-name');
function draw(c,id,o){const x=c.getContext('2d'),W=c.width,H=c.height,k=W/600,DS=DEST[o.dest||'google']||DEST.google;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,600,450);const col=o.col,fg=on(col),biz=o.biz||'Your business',edge=col==='#FFFFFF'?'#D9DDCC':null;
  const shadow=(a,b,w,h)=>{x.save();x.fillStyle='#14160F26';x.beginPath();x.ellipse(a,b,w,h,0,0,7);x.fill();x.restore()};
  const body=(a,b,w,h,r)=>{x.save();x.shadowColor='#14160F3D';x.shadowBlur=26;x.shadowOffsetY=12;x.fillStyle=col;x.beginPath();x.roundRect(a,b,w,h,r);x.fill();x.restore();if(edge){x.strokeStyle=edge;x.lineWidth=2;x.beginPath();x.roundRect(a,b,w,h,r);x.stroke()}};
  if(id==='stand'){shadow(300,418,150,16);x.fillStyle=col===INK?'#2A2E22':'#C9CEBB';x.beginPath();x.roundRect(196,392,208,26,10);x.fill();body(170,30,260,372,26);
    x.fillStyle=GOLD;if(DS[5])for(let i=0;i<5;i++)star(x,228+i*36,84,15);x.fillStyle=fg;x.textAlign='center';x.font='800 34px Gabarito, sans-serif';x.fillText(DS[1],300,DS[5]?146:126);x.font='600 20px Manrope, sans-serif';x.fillText(DS[2],300,DS[5]?174:156);
    x.fillStyle='#FFFFFF';x.beginPath();x.roundRect(232,192,136,136,14);x.fill();Cards.drawQR(x,opens(o),244,204,112,'square',INK);
    x.fillStyle=fg;fit(x,biz,s=>`700 ${s}px Manrope, sans-serif`,19,220);x.fillText(biz,300,356);nfc(x,262,382,22,fg);x.font='600 15px Manrope, sans-serif';x.textAlign='left';x.fillText('Tap or scan',280,387)}
  if(id==='rcard'){shadow(300,372,190,14);body(70,96,460,262,24);x.fillStyle=GOLD;if(DS[5])for(let i=0;i<5;i++)star(x,118+i*34,150,14);x.fillStyle=fg;x.textAlign='left';x.font='800 38px Gabarito, sans-serif';x.fillText(DS[1],104,214);x.font='600 21px Manrope, sans-serif';x.fillText(DS[2],104,244);
    fit(x,biz,s=>`700 ${s}px Manrope, sans-serif`,19,230);x.fillText(biz,104,300);nfc(x,116,326,22,fg);x.font='600 15px Manrope, sans-serif';x.fillText('Tap or scan',134,331);
    x.fillStyle='#FFFFFF';x.beginPath();x.roundRect(362,156,140,140,14);x.fill();Cards.drawQR(x,opens(o),374,168,116,'square',INK)}
  if(id==='key'){x.strokeStyle='#9AA08A';x.lineWidth=7;x.beginPath();x.arc(300,70,34,0,7);x.stroke();x.lineWidth=5;x.beginPath();x.arc(300,118,13,0,7);x.stroke();shadow(300,408,110,12);
    if(o.shape==='round'){x.save();x.shadowColor='#14160F3D';x.shadowBlur=26;x.shadowOffsetY=12;x.fillStyle=col;x.beginPath();x.arc(300,262,128,0,7);x.fill();x.restore();if(edge){x.strokeStyle=edge;x.lineWidth=2;x.beginPath();x.arc(300,262,128,0,7);x.stroke()}}else body(176,136,248,252,46);
    x.fillStyle=col===INK?'#0B0C09':'#14160F2B';x.beginPath();x.arc(300,o.shape==='round'?158:160,9,0,7);x.fill();
    const ini=(window.Cards?Cards.initials(window.HT?HT.S.f.name:''):'')||'HT';x.fillStyle=fg;x.textAlign='center';x.font='800 86px Gabarito, sans-serif';x.fillText(ini,300,292);nfc(x,300,336,30,fg)}
  if(id==='dot'){shadow(300,424,120,12);x.fillStyle='#3A3E33';x.beginPath();x.roundRect(196,20,208,400,34);x.fill();x.fillStyle='#22251C';x.beginPath();x.roundRect(212,36,84,84,22);x.fill();x.fillStyle='#0B0C09';x.beginPath();x.arc(236,60,13,0,7);x.arc(272,60,13,0,7);x.arc(236,96,13,0,7);x.fill();
    x.save();x.shadowColor='#0000004D';x.shadowBlur=14;x.shadowOffsetY=5;x.fillStyle=col;x.beginPath();x.arc(300,282,62,0,7);x.fill();x.restore();nfc(x,300,274,42,fg);x.fillStyle=fg;x.textAlign='center';x.font='700 15px Manrope, sans-serif';x.fillText('Happytap',300,318)}}
const prod=()=>all(true).find(p=>p.id===st.id)||all(true)[0];
// a product without a photo: its first letter on a soft tile
function blank(c,p){const x=c.getContext('2d'),W=c.width,H=c.height;x.setTransform(1,0,0,1,0,0);x.fillStyle='#E9EDDC';x.fillRect(0,0,W,H);x.fillStyle='#14160F';x.textAlign='center';x.textBaseline='middle';x.font=`800 ${Math.round(H*.42)}px Gabarito, sans-serif`;x.fillText((p.name||'?').trim()[0].toUpperCase(),W/2,H/2+H*.02);x.textBaseline='alphabetic'}
const saleOf=p=>p.mrp>p.price&&p.price?Math.round((1-p.price/p.mrp)*100):0,least=p=>Math.min(p.price||Infinity,...(p.vars||[]).map(v=>+v.price||Infinity));
const tag=p=>{const s=state(p);return s==='out'?'<u class="pbad">Out of stock</u>':s==='low'?`<u class="plow">Only ${p.stock} left</u>`:saleOf(p)>=5?`<u class="psale">On sale, ${saleOf(p)}% off</u>`:''},cost=p=>p.price?`<em>${(p.vars||[]).some(v=>+v.price&&+v.price!==p.price)?'From ':''}${rs(least(p))}${p.mrp>p.price?` <s><span class="sr">was </span>${rs(p.mrp)}</s>`:''}</em>`:'';
function tiles(){const g=$('shopGrid');if(!g)return;const L=all().filter(p=>!p.hide),sig=JSON.stringify(L.map(p=>[p.id,p.name,p.line,p.price,p.mrp,state(p),p.stock,(p.imgs[0]||'').length,(p.vars||[]).map(v=>v.price).join(),(p.bundle||[]).length]));
  if(g.dataset.sig!==sig){g.dataset.sig=sig;g.innerHTML=L.map(p=>`<button type="button" class="ptile" data-p="${p.id}">${p.imgs[0]?`<img src="${p.imgs[0]}" alt="">`:'<canvas width="600" height="450" aria-hidden="true"></canvas>'}<b>${esc(p.name)}</b><span>${esc(p.line)}</span>${cost(p)}${tag(p)}<i>${ic('next')}${p.built?'Set it up':'See it'}</i></button>`).join('');const sec=document.getElementById('shop');if(sec)sec.hidden=!L.length}
  [...g.children].forEach(b=>{const c=b.querySelector('canvas');if(!c)return;const p=L.find(q=>q.id===b.dataset.p);if(!p)return;if(p.built){const i=P.findIndex(q=>q.id===p.id);draw(c,p.id,{...p,col:[INK,LIME,INK,LIME][i],biz:'',link:'',shape:'round'})}else blank(c,p)})}
// ---------- the product sheet ----------
const vOf=p=>(p.vars||[]).find(v=>v.id===st.v)||null,priceOf=p=>{const v=vOf(p);return v&&+v.price?+v.price:p.price};
const vStock=v=>v&&v.stock!=null&&v.stock!==''?+v.stock:null;
// a pack is in stock while every product in it is
const packLeft=p=>{let n=Infinity;for(const b of p.bundle||[]){const q=all(true).find(z=>z.id===b.id);if(q&&q.track)n=Math.min(n,Math.floor(q.stock/(+b.qty||1)))}return n};
const outOf=p=>state(p)==='out'||vStock(vOf(p))===0||packLeft(p)<1;
const lim=p=>{const L=(window.Biz&&Biz.CFG.limits[p.id])||{},vs=vStock(vOf(p)),stk=Math.min(vs==null?Infinity:vs,p.track?p.stock:Infinity,packLeft(p)),max=Math.max(1,Math.min(+L.max||500,stk===Infinity?500:stk));return{min:Math.min(max,Math.max(1,+L.min||1)),max}};
const priceRow=p=>{const pr=priceOf(p),s=state(p),out=outOf(p),sale=saleOf(p);return `<p class="pprice">${pr?`<b>${rs(pr)}</b>${p.mrp>pr?` <s><span class="sr">was </span>${rs(p.mrp)}</s>`:''}${sale>=5&&pr===p.price?` <span class="st sale">${ic('tag')}On sale, ${sale}% off</span>`:''}`:'<b>Price on WhatsApp</b>'}${out?`<span class="st fix">${ic('alert')}Out of stock</span>`:s==='low'?`<span class="st fix">${ic('clock')}Only ${p.stock} left</span>`:s==='ok'?`<span class="st ok">${ic('check')}In stock</span>`:''}</p>${+p.solo>pr&&pr?`<p class="cap">${rs(pr)} with a card or another product. Ordered on its own it is ${rs(p.solo)}, as it travels in a parcel of its own.</p>`:''}`};
const qtyRow=p=>{const L=lim(p);st.qty=Math.min(L.max,Math.max(L.min,st.qty));return `<div class="sum" style="margin-top:12px"><div style="align-items:center"><span>How many${L.min>1?` (${L.min} or more)`:''}</span><span class="qty"><button type="button" data-q="-1" aria-label="One less"${st.qty<=L.min?' disabled':''}>${ic('minus')}</button><output aria-live="polite">${st.qty}</output><button type="button" data-q="1" aria-label="One more"${st.qty>=L.max?' disabled':''}>${ic('plus')}</button></span></div><div id="shTot" hidden></div></div>`};
// with a price the product goes into the cart and is paid for with everything else; without one it is ordered on WhatsApp
const acts=p=>{const out=outOf(p),pr=priceOf(p);return `<p class="said" id="shSaid" role="status" hidden></p><div class="acts" style="justify-content:flex-start;margin-top:14px">${out?`<a class="btn" id="shWa" target="_blank" rel="noopener">Tell me when it is back</a>`:p.buy?`<a class="btn" id="shBuy" href="${esc(p.buy)}" target="_blank" rel="noopener">Buy it</a><a class="btn line" id="shWa" target="_blank" rel="noopener">Ask on WhatsApp</a>`:pr&&window.Biz?`<button type="button" class="btn" id="shAdd">${ic('cart')}Add to cart</button><a class="btn line" id="shWa" target="_blank" rel="noopener">Ask on WhatsApp</a>`:`<a class="btn" id="shWa" target="_blank" rel="noopener">Order on WhatsApp</a>`}</div>
  <p class="note">${out?'':p.buy?'Buy it opens the seller page. Nothing is charged here.':pr&&window.Biz?'It is paid for in the cart, together with your card and anything else you add.':'The price is confirmed on WhatsApp, and nothing is charged here.'}</p>`};
// a product added in the admin panel: its photos, what it is, the price and what is left
function sheet2(p){if(st.v&&!vOf(p))st.v='';if(!st.v&&(p.vars||[]).length)st.v=(p.vars.find(v=>vStock(v)!==0)||p.vars[0]).id;st.im=Math.min(st.im||0,Math.max(0,p.imgs.length-1));$('shopName').textContent=p.name;
  const pack=(p.bundle||[]).map(b=>{const q=all(true).find(z=>z.id===b.id);return q?`${esc(q.name)}${+b.qty>1?' × '+b.qty:''}`:''}).filter(Boolean);
  $('shopBody').innerHTML=`${p.imgs.length?`<img class="shoppic" id="shopImg" src="${p.imgs[st.im]}" alt="${esc(p.name)}">${p.imgs.length>1?`<div class="pthumbs" role="group" aria-label="Photos of ${esc(p.name)}">${p.imgs.map((u,i)=>`<button type="button" data-im="${i}" aria-pressed="${i===st.im}" aria-label="Photo ${i+1}"><img src="${u}" alt=""></button>`).join('')}</div>`:''}`:'<canvas id="shopPic" width="900" height="675" class="shoppic" aria-hidden="true"></canvas>'}
  ${p.line?`<p class="cap">${esc(p.line)}</p>`:''}${p.desc?`<p class="pdesc">${esc(p.desc).replace(/\n/g,'<br>')}</p>`:''}${pack.length?`<p class="note pack">${ic('boxes')}<span><b>In this pack:</b> ${pack.join(', ')}.</span></p>`:''}
  ${(p.vars||[]).length?`<h3>Choose one</h3><div class="chips" id="shVar" role="group" aria-label="Which one">${p.vars.map(v=>`<button type="button" class="chip" data-var="${esc(v.id)}" aria-pressed="${v.id===st.v}"${vStock(v)===0?' disabled':''}>${esc(v.name)}${+v.price&&+v.price!==p.price?' '+rs(v.price):''}${vStock(v)===0?' (out)':''}</button>`).join('')}</div>`:''}
  ${priceRow(p)}${outOf(p)?'':qtyRow(p)}${acts(p)}`;
  const c=$('shopPic');if(c)blank(c,p);paint()}
function sheet(){const p=prod();if(!p.built)return sheet2(p);const rv=p.kind==='review',D=DEST[st.dest]||DEST.google,ok=!rv||!st.link.trim()||!!rvLink(st.link);$('shopName').textContent=p.name;
  $('shopBody').innerHTML=`<canvas id="shopPic" width="900" height="675" class="shoppic" role="img" aria-label="${esc(p.name)} preview"></canvas><p class="cap">${esc(p.line)}</p>
  ${rv?`<label class="f"><span class="lab">What should a tap open?</span><select class="t" id="shDest">${Object.entries(DEST).map(([k,d])=>`<option value="${k}"${k===st.dest?' selected':''}>${d[0]}</option>`).join('')}</select></label>
  <label class="f"><span class="lab">Business name</span><input class="t" id="shBiz" value="${esc(st.biz)}" autocomplete="organization" autocapitalize="words" placeholder="As it should be printed"></label>
  <label class="f${ok?'':' bad'}"><span class="lab">Your link</span><input class="t" id="shLink" value="${esc(st.link)}" inputmode="url" autocapitalize="none" autocomplete="off" placeholder="${esc(D[3])}"><span class="err">${ic('alert')}<span id="shLinkErr">That does not look like a ${esc(D[0].split(' ')[0])} link.</span></span></label><p class="note" id="shHint">${esc(D[6])} We write that link into the chip and the QR code, so a tap opens the page directly.</p>`
  :`<p class="note">${ic('nfc')}Opens your Happytap profile: <b>${esc(opens(p).replace('https://',''))}</b>. Change the profile and every tag follows.</p>`}
  ${p.id==='key'?`<h3>Shape</h3><div class="seg" id="shShape" role="group" aria-label="Shape">${[['round','Round'],['square','Square']].map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${st.shape===v}">${l}</button>`).join('')}</div>`:''}
  <h3>Colour</h3><div class="sw" id="shCol" role="group" aria-label="Colour">${COLS.map(([v,l])=>`<button type="button" data-v="${v}" style="background:${v}" aria-label="${l}" title="${l}" aria-pressed="${st.col===v}"></button>`).join('')}</div>
  ${p.price||state(p)?priceRow(p):''}${outOf(p)?'':qtyRow(p)}${acts(p)}`;
  paint()}
const colName=()=>COLS.find(c=>c[0]===st.col)[1];
function paint(){const p=prod(),pr=priceOf(p),tot=$('shTot'),out=outOf(p),wa=t=>'https://wa.me/919047904705?text='+encodeURIComponent(t);if(p.built)draw($('shopPic'),p.id,{...p,...st});
  if(tot){tot.hidden=!pr;if(pr)tot.innerHTML=`<span>Total${st.qty>1?`, ${st.qty} at ${rs(pr)} each`:''}</span><span>${rs(pr*st.qty)}</span>`}
  const w=$('shWa');if(!w)return;const v=vOf(p);if(out){w.href=wa(`Hi HappyTap, please tell me when this is back in stock: ${p.name}${v?' ('+v.name+')':''}${p.sku?` (${p.sku})`:''}`);return}
  w.href=wa(`Hi HappyTap, I would like to order: ${p.name}${v?' ('+v.name+')':''}${p.sku?` (${p.sku})`:''}\nQuantity: ${st.qty}${pr?`\nTotal: ${rs(pr*st.qty)}`:''}${p.built?`\nColour: ${colName()}${p.id==='key'?'\nShape: '+st.shape:''}${p.kind==='review'?`\nBusiness name: ${st.biz||'(to be shared)'}\nOpens: ${DEST[st.dest][0]}\nLink: ${rvLink(st.link)||'(to be shared)'}`:`\nOpens: ${opens(p)}`}`:''}`)}
function addToCart(){const p=prod(),v=vOf(p),L=lim(p);if(outOf(p)||!priceOf(p))return;
  if(p.built&&p.kind==='review'&&st.link.trim()&&!rvLink(st.link)){$('shLink').closest('.f').classList.add('bad');$('shLink').focus();return}
  Biz.Cart.add({k:'prod',id:p.id,name:p.name,qty:st.qty,price:priceOf(p),gst:p.gst,hsn:p.hsn,max:L.max,...(+p.solo>priceOf(p)?{ap:priceOf(p),sp:+p.solo}:{}),...(v?{v:v.id,vn:v.name}:{}),meta:p.built?{colour:colName(),...(p.id==='key'?{shape:st.shape}:{}),...(p.kind==='review'?{business:st.biz.trim(),opens:DEST[st.dest][0],link:rvLink(st.link)}:{opens:'Profile',link:opens(p)})}:{}});
  const n=Biz.Cart.count(),y=$('shSaid');y.hidden=false;y.innerHTML=`${ic('check')}<span>Added. ${n} ${n===1?'item':'items'} in your cart. <button type="button" class="lk" id="shCart">Open the cart</button></span>`}
function open(id){st.id=id;st.qty=1;st.im=0;st.v='';if(!st.biz&&window.HT)st.biz=HT.S.f.company||'';sheet();const g=$('shopD');if(!g.open)g.showModal?g.showModal():g.setAttribute('open','');g.scrollTop=0}
$('shopGrid').onclick=e=>{const b=e.target.closest('[data-p]');if(b)open(b.dataset.p)};
$('shopClose').innerHTML=ic('close');$('shopClose').onclick=()=>$('shopD').close();$('shopD').onclick=e=>{if(e.target===$('shopD'))$('shopD').close()};
$('shopBody').addEventListener('input',e=>{if(e.target.id==='shBiz'){st.biz=e.target.value;paint()}if(e.target.id==='shLink'){st.link=e.target.value;e.target.closest('.f').classList.toggle('bad',!!st.link.trim()&&!rvLink(st.link));paint()}});
$('shopBody').addEventListener('change',e=>{if(e.target.id==='shDest'){st.dest=e.target.value;sheet();$('shDest').focus()}});
$('shopBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.im!=null){st.im=+b.dataset.im;sheet();return}
  if(b.dataset.var){st.v=b.dataset.var;st.qty=1;sheet();document.querySelector(`[data-var="${CSS.escape(st.v)}"]`)?.focus();return}
  if(b.id==='shAdd'){addToCart();return}if(b.id==='shCart'){$('shopD').close();window.Shopcart?.open();return}
  if(b.dataset.q){const p=prod(),L=lim(p);st.qty=Math.min(L.max,Math.max(L.min,st.qty+ +b.dataset.q));b.parentNode.querySelector('output').textContent=st.qty;b.parentNode.querySelector('[data-q="1"]').disabled=st.qty>=L.max;b.parentNode.querySelector('[data-q="-1"]').disabled=st.qty<=L.min;paint();return}
  const box=b.parentNode;if(box.id==='shCol'){st.col=b.dataset.v}else if(box.id==='shShape'){st.shape=b.dataset.v}else return;[...box.children].forEach(q=>q.setAttribute('aria-pressed',q===b));paint()});
// ---------- people also add: two or three small things that go well with what is in the order ----------
// Rules for now, never ticked for the customer. Once there are enough orders, what people actually bought together can replace them.
const WHY={easel:'Stands your card up on a desk or a counter.','std-review':'Customers tap it to leave you a Google review.','desk-kit':'A Google review card on a mini easel, ready for your counter.',fast:'Your card goes to print within a day, not when the run fills.',key:'Your profile on your keys, for when the card is not on you.',dot:'A thin tag on your phone. Tap phone to phone.'};
const upOk=id=>{const p=all().find(q=>q.id===id);return p&&p.price&&!outOf(p)?p:null};
function ups(L,o={}){const has=id=>L.some(l=>l.id===id),card=o.card||L.some(l=>['card','replace'].includes(l.k)),rv=['rcard','stand','std-review','desk-kit','shop-pack'].some(has),out=[];
  const add=id=>{if(out.length>=(o.max||3)||has(id)||out.some(u=>u.id===id))return;const p=upOk(id);if(p)out.push({id,name:p.name,why:WHY[id]||p.line||'',price:p.price,img:p.imgs[0]||''})};
  if((card||rv)&&!has('desk-kit')&&!has('shop-pack'))add('easel');
  if(card&&!rv)add(has('easel')?'std-review':'desk-kit');
  if(has('stand')&&!has('shop-pack'))add('std-review');
  if(card&&o.fast!==false)add('fast');
  if(!card&&!rv){add('key');add('dot')}
  return out}
const upsHtml=(U,title)=>U.length?`<div class="ups"><h3>${esc(title||'People who order this also add')}</h3><ul>${U.map(u=>`<li>${u.img?`<img src="${u.img}" alt="">`:'<i></i>'}<span><b>${esc(u.name)}</b><small>${esc(u.why)}</small></span><button type="button" class="chip sm" data-up="${esc(u.id)}">${ic('plus')}Add, ${rs(u.price)}</button></li>`).join('')}</ul></div>`:'';
function addUp(id){const p=upOk(id);if(!p||!window.Biz)return false;Biz.Cart.add({k:'prod',id:p.id,name:p.name,qty:1,price:p.price,gst:p.gst,hsn:p.hsn,max:id==='fast'?1:Math.max(1,p.track?p.stock:50),...(+p.solo>p.price?{ap:p.price,sp:+p.solo}:{}),meta:{}});return true}
if(!document.getElementById('upsCss')){const y=document.createElement('style');y.id='upsCss';y.textContent='.ups{margin-top:14px;border:1px solid #D9DDCC;border-radius:14px;padding:12px 14px;background:#F7F9EF}.ups h3{margin:0 0 8px;font-size:15px}.ups ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}.ups li{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center}.ups li img,.ups li i{width:44px;height:44px;border-radius:10px;object-fit:cover;background:#E9EDDC;display:block}.ups li span{display:grid;gap:2px;min-width:0}.ups li small{color:#5B6150;font-size:13px;line-height:1.3}@media(max-width:420px){.ups li{grid-template-columns:36px 1fr}.ups li button{grid-column:2;justify-self:start}.ups li img,.ups li i{width:36px;height:36px}}';document.head.append(y)}
window.Shop={tiles,draw,open,P,store,keep,pct,all,state,blank,DEST,destLink,st,ups,upsHtml,addUp};
if(document.fonts?.ready)document.fonts.ready.then(tiles);tiles();
}
