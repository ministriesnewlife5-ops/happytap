// A plain page layer for everything that is neither the 3D studio nor a dashboard:
// My HappyTap, order tracking, card activation, guides, policy pages and gift cards.
// Each page registers itself in Pg.routes with a title and a draw function; the address after # says which page is open.
{
const $=i=>document.getElementById(i),ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const R={};let cur='',arg='';
const Pg=window.Pg={routes:R,on:false,get at(){return cur},get arg(){return arg},ic,
  // open(name, arg): arg is the part after the slash, such as a tab or an order number
  open(name,a=''){const r=R[name];if(!r)return false;window.Team?.hide();$('home').hidden=$('make').hidden=true;$('pg').hidden=false;Pg.on=true;cur=name;arg=String(a||'');
    if(window.Scene){if(Scene.ok)Scene.enter('off');else Scene.view='off'}document.documentElement.style.setProperty('--st','#FBFCF5');window.Kbd?.leave();document.body.classList.remove('typing','kb');
    Pg.draw();scrollTo(0,0);const h=name+(arg?'/'+arg:'');try{if(decodeURIComponent(location.hash.slice(1))!==h)history.replaceState(null,'','#'+h)}catch(e){}
    setTimeout(()=>$('pgBody').querySelector('h1')?.focus({preventScroll:true}),30);return true},
  draw(){const r=R[cur];if(!r||!Pg.on)return;const y=scrollY,o=r.draw(arg)||{};$('pgTabs').innerHTML=o.tabs||'';$('pgTabs').hidden=!o.tabs;{const t=$('pgTabs'),b=t.querySelector('[aria-selected=true]');if(b)t.scrollLeft=b.offsetLeft-t.offsetLeft-(t.clientWidth-b.offsetWidth)/2}$('pgBody').innerHTML=o.html||'';document.title=(o.title||r.title||'HappyTap')+' | HappyTap';r.after&&r.after(arg);scrollTo(0,y)},
  go(a){arg=String(a||'');Pg.draw();scrollTo(0,0);try{history.replaceState(null,'','#'+cur+(arg?'/'+arg:''))}catch(e){}},
  hide(){if(!Pg.on)return;Pg.on=false;$('pg').hidden=true;cur='';document.title=Pg.title0;try{if(R[location.hash.slice(1).split('/')[0]])history.replaceState(null,'',location.pathname+location.search)}catch(e){}},
  close(){Pg.hide();window.HT?.home()},
  // a route from the address bar: #name or #name/arg
  route(){const h=decodeURIComponent(location.hash.slice(1)),i=h.indexOf('/'),n=i<0?h:h.slice(0,i),a=i<0?'':h.slice(i+1);if(R[n]){if(cur!==n||arg!==a)Pg.open(n,a);return true}if(Pg.on&&!document.querySelector('dialog[open]')){Pg.hide();window.HT?.home()}return false}};
Pg.title0=document.title;
addEventListener('hashchange',()=>Pg.route());
addEventListener('DOMContentLoaded',()=>{$('pgClose').innerHTML=ic('close');$('pgClose').onclick=()=>Pg.close();
  const on=(ev,key)=>$('pg').addEventListener(ev,e=>{const r=R[cur];if(!r||!r[key])return;if(ev==='click'){const b=e.target.closest('[data-g]');if(b){if(b.tagName==='A'&&!b.dataset.keep)e.preventDefault();r.click(b.dataset.g,b.dataset.v||'',b,e)}return}r[key](e.target,e)});
  on('click','click');on('input','input');on('change','change');
  $('pgTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)Pg.go(b.dataset.tab)});
  // links anywhere on the site that open one of these pages
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const h=a.getAttribute('href').slice(1),n=h.split('/')[0];if(R[n]){e.preventDefault();a.closest('dialog[open]')?.close();Pg.open(n,h.slice(n.length+1))}});
  // the menu button, for screens where the links of the menu bar do not fit
  const nb=$('navBtn'),nm=$('navMenu'),shut=()=>{if(nm&&!nm.hidden){nm.hidden=true;nb.setAttribute('aria-expanded','false')}};
  if(nb&&nm){nb.onclick=()=>{const o=nm.hidden;nm.hidden=!o;nb.setAttribute('aria-expanded',String(o));if(o)nm.querySelector('a').focus({preventScroll:true})};
    nm.addEventListener('click',e=>{if(e.target.closest('a'))shut()});document.addEventListener('click',e=>{if(!e.target.closest('#navBtn,#navMenu'))shut()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nm.hidden){shut();nb.focus()}});addEventListener('resize',shut)}
  // the page named in the address when the site opens, once the site itself has started
  const t0=Date.now(),first=()=>{if(window.HT&&window.Scene&&(Scene.ok||Date.now()-t0>3600)){if(location.hash.length>1)Pg.route()}else setTimeout(first,120)};setTimeout(first,300)});
}
