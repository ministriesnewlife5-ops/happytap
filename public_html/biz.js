// Shared records and rules for selling, used by the website, the company panel and the admin panel:
// settings, orders, the cart, coupon rules, gift cards and credits, tax and invoice numbers, the profile plan,
// leads, staff roles and the change record.
// Everything is kept on this device. On the live site the same records sit in the database on the server.
{
const PRE='happytap-alt-',get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(PRE+k));return v??d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(PRE+k,JSON.stringify(v));return true}catch(e){return false}};
const DAY=864e5,YEAR=365*DAY,rs=n=>'₹'+Math.round(+n||0).toLocaleString('en-IN'),uid=p=>(p||'')+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const merge=(a,b)=>{for(const k in b||{}){const v=b[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))merge(a[k],v);else if(v!==undefined&&v!==null)a[k]=v}return a};
const fy=t=>{const d=new Date(t||Date.now()),y=d.getFullYear()-(d.getMonth()<3?1:0);return String(y).slice(2)+'-'+String(y+1).slice(2)};
const keyOf=u=>u?String(u.email||u.phone||'').trim().toLowerCase():'',sum=a=>a.reduce((x,y)=>x+y,0),low=s=>String(s||'').trim().toLowerCase();
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>ABC[b%32]).join('');
Object.assign(ICON,{"gift":"M4 8h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1zM12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5","percent":"M19 5L5 19M4 6.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M15 17.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0","undo":"M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11","cart":"M7 21a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M18 21a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12","shield":"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM9 12l2 2 4-4","receipt":"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1ZM16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 17.5v-11","calendar":"M8 2v4M16 2v4M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 10h18","lang":"M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6","pause":"M15 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1zM7 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1z","play":"M6 3L20 12 6 21 6 3z","wallet":"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4","megaphone":"M3 11l18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6","send":"M22 2l-7 20-4-9-9-4ZM22 2 11 13","settings":"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0","book":"M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z","key":"M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4ZM16 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0","history":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M12 7v5l4 2","bell":"M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0","msg":"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z","info":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M12 16v-4M12 8h.01","user":"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0","usercog":"M15 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M10 15H6a4 4 0 0 0-4 4v2M21.7 16.4l-.9-.3M15.2 13.9l-.9-.3M16.6 18.7l.3-.9M19.1 12.2l.3-.9M19.6 18.7l-.4-1M16.8 12.3l-.4-1M14.3 16.6l1-.4M20.7 13.8l1-.4","ticket":"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2ZM13 5v2M13 17v2M13 11v2","store":"M2 7l4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7","bank":"M3 22L21 22M6 18L6 11M10 18L10 11M14 18L14 11M18 18L18 11M12 2L20 7 4 7z","list":"M3 17l2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8","plug":"M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z","sliders":"M21 4L14 4M10 4L3 4M21 12L12 12M8 12L3 12M21 20L16 20M12 20L3 20M14 2L14 6M8 10L8 14M16 18L16 22","map":"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0zM15 5.764v15M9 3.236v15","house":"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z","help":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01","money":"M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2zM10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M6 12h.01M18 12h.01","news":"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8V6Z","sign":"M14.218 7.183a2.5 2.5 0 1 0-3.712-2.354c-.349 2.295-.853 12.217-5.006 12.217a1 1 0 0 1 0-5.091c4.509.03 8.516 1.676 8.516 4.221a1 1 0 0 0 .781.803l2.429.015a1 1 0 0 0 1.006-1v-.4a.5.5 0 0 1 .838-.368L21 17M3 21h18","heart":"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z","flag":"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22L4 15","coins":"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17M7 21l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9M2 16l6 6M13.1 9a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0M3 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0","pkgok":"M16 16l2 2 4-4M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14M7.5 4.27l9 5.15M3.29 7L12 12 20.71 7M12 22L12 12","pkgx":"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14M7.5 4.27l9 5.15M3.29 7L12 12 20.71 7M12 22L12 12M17 13l5 5m-5 0 5-5","clipboard":"M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01","route":"M3 19a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15M15 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0","target":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0","dash":"M4 3h5a1 1 0 0 1 1 1v7a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1zM15 3h5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1zM15 12h5a1 1 0 0 1 1 1v7a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1zM4 16h5a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1z","trend":"M22 7L13.5 15.5 8.5 10.5 2 17M16 7L22 7 22 13","type":"M4 7L4 4 20 4 20 7M9 20L15 20M12 4L12 20","palette":"M13 6.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0M17 10.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0M8 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0M6 12.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z","boxes":"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42ZM7 16.5l-4.74-2.85M7 16.5l5-3M7 16.5v5.17M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3ZM17 16.5l-5-3M17 16.5l4.74-2.85M17 16.5v5.17M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8ZM12 8 7.26 5.15M12 8l4.74-2.85M12 13.5V8","barcode":"M3 5v14M8 5v14M12 5v14M17 5v14M21 5v14","tags":"M15 5l6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19M9.586 5.586A2 2 0 0 0 8.172 5H3a1 1 0 0 0-1 1v5.172a2 2 0 0 0 .586 1.414L8.29 18.29a2.426 2.426 0 0 0 3.42 0l3.58-3.58a2.426 2.426 0 0 0 0-3.42zM6 9.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0","at":"M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8","pen":"M12 20h9M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"});
// the preview can look ahead in time, to show what a customer sees when the free days or the year run out
let skew=0;const now=()=>Date.now()+skew;

