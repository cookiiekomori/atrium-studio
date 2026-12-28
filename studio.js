/* ATRIUM Studio — hash-routed news and responsive project carousel. */
(()=>{
'use strict';
const q=s=>document.querySelector(s),home=q('#home'),view=q('#news-view'),list=q('#news-list'),detail=q('#news-detail'),homeNews=q('#home-news-list'),status=q('#news-status');
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const cleanUrl=value=>{try{const u=new URL(String(value||''),location.href);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
const safeCover=value=>value==='minecraft/world.svg'?value:/^assets\/[a-z0-9._-]+\.(?:webp|png|jpe?g)$/i.test(String(value||''))?value:'';
function dateLabel(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return '';const [y,m,d]=value.split('-');return d+'.'+m+'.'+y}
function link(label,url,cls='btn'){let a=el('a',cls,label),u=cleanUrl(url);if(!u)return null;a.href=u;if(!String(url).startsWith('#')&&new URL(u).origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer'}return a}
function cardImage(src,title){let img=el('img');img.src=src;img.alt=title;img.loading='lazy';img.decoding='async';img.onerror=()=>img.remove();return img}
let articles=[],loaded=false;
function homeCard(a){const row=link('', '#news/'+a.id,'news-row');row.append(el('div','date',dateLabel(a.date)));const text=el('div'),heading=el('strong','',a.title);heading.append(el('span','news-open','↗'));text.append(heading,el('p','',a.summary));row.append(text);return row}
function newsCard(a){const card=link('', '#news/'+a.id,'news-card');if(a.cover)card.append(cardImage(a.cover,a.title));const copy=el('div','news-card-copy');copy.append(el('time','date',dateLabel(a.date)));copy.firstChild.dateTime=a.date;copy.append(el('h2','',a.title),el('p','',a.summary),el('span','news-open','Читать новость →'));card.append(copy);return card}
function renderLists(){homeNews.replaceChildren(...articles.slice(0,3).map(homeCard));list.replaceChildren(...articles.map(newsCard));status.hidden=articles.length>0;}
function showArticle(a){detail.replaceChildren();if(!a)return;const back=link('← Все новости','#news','btn detail-back');detail.append(back);const card=el('article','detail-card');if(a.cover)card.append(cardImage(a.cover,a.title));const body=el('div','detail-copy');body.append(el('time','date',dateLabel(a.date)),el('h1','',a.title));body.firstChild.dateTime=a.date;for(const p of a.body)body.append(el('p','',p));const actions=el('div','actions');for(const l of a.links){const a=link(l.label,l.url,'btn primary');if(a)actions.append(a)}if(actions.children.length)body.append(actions);card.append(body);detail.append(card)}
const projectView=q('#project-view'),projectDetails=[...projectView.querySelectorAll('[data-project-detail]')],projectNav=q('nav a[href="#projects"]');
function route({initial=false}={}){const hash=location.hash||'#home',isNews=hash==='#news'||hash.startsWith('#news/'),isProject=hash.startsWith('#projects/');home.hidden=isNews||isProject;view.hidden=!isNews;projectView.hidden=!isProject;
if(isProject)projectNav?.setAttribute('aria-current','page');else projectNav?.removeAttribute('aria-current');const nav=q('nav a[href="#news"]');if(isNews)nav?.setAttribute('aria-current','page');else nav?.removeAttribute('aria-current');if(isProject){
const rawSlug=hash.slice('#projects/'.length),slug=rawSlug==='launcher'?'minecraft':rawSlug,selected=projectDetails.find(n=>n.dataset.projectDetail===slug);
projectDetails.forEach(n=>n.hidden=n!==selected);q('#project-missing').hidden=!!selected;
document.title=(selected?.querySelector('h1')?.textContent||'Проекты')+' · ATRIUM Studio';
requestAnimationFrame(()=>{window.scrollTo({top:0,behavior:'instant'});if(!initial)selected?.querySelector('h1')?.focus({preventScroll:true})});
return;
}if(isNews){const slug=hash.startsWith('#news/')?hash.slice(6):'',a=articles.find(x=>x.id===(slug==='atrium-launcher'?'atrium-minecraft':slug));detail.hidden=!a;q('#news-list-view').hidden=!!a;if(a){showArticle(a);document.title=a.title+' · ATRIUM Studio'}else{document.title='Новости · ATRIUM Studio';status.hidden=articles.length>0;status.textContent=loaded?'Новости временно недоступны. Обнови страницу.':'Загрузка новостей…'}requestAnimationFrame(()=>window.scrollTo(0,0));}else{document.title='ATRIUM Studio — проекты команды';requestAnimationFrame(()=>{const id=hash.slice(1);const target=document.getElementById(id);if(id==='home'||!target)window.scrollTo(0,0);else target.scrollIntoView({block:'start',behavior:initial?'instant':'smooth'});});}}
function validArticles(value){if(!Array.isArray(value))throw Error('News list must be an array');const seen=new Set();return value.flatMap(x=>{if(!x||typeof x!=='object'||!/^([a-z0-9]+-)*[a-z0-9]+$/.test(x.id)||seen.has(x.id)||!dateLabel(x.date)||typeof x.title!=='string'||typeof x.summary!=='string')return [];seen.add(x.id);return [{id:x.id,date:x.date,title:x.title,summary:x.summary,body:Array.isArray(x.body)?x.body.filter(b=>typeof b==='string'):[x.summary],cover:safeCover(x.cover),links:Array.isArray(x.links)?x.links.filter(l=>l&&typeof l.label==='string'&&typeof l.url==='string'&&cleanUrl(l.url)):[]}]}).sort((a,b)=>b.date.localeCompare(a.date));}
async function load(){try{const response=await fetch('news.json',{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);articles=validArticles(await response.json());renderLists()}catch{status.textContent='Не удалось загрузить новости. Обнови страницу.'}finally{loaded=true;if(location.hash.startsWith('#news'))route();}}
window.addEventListener('hashchange',()=>route());route({initial:true});load();
const track=q('#project-track'),controls=q('#carousel-controls'),prev=q('#project-prev'),next=q('#project-next'),counter=q('#project-counter'),section=q('#projects');
const originals=()=>[...track.querySelectorAll(':scope > .project:not([data-carousel-copy])')];
const allCards=()=>[...track.querySelectorAll(':scope > .project')];
const mod=(n,m)=>((n%m)+m)%m;
let real=[],logical=0,looping=false,lastWidth=0,settleTimer=0,touching=false,requested=null;
counter.setAttribute('aria-live','polite');
counter.setAttribute('aria-atomic','true');
controls.insertBefore(counter,next);
const chevron=(button,direction)=>{
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','20');svg.setAttribute('height','20');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  path.setAttribute('d',direction<0?'M14.75 5.5 8.25 12l6.5 6.5':'M9.25 5.5 15.75 12l-6.5 6.5');
  path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2.3');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
  svg.append(path);button.replaceChildren(svg);button.setAttribute('aria-controls',track.id);
};
chevron(prev,-1);chevron(next,1);
function duplicate(card){
  const copy=card.cloneNode(true);
  copy.dataset.carouselCopy='';
  copy.setAttribute('aria-hidden','true');
  copy.setAttribute('tabindex','-1');
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  copy.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(n=>n.setAttribute('tabindex','-1'));
  return copy;
}
function position(index){
  const card=allCards()[index];
  return card?card.getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft:0;
}
function nearest(){
  const cards=allCards(),left=track.scrollLeft;
  let best=0,distance=Infinity;
  cards.forEach((card,i)=>{const d=Math.abs(card.getBoundingClientRect().left-track.getBoundingClientRect().left);if(d<distance){best=i;distance=d}});
  return best;
}
function showCounter(){
  const label=(logical+1)+' из '+real.length;
  if(counter.textContent!==label)counter.textContent=label;
}
function jump(index){track.scrollTo({left:position(index),behavior:'instant'})}
function settle(){
  clearTimeout(settleTimer);
  if(!looping||touching||!track.clientWidth)return;
  requested=null;
  const n=real.length,i=nearest();
  logical=mod(i-n,n);
  // Copies at both ends allow an uninterrupted native swipe. Move back to the
  // identical original arrangement only after scrolling has settled.
  if(i<n||i>=n*2)jump(n+logical);
  showCounter();
}
function schedule(){
  clearTimeout(settleTimer);
  if(looping&&!touching)settleTimer=setTimeout(settle,180);
}
function rebuild(){
  const width=track.clientWidth;
  if(!width){lastWidth=0;return;}
  const cards=originals();
  if(!cards.length){
    controls.hidden=true;counter.hidden=true;prev.disabled=true;next.disabled=true;
    track.querySelectorAll('[data-carousel-copy]').forEach(c=>c.remove());
    section.classList.remove('carousel-has-overflow');
    looping=false;real=[];lastWidth=width;return;
  }
  const same=cards.length===real.length&&cards.every((c,i)=>c===real[i]);
  if(same&&width===lastWidth)return;
  const active=real[logical];
  logical=Math.max(0,cards.indexOf(active));
  real=cards;lastWidth=width;
  clearTimeout(settleTimer);requested=null;
  track.querySelectorAll('[data-carousel-copy]').forEach(c=>c.remove());
  const gap=parseFloat(getComputedStyle(track).columnGap)||0;
  const stride=cards[0].getBoundingClientRect().width+gap;
  const slots=Math.max(1,Math.round((width+gap)/stride));
  looping=cards.length>slots;
  controls.hidden=!looping;counter.hidden=!looping;
  section.classList.toggle('carousel-has-overflow',looping);
  prev.disabled=next.disabled=!looping;
  if(looping){
    track.prepend(...cards.map(duplicate));track.append(...cards.map(duplicate));
    jump(cards.length+logical);
    showCounter();
  }else{
    logical=0;jump(0);
  }
}
function step(direction){
  if(!looping)return;
  const cards=allCards(),n=real.length;
  let i=requested??nearest();
  // Rapid button presses still advance one logical card per press.
  let target=i+direction;
  const max=cards.length-Math.max(1,Math.round((track.clientWidth+(parseFloat(getComputedStyle(track).columnGap)||0))/(cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0))));
  if(target<0||target>max){
    i=n+mod(i-n,n);jump(i);target=i+direction;
  }
  requested=target;
  track.scrollTo({left:position(target),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  schedule();
}
prev.onclick=()=>step(-1);next.onclick=()=>step(1);
track.addEventListener('scroll',schedule,{passive:true});
track.addEventListener('scrollend',settle,{passive:true});
track.addEventListener('touchstart',()=>{touching=true;requested=null;clearTimeout(settleTimer)},{passive:true});
const endTouch=()=>{touching=false;schedule()};
track.addEventListener('touchend',endTouch,{passive:true});
track.addEventListener('touchcancel',endTouch,{passive:true});
track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}});
new ResizeObserver(rebuild).observe(track);
new MutationObserver(rebuild).observe(track,{childList:true});
rebuild();
})();
