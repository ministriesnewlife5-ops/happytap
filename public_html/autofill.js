// Autofill helpers: read any pasted text or a contact file and work out who the person is.
// Everything found is a suggestion: the form marks it "Filled for you" and it stays editable.
{
const FREE=/^(gmail|googlemail|yahoo|outlook|hotmail|icloud|me|rediffmail|live|protonmail|proton|zoho|aol|ymail|msn)\./i;
const TITLE=/\b(founder|co-?founder|ceo|cto|cfo|coo|cmo|chairman|director|manager|head|lead|president|vp|partner|owner|proprietor|proprietrix|engineer|developer|designer|architect|consultant|advisor|adviser|analyst|executive|officer|doctor|physician|paediatrician|pediatrician|surgeon|dentist|lawyer|advocate|accountant|auditor|realtor|agent|broker|photographer|producer|editor|writer|professor|lecturer|teacher|principal|coach|trainer|specialist|associate|coordinator|strategist|marketer|marketing|sales|stylist|chef|artist|creator|planner|supervisor|administrator|secretary|treasurer|freelancer|intern)\b/i;
const COMP=/\b(pvt|private|ltd|limited|llp|inc|corp|corporation|company|co\.|studio|studios|agency|solutions|technologies|technology|tech|systems|group|hospital|hospitals|clinic|industries|enterprises|associates|consulting|consultants|interiors|realty|builders|constructions|developers|exports|foods|media|labs|bank|school|college|university|institute|foundation|trust|stores|traders|textiles|jewellers|motors|travels|events|communications|ventures|holdings|services|international|global|india)\b/i;
const ADDR=/\b(road|rd|street|st|nagar|salai|avenue|ave|lane|floor|flr|plot|door|block|phase|sector|layout|colony|main|cross|near|opp|opposite|tower|towers|complex|building|bldg|park|estate|apartments?|apts?|flat|house|villa|garden|chowk|bazaar|market|marg|puram|pet|pettai|village|taluk|district|post|po box|suite|unit|level|no)\b\.?/i;
const TLD='com|in|co\\.in|org|net|io|co|ai|app|biz|info|me|dev|tech|store|shop|studio|design|agency|edu|ac\\.in|org\\.in|net\\.in|gov\\.in|uk|us|ae|sg|au|ca|de|fr';
const STATES=/\b(tamil ?nadu|tn|karnataka|kerala|maharashtra|telangana|andhra pradesh|gujarat|rajasthan|punjab|haryana|delhi|new delhi|uttar pradesh|madhya pradesh|west bengal|odisha|bihar|jharkhand|assam|goa|puducherry|pondicherry|india)\b/ig;

const cap=s=>s.replace(/[-_.]+/g,' ').trim().replace(/\b\p{L}/gu,c=>c.toUpperCase());
const squash=s=>(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const digits=s=>(s||'').replace(/\D/g,'');
// Indian mobiles are shown as +91 98765 43210; anything else is left as typed.
// A number with another country's code keeps it. cc is the country to use when a number has no code (91 unless a staff sheet says otherwise).
const nanp=n=>`+1 ${n.slice(1,4)} ${n.slice(4,7)} ${n.slice(7)}`;
const phone=(v,cc='91')=>{const raw=String(v||'').trim().replace(/^00(?=[1-9])/,'+'),n=digits(raw).replace(/^0+/,'');if(/^\+(?!91)/.test(raw))return n.length===11&&n[0]==='1'?nanp(n):raw.replace(/\s+/g,' ');
  if(raw[0]!=='+'){if(/^1[2-9]\d{2}[2-9]\d{6}$/.test(n))return nanp(n);if(/^(9715\d{8}|447\d{9}|9665\d{8})$/.test(n))return '+'+n;
    if(cc!=='91'&&n.length>=6&&!/^91[6-9]\d{9}$/.test(n))return phone('+'+(n.startsWith(cc)&&n.length>=cc.length+8?'':cc)+n)}
  if(n.length===10&&/^[6-9]/.test(n))return `+91 ${n.slice(0,5)} ${n.slice(5)}`;if(n.length===12&&n.startsWith('91'))return `+91 ${n.slice(2,7)} ${n.slice(7)}`;return raw};
const isMobile=v=>{const raw=(v||'').trim(),n=digits(raw).replace(/^0+/,'');return /^\+1/.test(raw)?/^1[2-9]\d{2}[2-9]\d{6}$/.test(n):/^\+(?!91)/.test(raw)?n.length>=8&&n.length<=15:/^(91)?[6-9]\d{9}$/.test(n)};
const domain=e=>{const d=(e||'').split('@')[1];return d&&d.includes('.')&&!FREE.test(d)?d.toLowerCase():''};
const slug=n=>(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'your-name';

// PIN code to state (first two digits) and to the big cities (first three). A real build would use the India Post directory.
const ST={11:'Delhi',12:'Haryana',13:'Haryana',14:'Punjab',15:'Punjab',17:'Himachal Pradesh',20:'Uttar Pradesh',21:'Uttar Pradesh',22:'Uttar Pradesh',23:'Uttar Pradesh',27:'Uttar Pradesh',28:'Uttar Pradesh',30:'Rajasthan',31:'Rajasthan',32:'Rajasthan',33:'Rajasthan',34:'Rajasthan',36:'Gujarat',37:'Gujarat',38:'Gujarat',40:'Maharashtra',41:'Maharashtra',42:'Maharashtra',43:'Maharashtra',44:'Maharashtra',45:'Madhya Pradesh',46:'Madhya Pradesh',47:'Madhya Pradesh',48:'Madhya Pradesh',49:'Chhattisgarh',50:'Telangana',51:'Andhra Pradesh',52:'Andhra Pradesh',53:'Andhra Pradesh',56:'Karnataka',57:'Karnataka',58:'Karnataka',59:'Karnataka',60:'Tamil Nadu',61:'Tamil Nadu',62:'Tamil Nadu',63:'Tamil Nadu',64:'Tamil Nadu',68:'Kerala',69:'Kerala',70:'West Bengal',71:'West Bengal',72:'West Bengal',75:'Odisha',76:'Odisha',77:'Odisha',78:'Assam'};
const CITY={110:['New Delhi'],122:['Gurugram'],141:['Ludhiana'],143:['Amritsar'],160:['Chandigarh','Chandigarh'],180:['Jammu','Jammu and Kashmir'],190:['Srinagar','Jammu and Kashmir'],201:['','Uttar Pradesh'],208:['Kanpur'],221:['Varanasi'],226:['Lucknow'],248:['Dehradun','Uttarakhand'],302:['Jaipur'],313:['Udaipur'],342:['Jodhpur'],360:['Rajkot'],380:['Ahmedabad'],390:['Vadodara','Gujarat'],395:['Surat','Gujarat'],400:['Mumbai'],403:['','Goa'],411:['Pune'],422:['Nashik'],440:['Nagpur'],452:['Indore'],462:['Bhopal'],492:['Raipur'],500:['Hyderabad'],520:['Vijayawada'],530:['Visakhapatnam'],560:['Bengaluru'],570:['Mysuru'],575:['Mangaluru'],600:['Chennai'],620:['Tiruchirappalli'],625:['Madurai'],636:['Salem'],641:['Coimbatore'],673:['Kozhikode','Kerala'],682:['Kochi'],695:['Thiruvananthapuram'],700:['Kolkata'],737:['Gangtok','Sikkim'],751:['Bhubaneswar'],781:['Guwahati'],800:['Patna','Bihar'],831:['Jamshedpur','Jharkhand'],834:['Ranchi','Jharkhand']};
const pin=p=>{p=digits(p);if(p.length!==6)return{city:'',state:''};if(p.startsWith('6050'))return{city:'Puducherry',state:'Puducherry'};const c=CITY[p.slice(0,3)]||[];return{city:c[0]||'',state:c[1]||ST[p.slice(0,2)]||''}};

function vcard(t){t=t.replace(/\r/g,'').replace(/\n[ \t]/g,'');const g=k=>{const m=t.match(new RegExp('^(?:item\\d+\\.)?'+k+'(?:;[^:\\n]*)?:(.+)$','im'));return m?m[1].trim().replace(/\\([,;])/g,'$1').replace(/\\n/gi,', '):''};const o={links:{}};
  o.name=g('FN');if(!o.name){const n=g('N').split(';');o.name=[n[3],n[1],n[2],n[0]].filter(Boolean).join(' ')}
  o.title=g('TITLE');o.company=g('ORG').replace(/;+/g,' ').trim();const tel=g('TEL').replace(/^tel:/i,'');if(tel)o.phone=phone(tel);o.email=g('EMAIL').toLowerCase();
  const u=g('URL')||domain(o.email);if(u)o.links.web=u.replace(/^https?:\/\//,'');const a=g('ADR');if(a){const q=a.split(';').map(s=>s.trim());o.address=q.filter(Boolean).join(', ');o.street=[q[1],q[2]].filter(Boolean).join(', ');const m=o.address.match(/\b[1-9]\d{2}\s?\d{3}\b/);if(m)o.pin=digits(m[0]);const k=pin(o.pin||'');o.city=q[3]||k.city;o.state=k.state||q[4]||''}
  for(const k in o)if(!o[k])delete o[k];return o}

// Reads the words on a photo of a card, on the visitor's own phone: the photo is not sent anywhere. The reader is fetched only when someone uses it.
let ocr=null;const CDN='https://cdn.jsdelivr.net/npm/';
const load=()=>window.Tesseract?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=CDN+'tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('net'))};document.head.append(s)});
async function photo(file,tell){await load();let bm;try{bm=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){bm=await createImageBitmap(file)}
  const k=Math.min(2,1800/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=bm.width*k|0;c.height=bm.height*k|0;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(bm,0,0,c.width,c.height);
  // grey, with the middle half of the light and dark stretched, so thin letters stand out; a dark card is turned to dark letters on light
  const im=g.getImageData(0,0,c.width,c.height),d=im.data,H=new Uint32Array(256);for(let i=0;i<d.length;i+=4)H[d[i]=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8]++;const n=d.length/4,at=q=>{let t=0;for(let i=0;i<256;i++)if((t+=H[i])>=n*q)return i;return 255},lo=at(.02),hi=Math.max(lo+30,at(.98)),dark=(at(.5)-lo)/(hi-lo)<.42;
  for(let i=0;i<d.length;i+=4){let v=Math.max(0,Math.min(255,(d[i]-lo)*255/(hi-lo)));if(dark)v=255-v;d[i]=d[i+1]=d[i+2]=v}g.putImageData(im,0,0);
  ocr=ocr||window.Tesseract.createWorker('eng',1,{workerPath:CDN+'tesseract.js@5.1.1/dist/worker.min.js',corePath:CDN+'tesseract.js-core@5.1.1',langPath:CDN+'@tesseract.js-data/eng@1.0.0/4.0.0_best_int',logger:m=>{if(m.status==='recognizing text')tell?.(m.progress)}});
  try{const w=await ocr,one=async m=>{await w.setParameters({tessedit_pageseg_mode:m});const r=await w.recognize(c);return r.data.lines.filter(l=>l.confidence>35).map(l=>l.text.replace(/[|\\~=_<>{}\[\]]+/g,' ').replace(/\s+/g,' ').trim()).filter(l=>/[A-Za-z0-9]{2}/.test(l)).join('\n')};return[await one('11'),await one('3')]}catch(e){ocr=null;throw e}}

// The photo is read in two ways, as loose lines and as a page: what one misses the other often finds.
async function card(file,tell){const [a,b]=(await photo(file,tell)).map(read),o={...b,...a,links:{...b.links,...a.links}};return o}

function read(text){if(/BEGIN:VCARD/i.test(text))return vcard(text);
  const o={links:{}};let t=' '+text.replace(/\r/g,'').replace(/[\u200b\u00a0]/g,' ')+' ';
  const take=(re,f)=>{let hit=false;t=t.replace(re,(...m)=>{if(hit)return m[0];const r=f(m);if(r===false)return m[0];hit=true;return '\n'});return hit};
  take(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/,m=>{o.email=m[0].toLowerCase()});
  take(/(?:https?:\/\/)?(?:[\w-]+\.)?linkedin\.com\/(?:in|company)\/[\w%.-]+\/?/i,m=>{o.links.linkedin=m[0].replace(/^https?:\/\/(www\.)?/,'')});
  take(/(?:https?:\/\/)?(?:www\.)?instagram\.com\/[\w.]+\/?/i,m=>{o.links.instagram=m[0].replace(/^https?:\/\/(www\.)?/,'')});
  take(/(?:https?:\/\/)?(?:www\.)?(?:facebook|fb)\.com\/[\w.]+\/?/i,m=>{o.links.facebook=m[0].replace(/^https?:\/\/(www\.)?/,'')});
  take(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/[@\w./?=-]+|youtu\.be\/[\w-]+)/i,m=>{o.links.youtube=m[0].replace(/^https?:\/\/(www\.)?/,'')});
  take(/(?:https?:\/\/)?(?:www\.)?(?:twitter|x)\.com\/\w+/i,m=>{o.links.x=m[0].replace(/^https?:\/\/(www\.)?/,'')});
  take(/\b(?:instagram|insta|ig)\b\s*[:\-–]?\s*@?([\w.]{3,30})\b/i,m=>{if(o.links.instagram)return false;o.links.instagram='instagram.com/'+m[1]});
  take(/\b[\w.-]{2,}@(?:ok(?:axis|hdfcbank|icici|sbi)|upi|ybl|ibl|axl|paytm|apl|oksbi|okaxis|okicici|okhdfcbank)\b/i,m=>{o.links.upi=m[0]});
  // phones: the first mobile is the main number; one labelled WhatsApp becomes the WhatsApp button
  const wa=t.match(/whats\s?app\s*(?:no\.?|number)?\s*[:\-–]?\s*(\+?\d[\d\s().-]{8,16}\d)/i);if(wa&&isMobile(wa[1]))o.links.whatsapp=phone(wa[1]);
  let land='';t=t.replace(/\+?\d[\d\s().-]{7,17}\d/g,m=>{const n=digits(m);if(n.length<10||n.length>15)return m;if(isMobile(m)){if(!o.phone)o.phone=phone(m);return '\n'}if(!land&&n.length<=12){land=m.trim();return '\n'}return m});
  if(!o.phone&&land)o.phone=land;
  take(new RegExp('(?:https?:\\/\\/|www\\.)[^\\s,|]+|\\b[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)*\\.(?:'+TLD+')\\b(?:\\/[^\\s,|]*)?','i'),m=>{o.links.web=m[0].replace(/^https?:\/\//,'').replace(/[.,;]+$/,'')});
  take(/(^|[\s(])@([A-Za-z0-9_.]{3,30})\b/,m=>{if(o.links.instagram)return false;o.links.instagram='instagram.com/'+m[2]});

  const lines=t.split(/\n|\s\|\s|\||•|·|\t/).map(s=>s.replace(/^\s*(?:name|title|designation|company|organi[sz]ation|address|addr|office|phone|mobile|mob|cell|tel|telephone|email|e-mail|mail|web|website|site|whatsapp|linkedin|m|t|e|w|p|ph|a)\s*[:\-–]\s*/i,'').replace(/^(?:with\s+)?(?:best|warm|kind)?\s*(?:regards|wishes),?$|^thanks(?: and regards| & regards)?,?$|^cheers,?$|^thank you,?$|^sincerely,?$|^yours (?:truly|sincerely),?$/i,'').replace(/^[\s,;:|/-]+|[\s,;:|/-]+$/g,'')).filter(s=>s.length>1&&/\p{L}/u.test(s));
  const used=new Set(),left=()=>lines.map((l,i)=>[l,i]).filter(([,i])=>!used.has(i));
  // address: the line with the PIN code, plus address-looking lines just above it
  const pinRe=/\b[1-9]\d{2}\s?\d{3}\b/;let pi=lines.findIndex(l=>pinRe.test(l));
  if(pi>-1){o.pin=digits(lines[pi].match(pinRe)[0]);const part=[lines[pi]];used.add(pi);for(let j=pi-1;j>=0&&part.length<3;j--){if((ADDR.test(lines[j])||/\d/.test(lines[j]))&&!TITLE.test(lines[j])&&lines[j].length>5){part.unshift(lines[j]);used.add(j)}else break}o.address=part.join(', ')}
  else{const ai=lines.findIndex(l=>ADDR.test(l)&&/\d/.test(l)&&/,/.test(l)&&!TITLE.test(l));if(ai>-1){o.address=lines[ai];used.add(ai)}}
  if(o.address){const g=pin(o.pin||''),m=o.address.replace(pinRe,'').replace(STATES,'').replace(/[\s,.-]+$/,'').match(/([\p{L}.]+(?: [\p{L}.]+)?)$/u);o.city=g.city||(m&&!ADDR.test(m[1])?m[1].trim():'');o.state=g.state;
    o.street=o.address.replace(pinRe,'').replace(STATES,'').replace(/[\s,.-]+$/,'');if(o.city)o.street=o.street.replace(new RegExp('[\\s,.-]*\\b'+o.city.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*$','i'),'');o.street=o.street.replace(/[\s,.-]+$/,'')}
  const dom=domain(o.email)||((o.links.web||'').replace(/^www\./,'').split('/')[0]),tok=squash(dom.split('.')[0]);
  // company: a line that matches the email or web domain is the strongest sign
  if(tok.length>3)for(const [l,i] of left()){const q=squash(l);if(q.length>3&&l.length<60&&(q.includes(tok)||tok.includes(q))&&!TITLE.test(l)){o.company=l;used.add(i);break}}
  // title, possibly sharing a line with the company
  for(const [l,i] of left()){if(TITLE.test(l)&&l.length<80){const p=l.split(/\s+at\s+|\s+@\s+|\s*,\s+|\s+[-–]\s+(?=[A-Z])/);if(p.length>1&&!o.company&&!TITLE.test(p[p.length-1])&&p[p.length-1].length>2){o.company=p.pop();o.title=p.join(', ')}else if(COMP.test(l)&&!TITLE.test(l.replace(COMP,'')))continue;else o.title=l;used.add(i);break}}
  if(!o.company)for(const [l,i] of left())if(COMP.test(l)&&l.length<70){o.company=l;used.add(i);break}
  // name: the first short line of words; honorifics and letters after the name are kept
  const nameRe=/^(?:(?:mr|mrs|ms|miss|dr|prof|ar|er|ca|adv|shri|smt|thiru)\.?\s+)?\p{L}[\p{L}.'’-]*(?:\s+\p{L}[\p{L}.'’-]*){0,3}(?:,\s*(?:[A-Z][A-Za-z.]{1,7})(?:,\s*[A-Z][A-Za-z.]{1,7})*)?$/iu;
  const local=squash((o.email||'').split('@')[0]);let pick=-1;
  for(const [l,i] of left())if(nameRe.test(l)&&l.length<40&&!/\d/.test(l)&&!ADDR.test(l)){if(pick<0)pick=i;const first=squash(l.replace(/^(mr|mrs|ms|dr|prof)\.?\s+/i,'').split(/\s+/)[0]);if(local&&first.length>2&&(local.includes(first)||first.includes(local))){pick=i;break}}
  if(pick>-1){const l=lines[pick];o.name=l===l.toUpperCase()||l===l.toLowerCase()?cap(l.toLowerCase()):l;used.add(pick)}
  else if(local&&/^[a-z]+[._-][a-z]+$/.test((o.email||'').split('@')[0]))o.name=cap(o.email.split('@')[0]);
  if(!o.company)for(const [l] of left())if(l.length<50&&!/\d/.test(l)&&!ADDR.test(l)&&nameRe.test(l)){o.company=l;break}
  if(dom&&!FREE.test(dom)){if(!o.company)o.company=cap(dom.split('.')[0]);if(!o.links.web)o.links.web=dom}
  return o}

// Where we deliver.
const away=(()=>{
// We deliver within India only. A 6-digit code is not enough: Singapore and China have them too. So the state must be an Indian one from the postal zone of the PIN code
// (its first digit), and the city, state and end of the address must not name another country. Gives the message to show, or '' when the address is fine.
const ZONE={1:'delhi haryana punjab himachalpradesh jammu kashmir ladakh chandigarh',2:'uttarpradesh uttarakhand uttaranchal',3:'rajasthan gujarat dadra nagarhaveli daman diu',4:'maharashtra goa madhyapradesh chhattisgarh chattisgarh',5:'telangana andhrapradesh karnataka puducherry pondicherry yanam',6:'tamilnadu kerala puducherry pondicherry lakshadweep karaikal mahe',7:'westbengal odisha orissa assam arunachalpradesh manipur meghalaya mizoram nagaland tripura sikkim andaman nicobar',8:'bihar jharkhand'};
const CODE={dl:'delhi',nct:'delhi',hr:'haryana',pb:'punjab',hp:'himachalpradesh',jk:'jammu',ch:'chandigarh',up:'uttarpradesh',uk:'uttarakhand',rj:'rajasthan',gj:'gujarat',mh:'maharashtra',ga:'goa',mp:'madhyapradesh',cg:'chhattisgarh',ts:'telangana',tg:'telangana',ap:'andhrapradesh',ka:'karnataka',py:'puducherry',tn:'tamilnadu',kl:'kerala',wb:'westbengal',od:'odisha',or:'odisha',as:'assam',ar:'arunachalpradesh',mn:'manipur',ml:'meghalaya',mz:'mizoram',nl:'nagaland',tr:'tripura',sk:'sikkim',an:'andaman',br:'bihar',jh:'jharkhand'};
const ABROAD='singapore|china|beijing|shanghai|shenzhen|guangzhou|hong ?kong|russia|moscow|vietnam|romania|kazakhstan|u\\.?a\\.?e\\.?|united arab emirates|dubai|abu ?dhabi|sharjah|qatar|doha|oman|muscat|kuwait|bahrain|saudi arabia|riyadh|jeddah|u\\.?s\\.?a\\.?|united states(?: of america)?|united kingdom|england|canada|australia|new zealand|malaysia|kuala lumpur|sri lanka|nepal|kathmandu|bangladesh|dhaka|pakistan|germany|france|japan|indonesia|thailand';
const far=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]!==b[j-1]));p=t}}return d[b.length]};
const away=o=>{const T=k=>String(o[k]||'').trim(),only='We deliver within India only.',city=T('city'),st=T('state'),one=new RegExp('^(?:'+ABROAD+')[\\s.,]*\\d*$','i'),end=new RegExp('(?:^|[,\\s])(?:'+ABROAD+')[\\s.,-]*\\d*$','i');
  if(one.test(city)||one.test(st)||end.test(T('addr')))return only;if(!st||!/[a-z]/i.test(st))return '';
  let s=st.toLowerCase().replace(/\bindia\b/g,'').replace(/[^a-z]/g,'');s=CODE[s]||s;const all=Object.entries(ZONE).flatMap(([z,l])=>l.split(' ').map(n=>[z,n]));
  let hit=all.filter(([,n])=>s.includes(n));if(!hit.length&&s.length>3)hit=all.filter(([,n])=>n.length>4&&far(s,n)<=(s.length<6?1:2));
  if(!hit.length)return 'Type the Indian state, like Tamil Nadu.';const z=T('pin')[0];return !z||z==='9'||hit.some(h=>h[0]===z)?'':'The PIN code and the state do not match. Check both.'};
return away})();
const india=`<p class="note" style="margin:10px 0 4px"><b>We deliver within India only.</b> <a href="https://wa.me/919047904705?text=${encodeURIComponent('Hi HappyTap, I live outside India and would like a card. My country is ')}" target="_blank" rel="noopener">Outside India? Ask us on WhatsApp</a></p>`;
// the state box of a delivery form: true when it is filled and the address is in India; otherwise its message says what is wrong
const stateOk=(o,box)=>{const m=away(o),e=box&&box.querySelector('.err span');if(e)e.textContent=m||'Add the state.';return !!String(o.state||'').trim()&&!m};
window.Auto={photo,card,read,vcard,phone,isMobile,domain,slug,pin,cap,away,india,stateOk};
}