// the languages a customer can ask to be spoken to in: the courier desk and the support team see it on the order
window.LANG5=[['English','English'],['Tamil','தமிழ் (Tamil)'],['Hindi','हिन्दी (Hindi)'],['Telugu','తెలుగు (Telugu)'],['Malayalam','മലയാളം (Malayalam)']];
// ---------- settings ----------
const CFG=merge({
 near:{on:false,url:''},addons:{free:7,book:{on:true,price:999},team:{on:true,price:1999}},plan:{price:350,free:30,wipe:90,grace:7},
 fees:{design:499,replace:250,again:249,rounds:2},
 tax:{incl:true,state:'Tamil Nadu',hsn:'85235290',inv:{prefix:'HT/'+fy()+'/',next:1},cn:{prefix:'CN/'+fy()+'/',next:1}},
 ship:{was:99,free:0,local:0,state:0,rest:0,remote:0,pins:'600'},
 refer:{on:true,friend:100,you:100},
 gift:{on:true,amounts:[500,1000,2000],months:12},
 auth:{phone:false},
 note:{wa:{order:true,printing:false,shipped:true,delivered:true},sms:{order:false,printing:false,shipped:false,delivered:false},low:{on:true,to:'hello@happytap.in'}},
 cart:{h1:1,h2:24,code:''},
 limits:{}
},get('biz',{}));
// the free days went from 7 to 30 on 25 Dec 2026: a browser that still holds the old number moves with it, once
if(!CFG.plan.v30){if(+CFG.plan.free===7)CFG.plan.free=30;CFG.plan.v30=1}
// 26 Dec 2026: a friend's code is worth 100, not 50, and the cards have a suggested HSN code. Settings saved before that move with it, once.
if(!CFG.refer.v100){if(+CFG.refer.friend===50&&+CFG.refer.you===50)CFG.refer.friend=CFG.refer.you=100;CFG.refer.v100=1}
if(!CFG.tax.h1){if(!CFG.tax.hsn)CFG.tax.hsn='85235290';CFG.tax.h1=1}
const keep=()=>set('biz',CFG);
// bill details saved before the names were settled give way to them
window.billFix=b=>{b={...b};if(/^happy ?tap$/i.test(b.legal||'')){delete b.legal;delete b.trade}if(!b.addr)delete b.addr;return b};
const seller=()=>({legal:'Red Circles',trade:'',addr:'1/1 First Street Extension, Nandanam, Chennai 600035, Tamil Nadu',gstin:'',rate:18,...(window.BIZINFO||{}),...billFix(get('bill',{}))});

// ---------- tax ----------
// A price is what the buyer sees. With "prices include GST" on, the tax is inside it; otherwise it is added at checkout.
const taxOf=(amount,rate)=>{const r=+rate||0;if(CFG.tax.incl){const t=amount/(1+r/100);return{taxable:t,tax:amount-t}}return{taxable:amount,tax:amount*r/100}};
const sameState=s=>!s||low(s)===low(CFG.tax.state);
const REMOTE=['assam','arunachal pradesh','manipur','meghalaya','mizoram','nagaland','tripura','sikkim','jammu and kashmir','ladakh','andaman and nicobar islands','lakshadweep'];
const zoneOf=(pin,state)=>{const p=String(pin||'');if(!/^\d{6}$/.test(p))return '';const st=state||(window.Auto?Auto.pin(p).state:'');
  if(String(CFG.ship.pins||'').split(/[\s,]+/).filter(Boolean).some(x=>p.startsWith(x)))return 'local';if(REMOTE.includes(low(st)))return 'remote';return sameState(st)&&st?'state':'rest'};
const ZONES={local:'Chennai',state:'Rest of Tamil Nadu',rest:'Rest of India',remote:'North-East, Jammu and Kashmir, Ladakh and the islands'};
const shipFee=(pin,state,amount)=>{const z=zoneOf(pin,state);if(!z)return 0;if(+CFG.ship.free>0&&amount>=+CFG.ship.free)return 0;return Math.max(0,+CFG.ship[z]||0)};
// free delivery, with the usual courier charge crossed out beside it (Admin, Delivery)
const shipNote=()=>{const w=+CFG.ship.was||0;return w>0?`<s class="was"><span class="sr">Usual charge </span>${rs(w)}</s> Free`:'Free'};
const goods=l=>['card','more','prod','replace'].includes(l.k);

