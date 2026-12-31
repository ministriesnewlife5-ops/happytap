// The print file for the card printer, in the layout the press already takes from happytap.in:
// one PDF for each card, every page 89 × 57 mm (the 85.6 × 54 mm card plus bleed) and holding one CMYK picture at 1200 dots per inch.
// Page 1 front, page 2 back, page 3 the spot UV area of the front, page 4 the spot UV area of the back (black is where the gloss is raised).
// A matte or gloss card has no raised area, so its file stops after page 2. A foil design adds the foil area as two more pages.
{
const PW=4205,PH=2693,CW=4044,CH=Math.round(CW*Cards.H/Cards.W),OX=Math.round((PW-CW)/2),OY=Math.round((PH-CH)/2),PTW='252.283465',PTH='161.574803';
const te=new TextEncoder(),tick=()=>new Promise(r=>setTimeout(r,0));
let lut=null,LN=0;
const table=()=>lut?Promise.resolve():new Promise((ok,no)=>{const go=()=>{const b=atob(CMYK.d);lut=new Uint8Array(b.length);for(let i=0;i<b.length;i++)lut[i]=b.charCodeAt(i);LN=CMYK.n;ok()};
  if(window.CMYK)return go();const s=document.createElement('script');s.src='cmyk.js';s.onload=go;s.onerror=()=>no(new Error('The colour table did not load.'));document.head.append(s)});
// The card on its page: the face in the middle, and its outermost line of colour carried on to the edge of the page. So the cut never shows a white edge,
// and never a mirrored piece of a circle or a logo either.
function page(src){const c=Cards.mk(PW,PH),x=c.getContext('2d',{willReadFrequently:true}),R=PW-OX-CW,B=PH-OY-CH,d=(...a)=>x.drawImage(src,...a);x.imageSmoothingEnabled=false;
  d(0,0,1,1,0,0,OX,OY);d(CW-1,0,1,1,OX+CW,0,R,OY);d(0,CH-1,1,1,0,OY+CH,OX,B);d(CW-1,CH-1,1,1,OX+CW,OY+CH,R,B);
  d(0,0,CW,1,OX,0,CW,OY);d(0,CH-1,CW,1,OX,OY+CH,CW,B);d(0,0,1,CH,0,OY,OX,CH);d(CW-1,0,1,CH,OX+CW,OY,R,CH);d(0,0,CW,CH,OX,OY,CW,CH);
  x.setTransform(1,0,0,1,0,0);return x.getImageData(0,0,PW,PH).data}
// Screen colour to the four inks, through the table (a run of the same colour is looked up once).
function inks(px){const n=px.length,out=new Uint8Array(n),N=LN,s=(N-1)/255,a1=4,a2=4*N,a3=4*N*N;let pr=-1,pg=-1,pb=-1,c=0,m=0,y=0,k=0;
  for(let i=0;i<n;i+=4){const r=px[i],g=px[i+1],b=px[i+2];
    if(r!==pr||g!==pg||b!==pb){pr=r;pg=g;pb=b;const fr=r*s,fg=g*s,fb=b*s;let r0=fr|0,g0=fg|0,b0=fb|0;if(r0>N-2)r0=N-2;if(g0>N-2)g0=N-2;if(b0>N-2)b0=N-2;
      const dr=fr-r0,dg=fg-g0,db=fb-b0,o=((r0*N+g0)*N+b0)*4,w0=(1-dr)*(1-dg)*(1-db),w1=(1-dr)*(1-dg)*db,w2=(1-dr)*dg*(1-db),w3=(1-dr)*dg*db,w4=dr*(1-dg)*(1-db),w5=dr*(1-dg)*db,w6=dr*dg*(1-db),w7=dr*dg*db;
      const at=q=>lut[o+q]*w0+lut[o+a1+q]*w1+lut[o+a2+q]*w2+lut[o+a2+a1+q]*w3+lut[o+a3+q]*w4+lut[o+a3+a1+q]*w5+lut[o+a3+a2+q]*w6+lut[o+a3+a2+a1+q]*w7+.5|0;
      c=at(0);m=at(1);y=at(2);k=at(3)}
    out[i]=c;out[i+1]=m;out[i+2]=y;out[i+3]=k}
  return out}
// The raised area as black ink only. The finish map marks spot UV as red and foil as red with blue.
function mask(px,foil){const n=px.length,out=new Uint8Array(n);let any=false;for(let i=0;i<n;i+=4){const r=px[i],b=px[i+2]*1.5,v=foil?(b>255?255:b)|0:r-b>0?r-b|0:0;if(v){out[i+3]=v;if(v>127)any=true}}return any?out:null}
const pack=async u8=>{if(typeof CompressionStream!=='function')throw new Error('This browser cannot pack the print file. Open the desk in Chrome, Edge or Safari 16.4 or newer.');return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())};
const hex=s=>'<FEFF'+[...String(s)].map(ch=>{const c=ch.codePointAt(0);return c>0xFFFF?((c-0x10000>>10)+0xD800).toString(16).toUpperCase().padStart(4,'0')+((c-0x10000&1023)+0xDC00).toString(16).toUpperCase():c.toString(16).toUpperCase().padStart(4,'0')}).join('')+'>';
const xml=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function pdf(pages,title,producer='HappyTap print export (CMYK)'){const parts=[],offs=[];let at=0;const put=d=>{const b=typeof d==='string'?te.encode(d):d;parts.push(b);at+=b.length},obj=(n,head,body)=>{offs[n]=at;put(`${n} 0 obj\n${head}\n`);if(body){put('stream\n');put(body);put('\nendstream\n')}put('endobj\n')};
  const n=pages.length,t=new Date(),p2=v=>String(v).padStart(2,'0'),stamp=`${t.getFullYear()}${p2(t.getMonth()+1)}${p2(t.getDate())}${p2(t.getHours())}${p2(t.getMinutes())}${p2(t.getSeconds())}`,tz=-t.getTimezoneOffset(),zone=`${tz<0?'-':'+'}${p2(Math.abs(tz)/60|0)}'${p2(Math.abs(tz)%60)}'`;
  const meta=te.encode(`<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>\n<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xml(title)}</rdf:li></rdf:Alt></dc:title><xmp:CreatorTool>HappyTap</xmp:CreatorTool><pdf:Producer>${xml(producer)}</pdf:Producer></rdf:Description></rdf:RDF></x:xmpmeta>\n<?xpacket end="w"?>`);
  put(new Uint8Array([37,80,68,70,45,49,46,55,10,37,255,255,255,255,10])); // %PDF-1.7 and a line of high bytes, which marks the file as binary
  obj(1,`<< /Type /Catalog /Pages 2 0 R /Metadata 4 0 R >>`);
  obj(2,`<< /Type /Pages /Count ${n} /Kids [${pages.map((_,i)=>`${5+i*3} 0 R`).join(' ')}] >>`);
  obj(3,`<< /Title ${hex(title)} /Creator (HappyTap) /Producer (${producer.replace(/[()\\]/g,'\\$&')}) /CreationDate (D:${stamp}${zone}) >>`);
  obj(4,`<< /Type /Metadata /Subtype /XML /Length ${meta.length} >>`,meta);
  pages.forEach((pg,i)=>{const a=5+i*3,tw=pg.pt?pg.pt[0]:PTW,th=pg.pt?pg.pt[1]:PTH,box=`[0 0 ${tw} ${th}]`,nm=(pg.gray?'HTGRAY':'HTCMYK')+(i+1);
    const cs=te.encode(`1 0 0 -1 0 ${th} cm\n${pg.mask?`0 0 ${tw} ${th} re\n/DeviceCMYK cs\n0 0 0 0 scn\nf\n`:''}q\n${tw} 0 0 -${th} 0 ${th} cm\n/${nm} Do\nQ\n`);
    obj(a,`<< /Type /Page /Parent 2 0 R /MediaBox ${box} /CropBox ${box} /BleedBox ${box} /TrimBox ${box} /ArtBox ${box} /UserUnit 1 /Contents ${a+1} 0 R /Resources << /ProcSet [/PDF ${pg.gray?'/ImageB':'/ImageC'}] /XObject << /${nm} ${a+2} 0 R >> >> >>`);
    obj(a+1,`<< /Length ${cs.length} >>`,cs);
    obj(a+2,`<< /Type /XObject /Subtype /Image /Width ${pg.w||PW} /Height ${pg.h||PH} /ColorSpace ${pg.gray?'/DeviceGray':'/DeviceCMYK'} /BitsPerComponent 8 /Filter /FlateDecode /Length ${pg.z.length} >>`,pg.z)});
  const total=5+n*3,x0=at;put(`xref\n0 ${total}\n0000000000 65535 f \n`+Array.from({length:total-1},(_,i)=>String(offs[i+1]).padStart(10,'0')+' 00000 n \n').join(''));
  const id=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');put(`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R /ID [<${id}> <${id}>] >>\nstartxref\n${x0}\n%%EOF\n`);
  return new Blob(parts,{type:'application/pdf'})}
