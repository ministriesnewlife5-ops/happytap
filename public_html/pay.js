// Payment before production. On the live site this step opens Razorpay's checkout: the server makes a Razorpay order for the amount,
// the page opens the checkout with the key id and that order id, and the server checks the signature that comes back before the
// order is marked paid. This preview has no key and takes no card or UPI details: it is a stand-in in test mode that only plays the result.
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`,rs=n=>'₹'+Number(n).toLocaleString('en-IN');
let job=null;
const id=p=>p+'_TEST'+Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
// With the server: it prices the order itself. Razorpay's checkout opens when the keys are in; until then the same marked test sheet.
const SV=window.SRV;let made=null;const bad=(o,m)=>{SV.say(m);o.onFail&&o.onFail()};
async function serve(o){let r;try{r=await SV.api('order',o.order)}catch(e){return bad(o,e.message)}
  const fin=x=>{SV.rec=x.rec;o.onPaid({id:x.rec.pay.id,at:x.rec.at,amount:x.rec.total,mode:x.rec.pay.mode,no:x.rec.no})};if(r.rec)return fin(r);made=r;if(r.total!==o.amount)SV.say('The total is '+rs(r.total)+' with today\'s prices.');
  if(r.test)return sheet({...o,amount:r.total,onPaid:()=>SV.api('pay/test',{no:r.no}).then(fin,e=>bad(o,e.message))});
  const go=()=>{const z=new Razorpay({key:r.key,order_id:r.order,name:'HappyTap',description:o.what,prefill:{name:r.name,email:r.email,contact:r.phone},theme:{color:'#14160F'},handler:x=>SV.api('pay/check',{no:r.no,payment:x.razorpay_payment_id,signature:x.razorpay_signature}).then(fin,e=>bad(o,e.message)),modal:{ondismiss:()=>o.onFail&&o.onFail()}});z.open()};
  if(window.Razorpay)return go();const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=go;s.onerror=()=>bad(o,'The payment window could not open. Check your connection and try again.');document.head.append(s)}
const open=o=>SV&&o.order?void serve(o):sheet(o);
function sheet(o){job=o;$('payBody').innerHTML=`<p class="banner" role="status">${ic('alert')}<span>Test mode. No money moves and no card or UPI details are taken.</span></p>
  <div class="sum" style="margin-top:12px"><div><span>${esc(o.what)}</span><b>${rs(o.amount)}</b></div><div><span>To pay</span><span>${rs(o.amount)}</span></div></div>
  <p class="cap" style="margin-top:12px">Razorpay's checkout opens here once its keys are in, for UPI, card, net banking and wallet. Until then you choose how the test payment ends, to see what happens next.</p>
  <div class="acts" style="justify-content:flex-start;margin-top:14px"><button type="button" class="btn" data-pay="ok">${ic('check')}Test payment succeeds</button><button type="button" class="btn line" data-pay="fail">Test payment fails</button></div>`;
  const g=$('payD');if(!g.open)g.showModal?g.showModal():g.setAttribute('open','');g.scrollTop=0}
function end(ok){const o=job;job=null;$('payD').close();if(!o)return;ok?o.onPaid({id:id('pay'),order:id('order'),at:Date.now(),amount:o.amount,mode:'test'}):o.onFail&&o.onFail()}
$('payClose').innerHTML=ic('close');$('payClose').onclick=()=>{job=null;$('payD').close()};$('payD').addEventListener('cancel',()=>{job=null});
$('payBody').addEventListener('click',e=>{const b=e.target.closest('[data-pay]');if(b)end(b.dataset.pay==='ok')});
window.Pay={open,mode:'test'};
}