// With the server, codes are not in the page: one that is typed is looked up once.
const asked={},ask=code=>{if(!window.SRV||SRV.staff||asked[code]||code.length<4)return;asked[code]=1;const r=SRV.now('code',{code});if(r.coupon)Shop.store().coupons[code]=r.coupon;if(r.ref)CR.ref[code]=r.ref;if(r.gift)CR.gift[code]=r.gift};
// ---------- coupon rules ----------
// A code is kept with the products: {pct|amt, type, min, cap, scope, limit, per, from, to, first, on, used, users}
const coupons=()=>window.Shop?Shop.store().coupons:{};
const SCOPE={all:'Everything',cards:'Cards only',products:'Products only',plan:'The yearly profile plan only'};
const inScope=(l,s)=>l.k!=='gift'&&l.k!=='ship'&&(s==='cards'?['card','more','replace','design'].includes(l.k):s==='products'?l.k==='prod':s==='plan'?l.k==='plan':true);
const dayEnd=d=>{const t=Date.parse(d);return isNaN(t)?0:t+DAY-1};
function checkCoupon(code,ctx={}){code=String(code||'').trim().toUpperCase();if(!code)return{ok:false,off:0,msg:''};ask(code);const c=coupons()[code];
  if(!c||!c.on)return{ok:false,off:0,msg:'That code is not valid.'};const t=now(),lines=ctx.lines||[],who=keyOf(ctx.who),scope=c.scope||'all';
  if(c.from&&t<Date.parse(c.from))return{ok:false,off:0,msg:`That code starts on ${new Date(c.from).toLocaleDateString('en-IN',{day:'numeric',month:'long'})}.`};
  if(c.to&&t>dayEnd(c.to))return{ok:false,off:0,msg:'That code has ended.'};
  const base=sum(lines.filter(l=>inScope(l,scope)).map(l=>l.qty*l.price)),all=sum(lines.filter(l=>l.k!=='gift'&&l.k!=='ship').map(l=>l.qty*l.price));
  if(base<=0)return{ok:false,off:0,msg:scope==='all'?'Add something to your order first.':`That code works on ${SCOPE[scope].toLowerCase().replace(' only','')} only.`};
  if(+c.min&&all<+c.min)return{ok:false,off:0,msg:`Add ${rs(c.min-all)} more to use this code.`};
  if(+c.limit&&(+c.used||0)>=+c.limit)return{ok:false,off:0,msg:'That code has been used up.'};
  if(+c.per&&who&&((c.users||{})[who]||0)>=+c.per)return{ok:false,off:0,msg:'You have already used this code.'};
  if(c.first&&who&&ORD.some(o=>keyOf(o.who)===who&&o.st!=='cancelled'))return{ok:false,off:0,msg:'That code is for a first order.'};
  let off=c.type==='amt'?Math.min(+c.amt||0,base):Math.round(base*(+c.pct||0)/100);if(+c.cap)off=Math.min(off,+c.cap);
  return{ok:off>0,off,code,c,label:c.type==='amt'?`${rs(c.amt)} off`:`${+c.pct}% off`,msg:c.type==='amt'?`${rs(off)} off applied.`:`${+c.pct}% off applied.`}}
const couponText=c=>{const b=[c.type==='amt'?`${rs(c.amt)} off`:`${+c.pct||0}% off`];if(c.scope&&c.scope!=='all')b.push(SCOPE[c.scope].toLowerCase());if(+c.min)b.push(`orders of ${rs(c.min)} or more`);if(+c.cap)b.push(`at most ${rs(c.cap)} off`);if(c.first)b.push('first order');return b.join(', ')};