const fileName=(name,job)=>(job?job+'_':'')+(String(name||'Card').trim().replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'')||'Card')+'_Card_Design.pdf';
// A vertical card is turned to lie on the same horizontal page, so it prints in the same run as the others.
// One card's file. o: {design, name, title, company, url, qr, logo, fin}. step(text) reports progress.
async function card(o,step=()=>{}){const d=o.design,data={name:o.name,title:o.title||'',company:o.company||'',url:o.url||'',qr:o.qr||'square',qrOwn:!!o.qrOwn,qrInk:o.qrInk||'',qrPos:o.qrPos||'',q:o.q||null,np:o.np||null,tc:o.tc||null,logo:o.logo||null,dir:o.dir||'h'},fin=o.fin||'uv';
  step('Getting the colours ready');await table();await Cards.ready(d);if(document.fonts){await Promise.all([`${d.w||700} 40px "${d.f||'Gabarito'}"`,'600 40px Manrope','700 40px Manrope','800 40px Gabarito'].map(f=>document.fonts.load(f).catch(()=>0)));await document.fonts.ready}
  const sides=[['front','Front'],['back','Back']],col=[],uv=[],foil=[];
  for(const [fn,label] of sides){step(label+', in colour');await tick();const f=Cards.flat(fn,d,data,fin,CW,null,true);col.push(await pack(inks(page(f.c))));
    step(label+', raised area');await tick();const mp=page(f.m),u=mask(mp,false),g=mask(mp,true);uv.push(u&&await pack(u));foil.push(g&&await pack(g));f.c.width=f.c.height=f.m.width=f.m.height=1}
  // pages 3 and 4 are always the spot UV area and pages 5 and 6 always the foil area, so the printer never has to guess which is which
  const blank=()=>pack(new Uint8Array(PW*PH*4)),pages=col.map(z=>({z})),hasUV=uv.some(Boolean),hasFoil=foil.some(Boolean);
  if(hasUV||hasFoil)for(const z of uv)pages.push({mask:true,z:z||await blank()});
  if(hasFoil)for(const z of foil)pages.push({mask:true,z:z||await blank()});
  return{blob:pdf(pages,`${o.name||'Card'} - Card Print Design`),pages:pages.length,uv:hasUV,foil:hasFoil,name:fileName(o.name,o.job)}}
