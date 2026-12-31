// The on-screen keyboard. On a phone it covers the lower part of the screen, and a page shown inside an app is not told that it opened:
// the page keeps its full height, so the app slides the whole page up to show the box being typed in, and the top of the page is lost.
// This does not wait to be told. While a text box has focus on a touch screen, the page itself brings that box to the top of the screen,
// where no keyboard reaches: the card preview shrinks to a strip, the scroller gets room below, and the step's main button moves into the top bar.
{
const coarse=matchMedia('(pointer:coarse)'),vv=window.visualViewport;
const TEXT='input:not([type]),input[type=text],input[type=tel],input[type=email],input[type=url],input[type=number],input[type=search],input[type=password],textarea';
const ROW='.f,.lrow,.cpn,.cpnew,.podbar,#heroForm',STRIP=112,LEAST=88,GAP=12,MARGIN=24,KEYS=320;
let cur=null,sc=null,pads=null,tm=[],watch=0,tall=innerHeight,wide=innerWidth,finger=false,tight=false;
// a touch screen: the browser says so, or the last press was a finger on a phone-sized page (a phone with a mouse paired says it has a fine pointer)
const touch=()=>coarse.matches||finger&&innerWidth<900;addEventListener('pointerdown',e=>{finger=e.pointerType==='touch'},true);
const isText=e=>!!e&&!!e.matches&&e.matches(TEXT)&&!e.readOnly&&!e.disabled;
const scrolls=e=>/auto|scroll/.test(getComputedStyle(e).overflowY);
// a box that only scrolls sideways (a wide table) does not count
const scrollerOf=e=>{for(let p=e.parentElement;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement)if(scrolls(p)&&(p.scrollHeight>p.clientHeight+1||p.matches('.scrolly,dialog')))return p;return null};
// what moves to the top: the box with its label, or the box alone when the page is too short for both
const rowOf=()=>{const r=tight?null:cur.closest(ROW);return r&&r.getBoundingClientRect().height<220?r:cur};
// How much of the page is surely above the keyboard. Known when the browser reports it (the page shrank, or its visible part did).
// Otherwise assume a tall keyboard. A phone keyboard is about as high on every phone (some 240 to 300 px with its word strip), so on a
// short page it covers more than half.
function clear(){const shown=vv?vv.height:innerHeight;return innerHeight<tall-120||shown<innerHeight-120?Math.min(shown,innerHeight):innerHeight-KEYS}
// A focus can scroll boxes that clip their content but are not meant to scroll, and nothing would bring them back. Put them back.
function settle(){for(let p=cur.parentElement;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement)if(p!==sc&&p.scrollTop&&!scrolls(p))p.scrollTop=0;
  if(cur.closest('#make,#corp')&&scrollY&&!document.body.classList.contains('kb'))scrollTo({top:0,behavior:'instant'})}
// In the card builder the preview stays, as a strip, when the box being typed in still fits above the keyboard with it.
function strip(){const main=cur.closest('#make,#corp'),b=document.body;let n=0;tight=false;
  if(main&&innerWidth<900){const bar=main.querySelector('.bar'),room=clear()-(bar?bar.offsetHeight:0)-GAP-(cur.getBoundingClientRect().bottom-rowOf().getBoundingClientRect().top);
    n=Math.min(STRIP,Math.floor(room-MARGIN));if(n<LEAST)n=0;tight=room<0}
  b.classList.toggle('kbstrip',n>0);b.style.setProperty('--kbstage',n+'px')}
// where the box should start: just under whatever stays pinned at the top
function topOf(){if(sc){const hd=sc.querySelector(':scope > .hd');return Math.max(0,sc.getBoundingClientRect().top)+(hd?hd.offsetHeight:0)+GAP}
  let y=8;for(const q of document.querySelectorAll('.top,.dtop,.dnav')){const r=q.getBoundingClientRect(),p=getComputedStyle(q).position;if(r.height&&r.height<innerHeight/2&&(p==='fixed'||p==='sticky')&&r.top<60)y=Math.max(y,r.bottom+10)}return y}
function place(){if(!cur||!cur.isConnected)return;settle();strip();const d=rowOf().getBoundingClientRect().top-topOf();if(Math.abs(d)<2)return;
  if(sc)sc.scrollTop+=d;else scrollTo({top:scrollY+d,behavior:'instant'})}
const unpad=()=>{if(pads){pads[0].style.paddingBottom=pads[1];pads=null}};
const pad=()=>{const e=sc||document.body;pads=[e,e.style.paddingBottom];e.style.paddingBottom='80vh'}; // room to bring even the last box to the top
// the main button of the step, in the top bar: the one place that is always clear of the keyboard
function go(){const main=cur&&cur.closest('#make,#corp');document.querySelectorAll('.kbgo').forEach(b=>b.hidden=true);if(!main)return;
  const foot=main.querySelector('.foot .btn'),bar=main.querySelector('.bar');if(!foot||!bar)return;
  let b=bar.querySelector('.kbgo');if(!b){b=document.createElement('button');b.type='button';b.className='btn kbgo';bar.append(b);
    b.addEventListener('pointerdown',e=>e.preventDefault()); // keep the keyboard steady until the tap is finished
    b.addEventListener('click',()=>{const f=b.closest('#make,#corp').querySelector('.foot .btn');document.activeElement?.blur?.();leave(true);f.click()})}
  if(b.innerHTML!==foot.innerHTML)b.innerHTML=foot.innerHTML;b.disabled=foot.disabled;b.hidden=false}
function enter(e){cur=e;document.body.classList.add('typing','kbsafe');const dlg=e.closest('dialog');document.querySelectorAll('dialog.kbsheet').forEach(d=>d!==dlg&&d.classList.remove('kbsheet'));dlg&&dlg.classList.add('kbsheet');
  const s=scrollerOf(e);if(s!==sc||!pads){unpad();sc=s;pad()}go();place();tm.forEach(clearTimeout);tm=[60,220,480,900].map(t=>setTimeout(place,t));
  clearInterval(watch);watch=setInterval(()=>{if(cur&&document.activeElement!==cur)leave()},400)}
function leave(now){if(!cur)return;if(!now&&isText(document.activeElement)&&document.activeElement.isConnected)return;cur=null;sc=null;tm.forEach(clearTimeout);clearInterval(watch);unpad();
  const b=document.body;b.classList.remove('kbsafe','kbstrip','typing');b.style.removeProperty('--kbstage');document.querySelectorAll('dialog.kbsheet').forEach(d=>d.classList.remove('kbsheet'));document.querySelectorAll('.kbgo').forEach(x=>x.hidden=true)}
// The move waits until the tap that gave the focus is finished. Moving the page under the finger between press and release would turn
// the tap into a tap on whatever slid under it (in a sheet, on its backdrop, which closes the sheet).
document.addEventListener('focusin',e=>{const t=e.target;if(touch()&&isText(t))setTimeout(()=>{if(document.activeElement===t)enter(t)},0)},true);
document.addEventListener('focusout',()=>setTimeout(leave,80),true);
document.addEventListener('input',e=>{if(cur&&e.target===cur&&document.querySelector('.kbgo:not([hidden])'))requestAnimationFrame(go)},true);
const again=()=>{if(cur)requestAnimationFrame(place);else if(innerWidth!==wide||innerHeight>tall){wide=innerWidth;tall=innerHeight}};
addEventListener('resize',again);vv&&vv.addEventListener('resize',again);
window.Kbd={get on(){return !!cur},place,leave:()=>leave(true)};
}