// ---------- gift cards, referral codes and credit ----------
const CR=merge({gift:{},ref:{},wallet:{}},get('credits',{})),keepCR=()=>set('credits',CR);
const giftOf=code=>{if(code)ask(String(code).trim().toUpperCase());const g=CR.gift[String(code||'').trim().toUpperCase()];if(!g||!g.on)return null;if(g.exp&&now()>g.exp)return null;return g};
const giftLeft=code=>{const g=giftOf(code);return g?Math.max(0,+g.left||0):0};
const giftNew=(amt,o={})=>{const code='HTG-'+rnd(4)+'-'+rnd(4);CR.gift[code]={amt:+amt,left:+amt,at:now(),exp:now()+(+CFG.gift.months||12)*30.5*DAY,on:true,from:o.from||'',by:o.by||'',to:o.to||'',note:o.note||'',log:[]};keepCR();return code};
const wallet=who=>{const k=typeof who==='string'?who:keyOf(who);return k&&CR.wallet[k]?Math.max(0,+CR.wallet[k].bal||0):0};
const walletAdd=(who,amt,why,ref)=>{const k=typeof who==='string'?who:keyOf(who);if(!k||!amt)return;const w=CR.wallet[k]=CR.wallet[k]||{bal:0,log:[]};w.bal=Math.max(0,(+w.bal||0)+amt);w.log.unshift({at:now(),amt,why,ref:ref||''});w.log=w.log.slice(0,40);keepCR()};
// one referral code for each customer, made the first time it is asked for
const refCode=u=>{const k=keyOf(u);if(!k)return '';let c=Object.keys(CR.ref).find(x=>CR.ref[x].who===k);if(!c){const base=(String(u.name||'').trim().split(/\s+/)[0]||'FRIEND').toUpperCase().replace(/[^A-Z]/g,'').slice(0,8)||'FRIEND';do c=base+'-'+rnd(4);while(CR.ref[c]);CR.ref[c]={who:k,name:u.name||'',at:now(),uses:[]};keepCR()}return c};
const refOf=code=>{if(code)ask(String(code).trim().toUpperCase());return CR.ref[String(code||'').trim().toUpperCase()]||null};
function checkRef(code,ctx={}){code=String(code||'').trim().toUpperCase();const r=refOf(code),who=keyOf(ctx.who);if(!CFG.refer.on||!r)return{ok:false,off:0,msg:'That referral code is not valid.'};
  if(who&&r.who===who)return{ok:false,off:0,msg:'That is your own code. Share it with a friend.'};if(who&&ORD.some(o=>keyOf(o.who)===who&&o.st!=='cancelled'))return{ok:false,off:0,msg:'A referral code works on a first order only.'};
  const base=sum((ctx.lines||[]).filter(l=>l.k!=='gift'&&l.k!=='ship').map(l=>l.qty*l.price));if(base<=0)return{ok:false,off:0,msg:'Add something to your order first.'};
  const off=Math.min(+CFG.refer.friend||0,base);return{ok:off>0,off,code,ref:true,label:`${rs(off)} off, from ${r.name?r.name.split(/\s+/)[0]:'a friend'}`,msg:`${rs(off)} off applied, from ${r.name?r.name.split(/\s+/)[0]:'your friend'}'s code.`}}

// ---------- customer groups and their price lists ----------
// A group takes a share off cards and off products for its members, without a code. A coupon and a price list do not add up: the larger one is used.
const GRP=merge({list:[],of:{},note:{}},get('groups',{})),keepG=()=>set('groups',GRP);
const groupOf=who=>{const k=typeof who==='string'?who:keyOf(who),id=k&&GRP.of[k];return id?GRP.list.find(g=>g.id===id&&g.on!==false)||null:null};
const groupCut=(lines,who)=>{const g=groupOf(who);if(!g)return null;const off=Math.round(sum(lines.filter(l=>['card','more','replace'].includes(l.k)).map(l=>l.qty*l.price))*(+g.cards||0)/100+sum(lines.filter(l=>l.k==='prod').map(l=>l.qty*l.price))*(+g.products||0)/100);
  return off>0?{ok:true,off,group:g.id,label:`${g.name} price list`,msg:`${g.name} prices applied.`}:null};

// ---------- what an order comes to ----------
// lines: [{k,id,name,qty,price,gst,hsn,meta}]. o: {code, gift, wallet, who, pin, state}
// an add-on product (ap: its price with other things, sp: on its own) costs less when it travels with something else; the server works it out the same way
const soloFix=L=>{const card=L.some(l=>['card','replace'].includes(l.k)),other=card||L.some(l=>l.k==='more'||(l.k==='prod'&&!l.sp));L.forEach(l=>{if(l.sp&&l.ap)l.price=(l.k==='plan'?card:other)?l.ap:l.sp});return L}; // the second profile year is cheaper only with a card
function totals(lines,o={}){soloFix(lines);const sub=sum(lines.map(l=>l.qty*l.price));let cp=null,cut=0;
  if(o.code){cp=refOf(o.code)?checkRef(o.code,{lines,who:o.who}):checkCoupon(o.code,{lines,who:o.who});if(cp.ok)cut=cp.off}
  const gc=groupCut(lines,o.who);if(gc&&gc.off>cut){cp=gc;cut=gc.off}
  const ship=lines.some(goods)?shipFee(o.pin,o.state,sub-cut):0;let add=0;
  if(!CFG.tax.incl){const dis=sum(lines.filter(l=>l.k!=='gift').map(l=>l.qty*l.price))||1;add=sum(lines.filter(l=>l.k!=='gift').map(l=>{const g=l.qty*l.price;return (g-cut*g/dis)*(l.gst==null?18:+l.gst)/100}))+ship*.18}
  let due=Math.round(sub-cut+ship+add),gift=0,wal=0;if(o.gift){gift=Math.min(giftLeft(o.gift),due);due-=gift}if(o.wallet&&o.who){wal=Math.min(wallet(o.who),due);due-=wal}
  return{sub,cut,cp,ship,add:Math.round(add),gift,wallet:wal,total:Math.max(0,due)}}
