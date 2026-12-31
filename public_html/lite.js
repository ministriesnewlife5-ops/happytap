// The small set of helpers a profile page needs when the shop is not loaded. Made by static.py from app.js and team.js.
{
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const LINKS={whatsapp:['WhatsApp','WhatsApp number','tel','98765 43210'],instagram:['Instagram','Instagram username','text','username','instagram.com/'],web:['Website','Website address','url','yourcompany.com'],upi:['Pay UPI','UPI ID','text','name@okbank'],linkedin:['LinkedIn','LinkedIn username','text','username','linkedin.com/in/'],maps:['Location','Office address','text','Building, street, city'],youtube:['YouTube','YouTube channel','text','channel name','youtube.com/@'],facebook:['Facebook','Facebook page','text','page name','facebook.com/'],x:['X','X username','text','username','x.com/']};
let o=null;try{o=JSON.parse(localStorage.getItem('happytap-alt-draft'))}catch(e){}o=o&&o.f?o:{};
const S={f:{name:''},on:{},links:{},bio:'',theme:PAGE0,tint:{},look:'classic',d:0,prods:[],vids:[],img:{},qr:'square',qrOwn:false,q:null};for(const k of ['qr','qrOwn','q','f','on','links','bio','theme','tint','look','d','prods','vids'])if(o[k]!=null)S[k]=o[k];
try{const p=JSON.parse(localStorage.getItem('happytap-alt-pics'));if(p){for(const k of ['photo','cover','qrl'])if(String(p[k]).startsWith('data:image/'))S.img[k]=p[k];(p.prods||[]).forEach((u,i)=>{if(S.prods[i])S.prods[i].photo=u})}}catch(e){}
window.HT={S,LINKS,cur:()=>Cards.DESIGNS[S.d]||Cards.DESIGNS[0]};window.Auth=window.Auth||{user:null};window.Mail=window.Mail||{TPL:{},send(){}};
const Team=window.Team={};
Team.give=async(filename,data,btn)=>{const done=t=>{if(!btn)return;const old=btn.innerHTML;btn.innerHTML=ic('check')+t;setTimeout(()=>btn.innerHTML=old,1800)};
  if(Team.dl)try{await Team.dl.save({filename,data});done('Saved');return}catch(e){if(e?.code==='declined')return}
  if(typeof data==='string')try{await navigator.clipboard.writeText(data);done('Copied')}catch(e){done('Could not copy')}
  else if(filename)try{const a=document.createElement('a'),u=URL.createObjectURL(data);a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);done('Sent to downloads')}catch(e){done('Could not save')}};

}
