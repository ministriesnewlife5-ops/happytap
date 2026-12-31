// Staff lists: reads an Excel workbook (.xlsx), a CSV/TSV file or rows pasted from a spreadsheet,
// works out which column is which, and writes simple .xlsx and .csv files. No outside library:
// an .xlsx file is a zip of XML, and the browser can unzip it itself.
{
const td=(buf,enc='utf-8')=>new TextDecoder(enc).decode(buf);
const u16=(v,o)=>v.getUint16(o,true),u32=(v,o)=>v.getUint32(o,true);
const LIMIT=2000; // people per file

// ---------- reading a zip ----------
function entries(buf){const v=new DataView(buf),n=buf.byteLength;let e=-1;
  for(let i=n-22;i>=Math.max(0,n-65558);i--)if(u32(v,i)===0x06054b50){e=i;break}
  if(e<0)throw new Error('unreadable');
  const count=u16(v,e+10),out={};let p=u32(v,e+16);
  for(let k=0;k<count&&p+46<=n;k++){if(u32(v,p)!==0x02014b50)break;
    const nl=u16(v,p+28);out[td(new Uint8Array(buf,p+46,nl))]={method:u16(v,p+10),size:u32(v,p+20),at:u32(v,p+42)};
    p+=46+nl+u16(v,p+30)+u16(v,p+32)}
  return out}
async function unpack(buf,ent){const v=new DataView(buf),o=ent.at;if(u32(v,o)!==0x04034b50)throw new Error('unreadable');
  const raw=new Uint8Array(buf,o+30+u16(v,o+26)+u16(v,o+28),ent.size);
  if(ent.method===0)return td(raw);
  if(ent.method!==8)throw new Error('unreadable');
  if(!self.DecompressionStream)throw new Error('old-browser');
  return td(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}

// ---------- reading a workbook ----------
const tags=(node,name)=>node.getElementsByTagNameNS('*',name);
const text=node=>{let t='';for(const e of tags(node,'t'))if(e.parentNode.localName!=='rPh')t+=e.textContent;return t};
// Excel stores phone numbers as numbers: turn 9.876543210E9 or 9876543210.0 back into digits.
const number=v=>{if(!/[.eE]/.test(v))return v;const n=Number(v);return Number.isFinite(n)&&Number.isInteger(n)&&Math.abs(n)<1e15?String(n):v};
function grid(doc,strings){const out=[];
  for(const row of tags(doc,'row')){const cells=[];let ci=0;
    for(const c of row.children){if(c.localName!=='c')continue;
      const ref=c.getAttribute('r');if(ref){let n=0;for(const ch of ref){const k=ch.charCodeAt(0);if(k<65||k>90)break;n=n*26+k-64}if(n)ci=n-1}
      const t=c.getAttribute('t');let v;
      if(t==='inlineStr')v=text(c);
      else{const ve=[...c.children].find(e=>e.localName==='v');v=ve?ve.textContent:'';if(t==='s')v=strings[+v]??'';else if(t==='b')v=v==='1'?'Yes':'No';else if(t!=='str'&&t!=='e')v=number(v)}
      if(ci<60)cells[ci]=v;ci++}
    out.push(Array.from(cells,x=>x??''))}
  return out}
async function workbook(buf){const z=entries(buf),get=async p=>z[p]?new DOMParser().parseFromString(await unpack(buf,z[p]),'application/xml'):null;
  const wb=await get('xl/workbook.xml');if(!wb)throw new Error('unreadable');
  const rels=await get('xl/_rels/workbook.xml.rels'),target={};
  if(rels)for(const r of tags(rels,'Relationship'))target[r.getAttribute('Id')]=r.getAttribute('Target')||'';
  const ss=await get('xl/sharedStrings.xml'),strings=ss?[...tags(ss,'si')].map(text):[];
  const sheets=[...tags(wb,'sheet')].filter(s=>(s.getAttribute('state')||'visible')==='visible');
  let best=null;
  for(const s of sheets.slice(0,8)){
    const rid=[...s.attributes].find(a=>a.localName==='id'&&a.name!=='id')?.value;
    let path=target[rid]||'';path=path.startsWith('/')?path.slice(1):'xl/'+path.replace(/^\.\//,'');
    const doc=await get(path)||(sheets.length===1?await get('xl/worksheets/sheet1.xml'):null);if(!doc)continue;
    const rows=clean(grid(doc,strings));
    if(!best||(best.rows.length<2&&rows.length>best.rows.length))best={rows,sheet:s.getAttribute('name')||''};
    if(best.rows.length>=2)break}
  if(!best)throw new Error('unreadable');
  return best}

// ---------- reading plain rows ----------
const clean=rows=>rows.map(r=>{r=r.map(x=>String(x??'').replace(/\s+/g,' ').trim());while(r.length&&!r[r.length-1])r.pop();return r}).filter(r=>r.some(Boolean)).slice(0,LIMIT+12);
function parse(text){text=String(text||'').replace(/^\uFEFF/,'');
  const head=text.slice(0,6000),count=ch=>{let n=0,q=false;for(const c of head){if(c==='"')q=!q;else if(c===ch&&!q)n++}return n};
  const d=count('\t')?'\t':count(';')>count(',')?';':',';
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"'&&!cell)q=true
    else if(c===d){row.push(cell);cell=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}
    else cell+=c}
  if(cell||row.length){row.push(cell);rows.push(row)}
  return clean(rows)}
async function file(f){if(f.size>20e6)throw new Error('too-big');
  const buf=await f.arrayBuffer(),b=new Uint8Array(buf,0,Math.min(4,buf.byteLength));
  if(b[0]===0x50&&b[1]===0x4B)return workbook(buf);
  if(b[0]===0xD0&&b[1]===0xCF)throw new Error('old-excel');
  let t;if(b[0]===0xFF&&b[1]===0xFE)t=td(buf,'utf-16le');else if(b[0]===0xFE&&b[1]===0xFF)t=td(buf,'utf-16be');
  else try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){t=td(buf,'windows-1252')}
  if(/[\u0000-\u0008]/.test(t.slice(0,400)))throw new Error('unreadable');
  return {rows:parse(t),sheet:''}}

// ---------- which column is which ----------
// Each field: what we call it, and the headings people use for it. Earlier patterns win.
const FIELDS={
  name:['Name',[/^(full ?name|name|employee ?name|emp\.? ?name|staff ?name|member ?name|name ?on ?card|employee|staff|member)$/,/\bname\b/]],
  first:['First name',[/^(first|given) ?name$|^f\.? ?name$/]],
  last:['Last name',[/^(last|sur|family) ?name$|^l\.? ?name$/]],
  title:['Job title',[/designation|job ?title|^title$|^role$|^position$|^post$/]],
  wa:['WhatsApp number',[/whats ?app|^wa( ?(no|num|number))?$/]],
  phone:['Mobile',[/mobile|cell/,/phone|contact ?(no|num)|^contact$|^tel|^ph\b/]],
  email:['Email',[/(official|work|office|company) ?e ?mail/,/^e ?mail( ?id| ?address)?$/,/e ?mail|mail ?id/]],
  emp:['Employee ID',[/emp(loyee)?\.? ?(id|code|no|number)|staff ?(id|no|code)|^id$|^code$/]],
  addr:['Address',[/address|street/]],
  pin:['PIN code',[/pin ?code|^pin$|postal|post ?code|zip/]],
};
const NOT={name:/company|department|dept|office|branch|organi[sz]ation|father|mother|spouse|manager|reporting|user ?name|file|bank|nominee|first|last|given|sur|family|middle/,phone:/landline|office ?phone|extension|^ext|emergency|alternate|fax/,email:/manager|reporting/,emp:/manager/,addr:/e ?mail|mail ?id|ip /};
const isMail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),isPhone=v=>{const n=v.replace(/\D/g,'');return n.length>=10&&n.length<=13&&/^[+\d][\d\s().-]+$/.test(v)};
const isName=v=>/^[\p{L}][\p{L} .'-]{2,40}$/u.test(v)&&/\s/.test(v);
function guess(rows){
  // the heading row is the one among the first ten that matches the most field names
  let head=-1,bestN=0,cols={};
  rows.slice(0,10).forEach((r,ri)=>{const c={};let n=0;
    for(const k in FIELDS)for(const re of FIELDS[k][1]){if(c[k]!=null)break;
      const i=r.findIndex((h,ci)=>{const t=h.toLowerCase().replace(/[_\-./]+/g,' ').replace(/\s+/g,' ').trim();return t&&t.length<40&&re.test(t)&&!(NOT[k]&&NOT[k].test(t))&&!Object.values(c).includes(ci)});
      if(i>-1){c[k]=i;n++}}
    if(n>bestN&&(c.name!=null||c.first!=null||c.email!=null||c.phone!=null)){bestN=n;head=ri;cols=c}});
  if(head<0||bestN<2){
    // no headings: look at what the columns hold
    cols={};head=-1;const width=Math.max(...rows.map(r=>r.length),0),sample=rows.slice(0,30),score=f=>Array.from({length:width},(_,ci)=>sample.filter(r=>r[ci]&&f(r[ci])).length);
    const pick=(k,f)=>{const s=score(f);let bi=-1;s.forEach((v,ci)=>{if(v>0&&v>=sample.length*.4&&!Object.values(cols).includes(ci)&&(bi<0||v>s[bi]))bi=ci});if(bi>-1)cols[k]=bi};
    pick('email',isMail);pick('phone',isPhone);pick('wa',isPhone);pick('name',isName);
    if(cols.name==null){const ci=Array.from({length:width},(_,i)=>i).find(i=>!Object.values(cols).includes(i)&&sample.some(r=>/\p{L}{2}/u.test(r[i]||'')));if(ci!=null)cols.name=ci}}
  if(cols.phone==null&&cols.wa!=null)cols.phone=cols.wa; // one column for both
  if(cols.name!=null){delete cols.first;delete cols.last}
  return {head,cols,headers:head>-1?rows[head]:[]}}

// ---------- writing files ----------
// A cell that starts like a formula gets a leading apostrophe, so a spreadsheet shows it as text and never runs it.
const safe=v=>/^[=@]/.test(v)||(/^[+\-]/.test(v)&&!/^[+\-]?[\d\s().-]+$/.test(v))?"'"+v:v;
const csv=rows=>rows.map(r=>r.map(v=>{v=safe(String(v??''));return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n')+'\r\n';
let CT;const crc=u8=>{CT=CT||Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0});let c=-1;for(const b of u8)c=CT[(c^b)&255]^(c>>>8);return(c^-1)>>>0};
function zip(files,type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){const enc=new TextEncoder(),parts=[],dir=[];let at=0;
  for(const [name,body] of files){const nm=enc.encode(name),d=typeof body==='string'?enc.encode(body):body,c=crc(d),h=new DataView(new ArrayBuffer(30)),k=new DataView(new ArrayBuffer(46));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
    k.setUint32(0,0x02014b50,true);k.setUint16(4,20,true);k.setUint16(6,20,true);k.setUint16(8,0x800,true);k.setUint16(14,0x21,true);k.setUint32(16,c,true);k.setUint32(20,d.length,true);k.setUint32(24,d.length,true);k.setUint16(28,nm.length,true);k.setUint32(42,at,true);
    parts.push(h.buffer,nm,d);dir.push(k.buffer,nm);at+=30+nm.length+d.length}
  const size=dir.reduce((a,b)=>a+b.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,at,true);
  return new Blob([...parts,...dir,e.buffer],{type})}
const x=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const colName=i=>{let s='';for(i++;i;i=(i-1)/26|0)s=String.fromCharCode(65+(i-1)%26)+s;return s};
// One sheet, first row bold and frozen, every cell kept as text so phone numbers and PIN codes stay as typed.
function xlsx(rows,sheet='Team'){const M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/relationships',X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const widths=rows[0].map((_,ci)=>Math.min(46,Math.max(12,...rows.slice(0,60).map(r=>String(r[ci]??'').length+3))));
  const data=rows.map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>`<c r="${colName(ci)}${ri+1}" t="inlineStr"${ri?'':' s="1"'}><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`).join('');
  return zip([
    ['[Content_Types].xml',`${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ['_rels/.rels',`${X}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`${X}<workbook xmlns="${M}" xmlns:r="${R}"><bookViews><workbookView/></bookViews><sheets><sheet name="${x(sheet)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`${X}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',`${X}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="49" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyNumberFormat="1"/></cellXfs></styleSheet>`],
    ['xl/worksheets/sheet1.xml',`${X}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${data}</sheetData></worksheet>`],
  ])}

window.Sheet={file,parse,guess,csv,xlsx,zip,FIELDS,LIMIT};
}