// the tax inside one order, line by line, for the invoice and the GST report
function taxRows(o){const L=o.lines.filter(l=>l.k!=='gift'),dis=sum(L.map(l=>l.qty*l.price))||1,intra=sameState(o.ship&&o.ship.state),rows=L.map(l=>{const g=l.qty*l.price,net=g-(o.cut||0)*g/dis,r=l.gst==null?18:+l.gst,t=taxOf(net,r);return{name:l.name,hsn:l.hsn||CFG.tax.hsn||'',qty:l.qty,rate:r,taxable:t.taxable,tax:t.tax}});
  if(o.shipFee){const t=taxOf(o.shipFee,18);rows.push({name:'Delivery',hsn:'9968',qty:1,rate:18,taxable:t.taxable,tax:t.tax})}
  for(const r of rows){r.cgst=intra?r.tax/2:0;r.sgst=intra?r.tax/2:0;r.igst=intra?0:r.tax}return{rows,intra,taxable:sum(rows.map(r=>r.taxable)),cgst:sum(rows.map(r=>r.cgst)),sgst:sum(rows.map(r=>r.sgst)),igst:sum(rows.map(r=>r.igst)),tax:sum(rows.map(r=>r.tax))}}
const SEQ=()=>get('seq',{o:70000});
const nextNo=()=>{const s=SEQ();s.o=(+s.o||70000)+1+Math.floor(Math.random()*3);set('seq',s);return 'HT'+s.o};
const series=k=>{const s=CFG.tax[k],no=s.prefix+String(s.next).padStart(4,'0');s.next=(+s.next||1)+1;keep();return no};

// ---------- orders ----------
// One list for everything sold on the website or typed in by hand: cards, products, gift cards, the yearly plan,
// replacement cards and design work. (The 800 sample card orders and the company orders keep their own lists.)
let ORD=get('orders2',[]);const keepO=()=>set('orders2',ORD);
const KIND={card:'Card',shop:'Products',mixed:'Card and products',gift:'Gift card',plan:'Profile plan',replace:'Replacement card',design:'Design work',addon:'Add-on',manual:'Typed in by hand'};
const kindOf=L=>{const c=L.some(l=>l.k==='card'),p=L.some(l=>l.k==='prod');return c&&p?'mixed':c?'card':p?'shop':L.some(l=>l.k==='replace')?'replace':L.some(l=>l.k==='gift')?'gift':L.some(l=>l.k==='plan')?'plan':L.some(l=>l.k==='addon')?'addon':L.some(l=>l.k==='design')?'design':'shop'};
const PAYM={test:'Test payment',online:'Paid online',upi:'UPI',cash:'Cash',bank:'Bank transfer',credit:'On credit',cod:'Cash on delivery',gift:'Gift card or credit',free:'No charge'};
const hooks={placed:[],changed:[]};
function place(o){if(window.SRV&&SRV.rec){const r=SRV.rec;SRV.rec=null;if(!ORD.some(x=>x.no===r.no))ORD.unshift(r);keepO();for(const l of r.lines)for(const c of l.meta.codes||[])CR.gift[c]={amt:l.price,left:l.price,at:r.at,exp:r.at+(+CFG.gift.months||12)*30.5*DAY,on:true,log:[]};if(o.cart)cartDone(o.cart,r.no);hooks.placed.forEach(f=>{try{f(r)}catch(e){}});return r}
  const no=o.no||nextNo(),at=o.at||now(),L=o.lines.map(l=>({k:l.k,id:l.id||'',name:l.name,qty:+l.qty||1,price:+l.price||0,gst:l.gst==null?18:+l.gst,hsn:l.hsn||'',...(l.v?{v:l.v,vn:l.vn||''}:{}),meta:l.meta||{}}));
  const r={no,at,kind:o.kind||kindOf(L),who:{name:'',phone:'',email:'',...(o.who||{})},ship:{name:'',phone:'',addr:'',city:'',state:'',pin:'',...(o.ship||{})},gstin:o.gstin||'',lines:L,code:o.code||'',cut:+o.cut||0,shipFee:+o.shipFee||0,add:+o.add||0,gift:o.gift&&o.giftAmt?{code:o.gift,amt:+o.giftAmt}:null,wallet:+o.wallet||0,total:+o.total||0,
    pay:{mode:'test',id:'',at,ok:true,...(o.pay||{})},src:o.src||'site',note:o.note||'',st:'placed',by:o.by||'',...(o.group?{group:o.group}:{}),...(o.offers?{offers:true}:{})};
  if(r.pay.ok&&r.pay.mode!=='credit'&&r.pay.mode!=='cod')r.inv={no:series('inv'),at};
  ORD.unshift(r);ORD=ORD.slice(0,window.SRV?5000:400);keepO();
  stockMove(r,-1);if(r.code){const c=coupons()[r.code];if(c){c.used=(+c.used||0)+1;const k=keyOf(r.who);if(k){c.users=c.users||{};c.users[k]=(c.users[k]||0)+1}window.Shop&&Shop.keep()}
    const rf=refOf(r.code);if(rf&&r.pay.ok){rf.uses.push({at,who:keyOf(r.who),no});walletAdd(rf.who,+CFG.refer.you||0,'A friend used your code',no);keepCR()}}
  if(r.gift){const g=CR.gift[r.gift.code];if(g){g.left=Math.max(0,g.left-r.gift.amt);g.log.unshift({at,no,amt:r.gift.amt});keepCR()}}
  if(r.wallet)walletAdd(r.who,-r.wallet,'Used on an order',no);
  for(const l of L)if(l.k==='gift'&&r.pay.ok){l.meta.codes=[];for(let i=0;i<l.qty;i++)l.meta.codes.push(giftNew(l.price,{from:no,by:r.who.name,to:l.meta.to||'',note:l.meta.note||''}));keepO()}
  if(o.cart)cartDone(o.cart,no);hooks.placed.forEach(f=>{try{f(r)}catch(e){}});return r}