// Address labels to print: A4 pages, eight labels a page (99.1 × 67.7 mm each, the common 2 × 4 label sheet), one label for each parcel.
// Each label fits the face of the card mailer. p: {id,name,phone,addr,city,state,pin,cards,run,awb,cod}
const LW=1654,LH=2339,MM=LW/210;
async function labels(list,o={},step=()=>{}){if(document.fonts){await Promise.all(['800 40px Gabarito','700 40px Manrope','500 40px Manrope'].map(f=>document.fonts.load(f).catch(()=>0)));await document.fonts.ready}
  const pages=[],per=8,from=String(o.from||'').trim(),c=Cards.mk(LW,LH),x=c.getContext('2d',{willReadFrequently:true}),w=99.1*MM,h=67.7*MM,x0=4.65*MM,y0=13.1*MM,gap=2.5*MM,pad=5*MM;
  const wrap=(t,max)=>{const out=[];let line='';for(const word of String(t).split(/\s+/)){const tr=line?line+' '+word:word;if(x.measureText(tr).width>max&&line){out.push(line);line=word}else line=tr}if(line)out.push(line);return out};
  for(let pg=0;pg*per<list.length;pg++){step(`Page ${pg+1} of ${Math.ceil(list.length/per)}`);await tick();x.fillStyle='#fff';x.fillRect(0,0,LW,LH);x.textBaseline='alphabetic';
    list.slice(pg*per,pg*per+per).forEach((p,i)=>{const X=x0+(i%2)*(w+gap),Y=y0+(i>>1)*h,qs=21*MM,tw=w-pad*2-qs-4*MM;let y=Y+pad;
      x.strokeStyle='#C4C4C4';x.lineWidth=1.5;x.beginPath();x.roundRect(X,Y,w,h,2*MM);x.stroke();x.fillStyle='#000';x.textAlign='left';
      x.font='700 22px Manrope, sans-serif';x.fillText('To',X+pad,y+18);y+=30;
      x.font='800 52px Gabarito, sans-serif';let nm=String(p.name);while(x.measureText(nm).width>tw&&nm.length>4)nm=nm.slice(0,-2);x.fillText(nm===p.name?nm:nm+'…',X+pad,y+44);y+=60;
      x.font='500 34px Manrope, sans-serif';for(const l of wrap(p.addr,tw).slice(0,2)){x.fillText(l,X+pad,y+30);y+=42}
      x.fillText(`${p.city}, ${p.state}`,X+pad,y+30);y+=46;x.font='800 56px Gabarito, sans-serif';x.fillText(String(p.pin),X+pad,y+46);y+=60;
      x.font='700 30px Manrope, sans-serif';x.fillText('Phone '+p.phone,X+pad,y+28);
      // right column: the order as a QR code for the packing table, and what is inside
      const qx=X+w-pad-qs,qy=Y+pad;Cards.drawQR(x,String(p.id),qx,qy,qs,'square','#000');x.textAlign='right';x.font='800 27px Gabarito, sans-serif';x.fillText(String(p.id),X+w-pad,qy+qs+32);
      x.font='500 24px Manrope, sans-serif';let ry=qy+qs+64;for(const l of [p.run,`${p.cards} ${p.cards===1?'card':'cards'}, ${p.cod?'cash on delivery':p.pay||'prepaid'}`,p.awb?'AWB '+p.awb:''].filter(Boolean)){x.fillText(l,X+w-pad,ry);ry+=30}
      x.font='500 22px Manrope, sans-serif';const fl=from?wrap('From and return to: '+from.replace(/\s*\n\s*/g,', '),w-pad*2).slice(0,2):[],ly=Y+h-pad-30-Math.max(0,fl.length-1)*26;
      if(p.cod){const t='COLLECT CASH ₹'+Number(p.cod).toLocaleString('en-IN');x.textAlign='left';x.font='800 38px Gabarito, sans-serif';const bw=x.measureText(t).width+36,by=ly-14-56;x.fillStyle='#000';x.beginPath();x.roundRect(X+pad,by,bw,56,8);x.fill();x.fillStyle='#fff';x.fillText(t,X+pad+18,by+41);x.fillStyle='#000'}
      if(from){x.textAlign='left';x.strokeStyle='#000';x.lineWidth=1;x.beginPath();x.moveTo(X+pad,ly);x.lineTo(X+w-pad,ly);x.stroke();x.font='500 22px Manrope, sans-serif';fl.forEach((l,n)=>x.fillText(l,X+pad,ly+26+n*26))}});
    const d=x.getImageData(0,0,LW,LH).data,g=new Uint8Array(LW*LH);for(let i=0,j=0;j<g.length;i+=4,j++)g[j]=d[i+1];pages.push({gray:true,w:LW,h:LH,pt:['595.276','841.890'],z:await pack(g)})}
  c.width=c.height=1;return{blob:pdf(pages,o.title||'HappyTap address labels','HappyTap address labels'),pages:pages.length,labels:list.length}}
// A4 pages drawn on canvases of LW × LH (200 dots per inch), kept as grey pictures: bills, invoices and login slips.
async function sheets(list,title){const pages=[];for(const c of list){await tick();const d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,LW,LH).data,g=new Uint8Array(LW*LH);for(let i=0,j=0;j<g.length;i+=4,j++)g[j]=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;pages.push({gray:true,w:LW,h:LH,pt:['595.276','841.890'],z:await pack(g)})}
  return pdf(pages,title,'HappyTap documents')}
const fonts=async()=>{if(document.fonts){await Promise.all(['800 40px Gabarito','700 40px Manrope','600 40px Manrope','500 40px Manrope'].map(f=>document.fonts.load(f).catch(()=>0)));await document.fonts.ready}};
window.Print={card,labels,sheets,fonts,fileName,PW,PH,CW,CH,A4:{w:LW,h:LH,mm:MM}};
}