const order=no=>ORD.find(o=>o.no===no)||null;
// the alert when a counted product falls to its reorder level (on the live site this is an email from the server)
const lowAlert=(name,left,low)=>{if(CFG.note.low.on&&window.Mail&&Mail.TPL.low_stock)Mail.send('low_stock',CFG.note.low.to,{name,left,low},{quiet:true})};
// stock: goes down when an order is paid, comes back when it is cancelled or returned to stock
function stockMove(r,dir,only){if(!window.Shop)return;const s=Shop.store(),all=Shop.all(true),log=(p,d,left,why)=>{s.log.unshift({at:now(),id:p.id,name:p.name,delta:d,left,why,note:'Order '+r.no});s.log=s.log.slice(0,200)};let cards=0,ch=false;
  const one=(id,n,v)=>{const p=all.find(q=>q.id===id);if(!p)return;if(p.bundle&&p.bundle.length){p.bundle.forEach(b=>one(b.id,n*(+b.qty||1)));return}
    const m=p.built?(s.meta[p.id]=s.meta[p.id]||{}):s.items.find(q=>q.id===p.id);if(!m)return;
    if(v&&Array.isArray(m.vars)){const x=m.vars.find(q=>q.id===v);if(x&&x.stock!=null&&x.stock!==''){x.stock=Math.max(0,(+x.stock||0)+dir*n);ch=true}}
    if(p.track){const was=p.stock,left=Math.max(0,p.stock+dir*n);m.stock=p.stock=left;m.track=true;log(p,dir*n,left,dir<0?'sold':'back');ch=true;if(dir<0&&was>p.low&&left<=p.low)lowAlert(p.name,left,p.low)}};
  for(const l of r.lines){if(only&&!only.includes(l))continue;if(l.k==='prod')one(l.id,l.qty,l.v);if(['card','more','replace'].includes(l.k))cards+=l.qty}
  if(cards&&s.blank&&s.blank.stock!=null&&s.blank.stock!==''){const was=+s.blank.stock,lw=s.blank.low==null?48:+s.blank.low,left=Math.max(0,was+dir*cards);s.blank.stock=left;if(dir<0&&was>lw&&left<=lw)lowAlert('Blank NFC cards',left,lw);log({id:'blank',name:'Blank NFC cards'},dir*cards,left,dir<0?'sold':'back');ch=true}
  if(ch){Shop.keep();Shop.tiles&&Shop.tiles()}}
// a card order in the shape the print runs and the parcels use
const ZONE=p=>['600','560','500','400','110','700','411','380'].includes(String(p||'').slice(0,3))?'Metro':'Rest of India';
const cardShape=(r,n)=>{const at=l=>{const i=l&&l.id&&l.id!=='replace'&&window.Cards?Cards.DESIGNS.findIndex(d=>d.id===l.id):-1;return i<0?+(l?.meta?.d)||0:i};const c=r.lines.find(l=>l.k==='card'||l.k==='replace');if(!c)return null;const m=c.meta||{},qty=sum(r.lines.filter(l=>['card','more','replace'].includes(l.k)).map(l=>l.qty)),ex=r.lines.filter(l=>l.k==='prod').map(l=>`${l.name}${l.vn?' ('+l.vn+')':''} x ${l.qty}`).join(', ');
  return{id:r.no,n,paid:r.pay.at||r.at,late:r.pay.at||r.at,pay:r.pay.id||PAYM[r.pay.mode]||'',name:m.name||r.who.name,title:m.title||'',company:m.company||'',d:at(c),logo:m.logo||'',url:m.url||'',fin:'uv',qty,phone:String(r.ship.phone||r.who.phone||'').replace(/\D/g,'').slice(-10),email:r.who.email,addr:r.ship.addr,city:r.ship.city,state:r.ship.state,pin:r.ship.pin,zone:ZONE(r.ship.pin),hold:'',step:0,own:true,biz:true,extra:ex,ver:+m.ver||1,lang:r.ship.lang||'',q:m.q||null,np:m.np||null,dir:m.dir==='v'?'v':'h'}};
const cardOrders=skip=>ORD.filter(r=>r.no!==skip&&r.st!=='cancelled'&&r.pay.ok&&r.lines.some(l=>l.k==='card'||l.k==='replace')).reverse();
// a products-only order as a parcel
const shopParcels=()=>ORD.filter(r=>r.st!=='cancelled'&&r.pay.ok&&!r.lines.some(l=>l.k==='card'||l.k==='replace')&&r.lines.some(l=>l.k==='prod')).reverse().map((r,i)=>({id:r.no,n:5000+i,paid:r.at,pay:r.pay.id||PAYM[r.pay.mode]||'',name:r.ship.name||r.who.name,title:'',company:'',d:0,qty:sum(r.lines.filter(l=>l.k==='prod').map(l=>l.qty)),phone:String(r.ship.phone||r.who.phone||'').replace(/\D/g,'').slice(-10),email:r.who.email,addr:r.ship.addr,city:r.ship.city,state:r.ship.state,pin:r.ship.pin,zone:ZONE(r.ship.pin),hold:'',shop:true,lang:r.ship.lang||'',total:r.total,items:r.lines.filter(l=>l.k==='prod').map(l=>`${l.name}${l.vn?' ('+l.vn+')':''} x ${l.qty}`).join(', ')}));

// ---------- the cart ----------
let CART=merge({id:uid('c'),items:[],code:'',gift:'',wallet:false},get('cart',{}));const keepCart=()=>{set('cart',CART);hooks.changed.forEach(f=>{try{f()}catch(e){}})};
const Cart={get items(){return CART.items},get state(){return CART},count:()=>sum(CART.items.map(i=>i.qty)),
  add(it){const same=CART.items.find(i=>i.k===it.k&&i.id===it.id&&(i.v||'')===(it.v||'')&&JSON.stringify(i.meta||{})===JSON.stringify(it.meta||{}));
    if(same)same.qty=Math.min(same.max||500,same.qty+(+it.qty||1));else CART.items.push({k:'prod',qty:1,gst:18,meta:{},...it,qty:Math.max(1,+it.qty||1)});keepCart()},
  qty(i,n){const it=CART.items[i];if(!it)return;it.qty=Math.max(1,Math.min(it.max||500,n));keepCart()},drop(i){CART.items.splice(i,1);keepCart()},
  set(o){Object.assign(CART,o);keepCart()},clear(){CART={id:uid('c'),items:[],code:'',gift:'',wallet:false};keepCart()}};
// carts that were started and not paid for, for the admin's reminders
let ABN=get('carts',[]);const keepA=()=>set('carts',ABN.slice(0,120));
function cartSeen(stage,who,lines,total){if(!lines.length||!keyOf(who))return;let a=ABN.find(x=>x.id===CART.id);if(!a){a={id:CART.id,at:now(),rem:[],done:''};ABN.unshift(a)}
  Object.assign(a,{upd:now(),stage,who:{name:who.name||'',phone:who.phone||'',email:who.email||''},lines:lines.map(l=>({name:l.name,qty:l.qty,price:l.price})),total});keepA()}
function cartDone(id,no){const a=ABN.find(x=>x.id===id);if(a){a.done=no;a.upd=now();keepA()}}

// ---------- the profile plan ----------
// Free for the first days, then a yearly price. A card carries the first year. Nothing is for life.
const OWN=merge({profiles:[],active:'main',link:{url:'',label:''},card:{paused:0,repl:[],off:[]},plan:{start:0,until:0,kind:'',hist:[]},
  lang:{on:['en'],t:{}},lead:{on:true,email:true,company:true,note:true},enq:{on:false},appt:{on:false,link:'',days:[1,2,3,4,5,6],from:'10:00',to:'18:00'},
  book:{on:false,word:'appt',auto:true,gap:0,ahead:30,notice:2,adv:0,ask:false,info:'',week:[0,1,2,3,4,5,6].map(i=>({on:i>0,from:'10:00',to:'18:00',bf:'13:00',bt:'14:00'})),off:[],svc:[],staff:[]},
  follow:{on:false,ch:'whatsapp',text:'Hi {name}, good to meet you. Here is my card again: {link}'},sample:false,codes:[]},get('own',{}));
const keepOwn=()=>set('own',OWN);
// a free profile that is not kept is locked after the free days and deleted for good some days later (life.php does it, with the same rule)
const wipeAt=p=>p.start&&p.kind==='trial'?Math.max(p.start+(+CFG.plan.wipe||90)*DAY,p.until+14*DAY):0,keepNote=()=>`A free profile that is not kept is locked after ${+CFG.plan.free} days and deleted for good after ${+CFG.plan.wipe||90} days.`;
function planOf(p){p=p||OWN.plan;const t=now();if(!p.start)return{state:'none',left:0,until:0};const left=Math.ceil((p.until-t)/DAY);
  if(t<=p.until)return{state:p.kind==='trial'?'trial':'active',left,until:p.until,kind:p.kind,gone:wipeAt(p)};if(p.kind!=='trial'&&t<=p.until+(+CFG.plan.grace||0)*DAY)return{state:'grace',left,until:p.until,kind:p.kind,ends:p.until+CFG.plan.grace*DAY};return{state:'expired',left,until:p.until,kind:p.kind,gone:wipeAt(p)}}
const planStart=(kind,ref)=>{if(window.SRV&&SRV.slug!==undefined&&SRV.user&&kind==='trial')return;const p=OWN.plan,t=now();if(kind==='trial'){if(p.start)return;p.start=t;p.until=t+(+CFG.plan.free||30)*DAY;p.kind='trial'}
  else{if(!p.start)p.start=t;p.until=(p.kind==='trial'?t:Math.max(p.until||0,t))+YEAR;p.kind=kind}p.hist.unshift({at:t,kind,until:p.until,ref:ref||''});p.hist=p.hist.slice(0,20);keepOwn()};

// ---------- leads ----------
let LEADS=get('leads',[]);const keepL=()=>set('leads',LEADS.slice(0,500));
const lead=l=>{const r={id:uid('l'),at:now(),kind:'lead',src:'link',prof:'main',name:'',phone:'',email:'',co:'',note:'',seen:false,...l};LEADS.unshift(r);keepL();return r};

// ---------- staff, roles and the change record ----------
const ROLES={owner:['Owner','Everything, including staff, bank details and connections.','*'],
 manager:['Manager','Every page except staff accounts and connections.',['over','stats','reports','allorders','orders','corp','returns','carts','design','runs','chips','ship','codes','batches','cards','shop','coupons','gifts','plans','ratings','customers','accts','users','logins','home','content','guides','mail','msgs','camp','bill','gst','delivery','backup']],
 operations:['Printing and shipping','Orders waiting, print runs, chips, card stock, packing, labels, couriers and proof of delivery. No prices or revenue.',['over','orders','runs','chips','ship','batches']],
 production:['Printing only','Orders waiting, print runs, chips, card stock, activation codes and design requests. No prices or revenue.',['over','orders','runs','chips','batches','design','codes']],
 dispatch:['Shipping only','Orders waiting, packing, labels, couriers and proof of delivery. No prices or revenue.',['over','orders','ship']],
 support:['Support','Orders, customers, returns, ratings and design requests.',['over','allorders','orders','corp','returns','carts','customers','users','logins','ratings','design']],
 accounts:['Accounts','Bills, GST, refunds, reports and renewals.',['over','reports','allorders','orders','corp','returns','bill','gst','customers','plans','gifts']],
 content:['Content','Website text, articles, cards, products and emails. No orders or revenue.',['stats','cards','shop','coupons','ratings','home','content','guides','mail','camp']]};
const STAFF=merge({me:'s1',list:[{id:'s1',name:'Balamohan',email:'',role:'owner',on:true,at:0}]},get('staff',{})),keepSt=()=>set('staff',STAFF);
const me=()=>STAFF.list.find(s=>s.id===STAFF.me&&s.on)||STAFF.list.find(s=>s.role==='owner')||STAFF.list[0];
const can=page=>{const r=ROLES[me().role]||ROLES.owner;return r[2]==='*'||r[2].includes(page)};
let AUD=get('audit',[]);
const audit=(what,ref,detail)=>{const m=me();AUD.unshift({at:Date.now(),who:m.name,role:m.role,what,ref:ref||'',detail:detail||''});AUD=AUD.slice(0,600);set('audit',AUD)};

window.Biz={wipeAt,keepNote,get,set,rs,uid,rnd,DAY,YEAR,fy,keyOf,sum,now,skew:d=>{skew=(+d||0)*DAY},CFG,keep,seller,merge,
  taxOf,taxRows,sameState,zoneOf,ZONES,shipFee,shipNote,goods,coupons,checkCoupon,couponText,SCOPE,checkRef,totals,series,nextNo,
  CR,keepCR,giftOf,giftLeft,giftNew,wallet,walletAdd,refCode,refOf,
  get orders(){return ORD},keepO,place,order,KIND,PAYM,kindOf,stockMove,cardShape,cardOrders,shopParcels,hooks,
  Cart,get carts(){return ABN},keepA,cartSeen,cartDone,
  OWN,keepOwn,planOf,planStart,get leads(){return LEADS},set leads(v){LEADS=v;keepL()},keepL,lead,
  GRP,keepG,groupOf,groupCut,
  ROLES,STAFF,keepSt,me,can,get log(){return AUD},audit};
}
// every way YouTube writes a video's address: watch, Share (youtu.be), Shorts, live, embed, Studio, in any letter case, also inside another link
window.ytS=u=>{let s=String(u||'').trim().replace(/&amp;/gi,'&');if(/%2f/i.test(s))try{s=decodeURIComponent(s)}catch(e){}return s};
window.ytId=u=>(ytS(u).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\/?\?(?:[^#\s]*&)?v=|watch\/|shorts\/|embed\/(?!videoseries)|live\/|video\/|vi?\/|e\/))([\w-]{11})(?![\w-])/i)||[])[1]||'';
