(() => {
'use strict';
// Static pages work without a runtime framework. All user state stays in this browser.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const listen = (element, type, cb, options) => element?.addEventListener(type, cb, options);
const html = document.documentElement;
const page = document.body.dataset.page;
const docTitle = document.body.dataset.title;
const make = (name, text, cls) => {
  const node=document.createElement(name);
  if (text) node.textContent=text;
  if (cls) node.className=cls;
  return node;
};
const glyph = name => {
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use');
  svg.setAttribute('class','icon');
  svg.setAttribute('aria-hidden','true');
  use.setAttribute('href','#i-'+name);
  svg.append(use);
  return svg;
};
const get = (key, fallback=null) => {
  try {return localStorage.getItem('cw.'+key) ?? fallback;} catch {return fallback;}
};
const put = (key, value) => {
  try {localStorage.setItem('cw.'+key,value);return true;} catch {return false;}
};
const decodeHash = () => {
  try {return decodeURIComponent(location.hash.slice(1));} catch {return '';}
};
const relative = (id='') => page+'.html'+(id ? '#'+id : '');
const toast = $('#toast');
let toastTimeout;
function notify(text) {
  toast.textContent=text;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout=setTimeout(()=>toast.classList.remove('show'),2100);
}
async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field=make('textarea');
    field.value=text;
    field.style.cssText='position:fixed;left:0;top:0;opacity:0';
    const focus=document.activeElement;
    document.body.append(field);
    field.select();
    let ok=false;
    try {ok=document.execCommand('copy');} catch {}
    field.remove();
    focus?.focus({preventScroll:true});
    if (!ok) {window.prompt('Скопируйте текст',text);return;}
  }
  notify(message || 'Скопировано');
}

// Sidebar and reading appearance.
const media=matchMedia('(max-width:960px)');
const sidebar=$('#sidebar'), openButton=$('[data-open-nav]');
function focusSidebar() {
  const active=$('[aria-current=page]',sidebar), list=$('#sections');
  if (!active || !list.clientHeight) return;
  const row=active.getBoundingClientRect(), region=list.getBoundingClientRect();
  if (row.bottom>region.bottom-15 || row.top<region.top+10)
    list.scrollTop+=row.top-region.top-region.height*.36;
}
function toggleNav(on) {
  document.body.classList.toggle('nav-open',on);
  openButton.setAttribute('aria-expanded',on);
  $('.scrim').hidden=!on;
  $('.shell').inert=on;
  if (on) {
    focusSidebar();
    $('[data-close-nav]',sidebar).focus();
  } else if (media.matches) openButton.focus({preventScroll:true});
}
listen(openButton,'click',()=>toggleNav(true));
$$('[data-close-nav]').forEach(x=>listen(x,'click',()=>toggleNav(false)));
listen(media,'change',()=>{if(document.body.classList.contains('nav-open'))toggleNav(false);focusSidebar();});
listen(document,'keydown',e=>{
  if (!document.body.classList.contains('nav-open')) return;
  if(e.key==='Escape') {toggleNav(false);return;}
  if(e.key==='Tab') {
    const nodes=$$('button, a[href]', sidebar).filter(n=>n.getClientRects().length);
    if(e.shiftKey && document.activeElement===nodes[0]) {e.preventDefault();nodes.at(-1)?.focus();}
    else if(!e.shiftKey && document.activeElement===nodes.at(-1)) {e.preventDefault();nodes[0]?.focus();}
  }
});
$$('[data-toggle]').forEach(btn=>listen(btn,'click',()=>{
  const section=document.getElementById(btn.dataset.toggle);
  section.hidden=!section.hidden;
  btn.setAttribute('aria-expanded',!section.hidden);
  if(!section.hidden) {
    const first=$('a',section);
    if (first?.getBoundingClientRect().bottom > $('#sections').getBoundingClientRect().bottom) {
      $('#sections').scrollTop+=Math.min(section.scrollHeight, $('#sections').clientHeight*.6);
    }
  }
}));
$$('[data-collapse]').forEach(btn=>listen(btn,'click',()=>{
  const closed=html.dataset.rail==='closed';
  html.dataset.rail=closed?'open':'closed';
  put('rail',html.dataset.rail);
  $(closed?'#sidebar [data-collapse]':'.open-rail').focus({preventScroll:true});
  if (closed) focusSidebar();
}));
document.fonts.ready.then(focusSidebar);
const themeButton=$('[data-theme-button]');
function setTheme() {
  const label=html.dataset.theme==='light'?'Тёмная тема':'Светлая тема';
  themeButton.title=label;
  themeButton.setAttribute('aria-label',label);
  $('meta[name=theme-color]').content=html.dataset.theme==='light'?'#f4f7fc':'#090e18';
}
setTheme();
listen(themeButton,'click',()=>{
  html.dataset.theme=html.dataset.theme==='light'?'dark':'light';
  put('theme',html.dataset.theme);
  setTheme();
});
function applyView(mode) {
  html.dataset.view=mode==='list'?'list':'grid';
  $$('button[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.view===html.dataset.view));
}
applyView(html.dataset.view);
$$('button[data-view]').forEach(btn=>listen(btn,'click',()=>{
  applyView(btn.dataset.view);
  put('view',html.dataset.view);
}));

// Bookmarks are plain page/fragment pairs. Don't allow external links from saved state.
const validHref = value => typeof value==='string' && /^[a-z0-9-]+\.html(?:#[^\s/?\\]*)?$/u.test(value);
function loadBookmarks() {
  try {
    const items=JSON.parse(get('saved','[]'));
    return items.filter(q=>q && validHref(q.href) && typeof q.title==='string');
  } catch {return [];}
}
function refreshSaved() {
  const saved=loadBookmarks(), savedSet=new Set(saved.map(s=>s.href));
  const count=$('#save-count');
  count.hidden=!saved.length;
  count.textContent=String(saved.length);
  for (const btn of $$('[data-bookmark]')) {
    const active=savedSet.has(relative(btn.dataset.bookmark));
    const label=active?'Удалить из закладок':'Добавить в закладки';
    btn.setAttribute('aria-pressed',active);
    btn.title=label;
    btn.setAttribute('aria-label', label + (btn.dataset.label?' — '+btn.dataset.label:''));
  }
  if(page!=='saved')return;
  $('#empty-saved').hidden=!!saved.length;
  const container=$('#saved-list');
  container.replaceChildren();
  for (const item of saved) {
    const row=make('div',null,'saved-item'), link=make('a'), remove=make('button',null,'icon-button');
    link.href=item.href;
    link.append(make('strong',item.label||item.title));
    if(item.label) link.append(make('small',item.title));
    remove.title='Удалить из закладок';
    remove.setAttribute('aria-label',remove.title+' — '+(item.label || item.title));
    remove.append(glyph('trash-2'));
    listen(remove,'click',()=>toggleBookmark(item.href));
    row.append(link,remove);
    container.append(row);
  }
}
function toggleBookmark(href,label='') {
  const saved=loadBookmarks();
  const index=saved.findIndex(q=>q.href===href);
  if(index<0) saved.unshift({href,label,title:docTitle});
  else saved.splice(index,1);
  if(!put('saved',JSON.stringify(saved))) {notify('Для закладок разрешите локальное хранилище браузера');return;}
  refreshSaved();
  notify(index<0?'Добавлено в закладки':'Закладка удалена');
}
refreshSaved();
listen(window,'storage',e=>{if(e.key==='cw.saved')refreshSaved();});
listen(window,'pageshow',e=>{
  if(!e.persisted)return;
  refreshSaved();
  html.dataset.theme=get('theme','dark');setTheme();
  html.dataset.rail=get('rail','open');
  applyView(get('view'));
  if(document.body.classList.contains('nav-open'))toggleNav(false);
});

for (const box of $$('[data-progress]')) {
  const key='progress.'+page+'.'+box.dataset.progress;
  box.checked=get(key)==='1';
  listen(box,'change',()=>put(key,box.checked?'1':'0'));
}
listen(document,'click',event=>{
  const el=event.target.closest('[data-link],[data-bookmark],[data-code],[data-copy-code],[data-copy-path]');
  if(!el)return;
  const data=el.dataset;
  if ('link' in data) {
    const base=location.protocol==='file:' ? document.body.dataset.public : document.baseURI;
    const url=new URL(relative(),base);
    copy(url.href + (data.link?'#'+data.link:''),'Ссылка скопирована');
  } else if ('bookmark' in data) toggleBookmark(relative(data.bookmark),data.label);
  else if ('copyCode' in data) copy($('pre',el.parentElement).textContent.trim(),'Код скопирован');
  else if ('copyPath' in data) copy($('span',el.parentElement).textContent.trim(),'Путь скопирован');
  else if ('code' in data && !window.getSelection()?.toString()) copy(el.textContent.trim());
});
listen(document,'keydown',e=>{
  if(e.target.matches('[data-code]') && (e.key==='Enter'|| e.key===' ')) {
    e.preventDefault();copy(e.target.textContent.trim());
  }
});

// Notes. Hover for a quick look. Click or Enter pins the definition.
const pop=$('#definition');
let activeTerm, pinned=false, closeTimer;
function closeTerm(restore=false) {
  clearTimeout(closeTimer);
  if(activeTerm) {
    activeTerm.setAttribute('aria-expanded','false');
    if(restore)activeTerm.focus({preventScroll:true});
  }
  pop.hidden=true;activeTerm=null;pinned=false;
}
function positionTerm() {
  if(!activeTerm)return;
  const rect=activeTerm.getBoundingClientRect(), bounds=pop.getBoundingClientRect();
  if(rect.bottom<$('.topbar').offsetHeight || rect.top>innerHeight) return closeTerm();
  const x=Math.max(12,Math.min(innerWidth-bounds.width-19,rect.left-16));
  const y=rect.bottom+bounds.height+21>innerHeight?rect.top-bounds.height-9:rect.bottom+9;
  pop.style.left=x+'px';
  pop.style.top=Math.max(10,Math.min(innerHeight-bounds.height-10,y))+'px';
}
function showTerm(term, pin=false) {
  if (pinned && !pin) return;
  closeTerm();
  activeTerm=term;pinned=pin;
  $('#term-title').textContent=term.dataset.term;
  $('p',pop).textContent=term.dataset.note;
  $('a',pop).href=term.dataset.detail;
  term.setAttribute('aria-expanded','true');
  pop.hidden=false;
  positionTerm();
}
function later() {
  clearTimeout(closeTimer);
  if(!pinned)closeTimer=setTimeout(()=>closeTerm(),210);
}
for (const term of $$('a.term')) {
  listen(term,'pointerenter',e=>{if(e.pointerType==='mouse')showTerm(term);});
  listen(term,'pointerleave',later);
  listen(term,'click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();
    if(activeTerm===term&&pinned) closeTerm(); else {
      showTerm(term,true);
      if(e.detail===0) $('a',pop).focus({preventScroll:true});
    }
  });
}
listen(pop,'pointerenter',()=>clearTimeout(closeTimer));
listen(pop,'pointerleave',later);
listen($('[data-close-term]'),'click',()=>closeTerm(true));
listen(document,'pointerdown',e=>{if(!e.target.closest('#definition,.term'))closeTerm();});
listen(document,'focusin',e=>{if(pinned&&!e.target.closest('#definition,.term'))closeTerm();});
listen(document,'keydown',e=>{if(e.key==='Escape' && activeTerm)closeTerm(pinned);});

// Contents and horizontal tables.
const toc=$$('.toc-links a');
const headings=$$('.article :is(h2,h3,h4,h5,h6)[id]');
const up=$('#back-up');
let ticking=false, currentIndex=-1;
function updateToc() {
  ticking=false;
  positionTerm();
  if(up)up.hidden=scrollY<innerHeight*.8;
  if (!headings.length) return;
  const threshold=$('.topbar').offsetHeight+65;
  let index=headings.findLastIndex(h=>h.getBoundingClientRect().top<=threshold);
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)index=headings.length-1;
  if(index===currentIndex)return;
  currentIndex=index;
  for(let i=0;i<toc.length;i++) {
    if(i===index)toc[i].setAttribute('aria-current','location');
    else toc[i].removeAttribute('aria-current');
  }
  const link=toc[index];
  if(link) {
    const r=link.getBoundingClientRect(), list=link.parentElement, parent=list.getBoundingClientRect();
    if(r.top<parent.top||r.bottom>parent.bottom)list.scrollTop+=r.top-parent.top-parent.height*.32;
  }
}
function scrolled(){
  if(!ticking){ticking=true;requestAnimationFrame(updateToc);}
}
listen(window,'scroll',scrolled,{passive:true});
listen(window,'resize',scrolled);
listen(window,'load',scrolled);
document.fonts.ready.then(scrolled);
$$('.toc-mobile a').forEach(link=>listen(link,'click',()=>{
  link.closest('details').open=false;
}));
const tableObserver=new ResizeObserver(entries=>{
  for (const {target:wrap} of entries) {
    const scrollable=wrap.scrollWidth>wrap.clientWidth+1;
    wrap.classList.toggle('scrollable',scrollable);
    if(scrollable)wrap.setAttribute('tabindex','0'); else wrap.removeAttribute('tabindex');
  }
});
$$('.table-wrap').forEach(el=>tableObserver.observe(el));

// Screenshot links still open the original PNG without JavaScript.
if ($('.combat-shot') && typeof HTMLDialogElement !== 'undefined') {
  const view=make('dialog'), bar=make('div'), frame=make('div','','combat-image');
  const zoom=make('button'), close=make('button','Закрыть'), caption=make('p'), picture=make('img');
  view.id='combat-view';
  view.setAttribute('aria-label','Скриншот Aelite');
  caption.id='combat-caption';
  view.setAttribute('aria-describedby',caption.id);
  bar.append(zoom,close);
  frame.append(picture);
  view.append(bar,frame,caption);
  document.body.append(view);
  function scale(full) {
    frame.classList.toggle('full',full);
    zoom.textContent=full?'Вписать в окно':'Исходный размер';
    frame.scrollTo(0,0);
  }
  for(const a of $$('.combat-shot a')) listen(a,'click',e=>{
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !view.showModal) return;
    e.preventDefault();
    picture.src=a.href;
    picture.alt=$('img',a).alt;
    caption.textContent=$('figcaption',a.parentNode).textContent;
    view.showModal();
    scale(false);
  });
  listen(zoom,'click',()=>scale(!frame.classList.contains('full')));
  listen(picture,'click',()=>zoom.click());
  listen(close,'click',()=>view.close());
  listen(view,'click',e=>{if(e.target===view)view.close()});
}

// Locations on the original 1676×996 capture of Dock.
const dockImage=$('.combat-shot img[src="assets/combat/overview.png"]');
if(dockImage) {
  const regions=[
    ['Открыть',101,3,97,38,'В World Outliner выбери ACD_01_Dock, затем нажми «Открыть». Имя стычки появится рядом с «Настройки».'],
    ['Волна',400,137,231,36,'Нажми «Настроить» под заголовком DOCK 01. Здесь задаются темп всей волны и состав отрядов.'],
    ['Враг',400,259,701,46,'Нажми строку 03 Salvo. Справа появятся количество, координаты и кнопка «+ Свой отряд».'],
    ['Темп',1129,215,542,134,'Выбери волну. В этом блоке меняется лимит живых, интервал выхода и порог перехода к следующей волне.'],
    ['Проверка',169,752,105,31,'Нажми «Проверить» сверху, затем открой эту вкладку внизу. Здесь собраны ошибки и предупреждения.'],
    ['Тест',514,2,140,39,'Зелёная кнопка запускает бой с начала. Для одной конкретной точки старта открой соседнее меню «Настройки» и выбери тест с выбранной волны.']
  ];
  const figure=dockImage.closest('figure'), frame=make('i','','combat-focus');
  const controls=make('div','','combat-tour'), hint=make('div','','combat-hint');
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','Показать на снимке');
  hint.setAttribute('aria-live','polite');
  frame.setAttribute('aria-hidden','true');
  dockImage.after(frame);
  figure.prepend(controls);
  figure.querySelector('figcaption').before(hint);
  for (const [label,x,y,w,h,tip] of regions) {
    const button=make('button',label);
    controls.append(button);
    listen(button,'click',()=>{
      for(const item of controls.children)item.setAttribute('aria-pressed',String(item===button));
      Object.assign(frame.style,{left:x/1676*100+'%',top:y/996*100+'%',width:w/1676*100+'%',height:h/996*100+'%'});
      hint.textContent=tip;
    });
  }
  controls.firstElementChild.click();
}

// Local exercises. Values are intentionally reset on reload.
function exercise(image, title, fields, result, note) {
  const fig = $(`.combat-shot img[src$="/${image}.png"]`)?.closest('figure');
  if (!fig) return;
  const section=make('section',null,'lab-calc'), row=make('div'), out=make('output');
  section.append(make('strong',title),row,out,make('small',note));
  const inputs=fields.map(([name,value,min])=>{
    const label=make('label',name), input=make('input');
    Object.assign(input,{type:'number',min,max:100000,step:'any',value});
    label.append(input);
    row.append(label);
    return input;
  });
  const update=()=>{
    out.textContent=inputs.every(i=>i.value && i.validity.valid)
      ? result(...inputs.map(i=>i.valueAsNumber)) : 'Проверь значения в полях.';
  };
  listen(row,'input',update);
  update();
  fig.after(section);
}
const labNumber=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2});
if(page==='lab-player') exercise('dash','Как далеко уйдёт герой?',[
  ['Скорость, см/с',2400,0],['Время, с',0.16,0]],
  (v,t)=>`Дистанция ≈ ${labNumber(v*t)} см`,
  'Умножаем скорость на время. Стены и изменение скорости сократят или изменят путь.');
if(page==='lab-vitals') exercise('loot-live','Сколько даст аптечка?',[
  ['До подбора, HP',60,0],['Предел, HP',100,1],['Amount',28,0]],
  (hp,max,n)=>hp>max?'Начальное здоровье выше предела.':`После подбора ${labNumber(Math.min(max,hp+n))} HP. Прибавка ${labNumber(Math.min(max-hp,n))} HP.`,
  'Попробуй поднять здоровье до 95 перед подбором. Считаем только обычное лечение в пределах Max Health.');
if(page==='lab-weapon') exercise('primary','Сколько попаданий нужно?',[
  ['Здоровье цели',220,1],['Damage за попадание',54,0.01]],
  (hp,d)=>`Попаданий до убийства — ${Math.ceil(hp/d)}. После первого останется ${labNumber(Math.max(0,hp-d))} HP.`,
  'Для одиночных попаданий без брони и множителей. Для Salvo учитывай урон только попавших снарядов.');

// Full-text search, no network requests to third parties.
const normalize = value => String(value).normalize('NFKC').toLowerCase().replaceAll('ё','е')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const compact = value => normalize(value).replaceAll(' ','');
const translitKeyboard = value => {
  const latin="qwertyuiop[]asdfghjkl;'zxcvbnm,.", rus="йцукенгшщзхъфывапролджэячсмитьбю";
  const [a,b]=/[а-яё]/i.test(value)?[rus,latin]:[latin,rus];
  return [...value.toLowerCase()].map(c=>a.includes(c)?b[a.indexOf(c)]:c).join('');
};
// Russian inflections and common editor terms. Precise identifiers still outrank aliases.
const stem = word => word.length<5 ? word : word.replace(/(иями|ами|ыми|ого|ему|ому|ением|ения|ению|ение|ами|ях|ов|ей|ом|ям|ий|ый|ой|ая|ые|ую|ть|ам|ах|и|ы|а|у|е|я|ю|ь)$/u,'');
const ignoreWords=new Set('а и на где как в к по для у из с во ли мне можно поменять изменить настроить сделать найти'.split(' '));
function tokenize(q) {
  const words=q.split(' ').filter(x=>x&&!ignoreWords.has(x)).slice(0,12);
  return words.length?words:q.split(' ').filter(Boolean).slice(0,12);
}

const localInput=$('[data-filter]');
let resetFilters = ()=>{};
if(localInput) {
  const rows=$$('.filter-item').map(el=>{
    const text=normalize((el.dataset.keys||'')+' '+(el.dataset.cat||'')+' '+el.textContent);
    return {el,text,short:text.replaceAll(' ','')};
  });
  const tags=$$('[data-tag]'), selects=$$('[data-select]');
  let tag='';
  function applyFilters() {
    const query=normalize(localInput.value);
    const words=tokenize(query).map(stem);
    const single=query.replaceAll(' ','');
    let shown=0;
    for (const {el,text,short} of rows) {
      const match=(!tag||el.dataset.cat===tag) && selects.every(s=>!s.value||s.value===el.dataset[s.dataset.select])
        && (!query||short.includes(single)||words.every(w=>text.includes(w)));
      el.hidden=!match;
      if(match)shown++;
    }
    $('.filter-total').textContent=shown+' из '+rows.length;
    $('.no-match').hidden=shown>0;
    for (const t of tags)t.setAttribute('aria-pressed',t.dataset.tag===tag);
  }
  resetFilters=()=>{
    tag='';localInput.value='';
    for(const s of selects)s.value='';
    applyFilters();
  };
  listen(localInput,'input',applyFilters);
  for (const t of tags)listen(t,'click',()=>{tag=t.dataset.tag;applyFilters();});
  for (const s of selects)listen(s,'change',applyFilters);
  listen($('[data-reset]'),'click',()=>{resetFilters();localInput.focus();});
  applyFilters();
}

const dialog=$('#search-dialog'), query=$('#query'), results=$('#results'), statusLine=$('#search-status');
let index, loading, active=-1, resultLinks=[], queryTimer;
const examples=['start','tasks','manual','cheatsheet','glossary','properties'];
async function ensureIndex() {
  if(index)return;
  if(!loading) loading = new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='assets/search-index.js';
    script.onload=resolve;
    script.onerror=()=>{loading=null;script.remove();reject(Error('Нет индекса'));};
    document.head.append(script);
  });
  await loading;
  if(index)return;
  index=window.coldwakeIndex.map(([href,title,section,content,keywords,icon])=>{
    const t=normalize(title), group=normalize(section), extra=normalize(keywords), body=normalize(content);
    return {href,title,section,content,icon,t,group,extra,body,
      short:t.replaceAll(' ',''), bp:icon==='list-filter'&&href.includes('#')};
  });
  delete window.coldwakeIndex;
}
function score(item, q, joined, terms) {
  const {t,short,body,group,extra,bp}=item;
  let points=0;
  if(t===q) points+=250;
  else if(short===joined)points+=218;
  else if(t.startsWith(q))points+=115;
  else if(t.includes(q))points+=77;
  else if(short.includes(joined))points+=60;
  if(q.length>1) {
    if(extra===q)points+=85;
    else if(extra.includes(q))points+=52;
    if(body.includes(q))points+=38;
    if(group===q)points+=24;
  }
  // Prefer one coherent match to disconnected words scattered across a long chapter.
  let found=0;
  for(const [w,root] of terms) {
    if(t.includes(w)) points+=34;
    else if(w!==root && t.includes(root))points+=23;
    else if(extra.includes(w))points+=21;
    else if(group.includes(root))points+=12;
    else if(extra.includes(root))points+=11;
    else if(body.includes(w))points+=8;
    else if(w!==root && body.includes(root))points+=5;
    else if(short.includes(joined)){points+=10;}
    else return 0;
    found++;
  }
  if(!found)return 0;
  if(item.icon==='zap')points+=25;
  if(item.icon==='book-a')points+=9;
  if(!item.href.includes('#'))points+=10;
  if(bp)points-=16;
  if(body.length>2400)points-=3;
  return points;
}
function ranked(q) {
  const words=tokenize(q).map(w=>[w,stem(w)]);
  const joined=q.replaceAll(' ','');
  const matches=[];
  for(const item of index) {
    const points=score(item,q,joined,words);
    if(points>0)matches.push({item,points});
  }
  matches.sort((a,b)=>b.points-a.points || a.item.title.length-b.item.title.length);
  return matches;
}
function highlight(node,text,words) {
  const str=text.toLowerCase().replaceAll('ё','е');
  let at=0;
  const ranges=[];
  for (const word of words) {
    if(!word) continue;
    const pos=str.indexOf(word);
    if(pos>=0) ranges.push([pos,pos+word.length]);
  }
  for(const [start,end] of ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1])) {
    if(start<at)continue;
    node.append(text.slice(at,start),make('mark',text.slice(start,end)));
    at=end;
  }
  node.append(text.slice(at));
}
function snippet(item,words) {
  const text=item.content;
  const lower=text.toLowerCase().replaceAll('ё','е');
  let i=lower.indexOf(words.join(' '));
  if(i<0) {
    const longest=[...words].sort((a,b)=>b.length-a.length).find(word=>lower.includes(word));
    i=longest ? lower.indexOf(longest) : 0;
  }
  const start=Math.max(0,i-42);
  return (start?'…':'') + text.slice(start,start+156)+(text.length>start+156?'…':'');
}
function selectResult(pos, scroll=false) {
  if (!resultLinks.length)return;
  resultLinks[active]?.setAttribute('aria-selected','false');
  active=(pos+resultLinks.length)%resultLinks.length;
  const el=resultLinks[active];
  el.setAttribute('aria-selected','true');
  query.setAttribute('aria-activedescendant',el.id);
  if(scroll)el.scrollIntoView({block:'nearest'});
}
function closeSearch() {
  clearTimeout(queryTimer);
  if(dialog.open)dialog.close();
}
function renderResults() {
  if(!index || !dialog.open)return;
  const raw=query.value.trim().slice(0,128);
  let q=normalize(raw);
  let found, label='';
  if(!q) {
    label='Быстрые переходы';
    found=examples.map(id=>index.find(x=>x.href===id+'.html'));
  } else {
    let list=ranked(q);
    if(!list.length && q.length>2) {
      const other=normalize(translitKeyboard(raw));
      if(other&&other!==q) {
        list=ranked(other);
        if(list.length) {q=other;label='В другой раскладке — «'+other+'»';}
      }
    }
    found=list.slice(0,50).map(m=>m.item);
    if (!label)label=list.length===0?'Нет совпадений':list.length>50?'Первые 50 из '+list.length:'Найдено — '+list.length;
  }
  statusLine.textContent=label;
  results.replaceChildren();
  results.scrollTop=0;
  resultLinks=[];active=-1;
  query.removeAttribute('aria-activedescendant');
  if(!found.length) {results.append(make('p','Попробуйте другое название, например «рывок» или MaxDashCharges.'));return;}
  const words=q?tokenize(q):[];
  for (const [pos,item] of found.entries()) {
    const a=make('a'), label=make('span'), headline=make('strong'), detail=make('em');
    a.id='result-'+pos;
    a.setAttribute('role','option');a.tabIndex=-1;
    a.setAttribute('aria-selected','false');
    a.href=item.href;
    highlight(headline,item.title,words);
    if(q)label.append(make('small',item.section));
    label.append(headline);
    if(q&&item.content) {
      highlight(detail,snippet(item,words),words);
      label.append(detail);
    }
    const enter=glyph('corner-down-left');
    enter.classList.add('return-key');
    a.append(glyph(item.icon),label,enter);
    listen(a,'pointermove',ev=>{if(ev.pointerType==='mouse' && active!==pos)selectResult(pos);});
    listen(a,'click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      e.preventDefault();
      closeSearch();
      if(item.href.split('#')[0]===relative()) {
        resetFilters();
        if(!item.href.includes('#')) {
          history.pushState(null,'',item.href);scrollTo(0,0);
        } else if (item.href!==relative(decodeHash()))location.href=item.href;
        reveal(item.href.split('#')[1]||'',q);
      } else {
        try{sessionStorage.setItem('cw.jump',JSON.stringify({href:item.href,q,time:Date.now()}));}catch{}
        location.href=item.href;
      }
    });
    results.append(a);resultLinks.push(a);
  }
  selectResult(0);
}
async function openSearch() {
  if(dialog.open)return;
  if(document.body.classList.contains('nav-open'))toggleNav(false);
  closeTerm();
  query.value='';
  statusLine.textContent='Подготовка поиска…';
  resultLinks=[];active=-1;
  results.replaceChildren();
  dialog.showModal();
  query.focus();
  try {
    await ensureIndex();
    renderResults();
  } catch {
    statusLine.textContent='Не удалось загрузить поиск. Закройте окно и повторите попытку.';
  }
}
listen($('[data-search]'),'click',openSearch);
listen($('[data-close-search]'),'click',closeSearch);
listen(dialog,'click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSearch();
});
listen(query,'input',()=>{
  clearTimeout(queryTimer);
  queryTimer=setTimeout(()=>{queryTimer=null;renderResults();},55);
});
listen(query,'keydown',event=>{
  if(event.isComposing)return;
  if(['ArrowDown','ArrowUp','Enter'].includes(event.key)) {
    event.preventDefault();
    if(queryTimer){clearTimeout(queryTimer);queryTimer=null;renderResults();}
    if(event.key==='Enter')resultLinks[active]?.click();
    else selectResult(active+(event.key==='ArrowDown'?1:-1),true);
  }
});
listen(document,'keydown',e=>{
  const typing=e.target.matches('input, textarea, select, [contenteditable=true]');
  const command=(e.ctrlKey||e.metaKey)&&e.code==='KeyK';
  if(command||(!typing && e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)) {
    e.preventDefault();
    if(!dialog.open)openSearch();
    else query.select();
  }
});
listen(window,'pagehide',closeSearch);
if(navigator.platform?.startsWith('Mac')) {
  $('.search-launch kbd').textContent='⌘ K';
}

// On arrival from search, draw attention to the actual paragraph or table row.
function reveal(hash, q='') {
  const section=hash?document.getElementById(hash):$('.article');
  if(!section)return;
  if (section.hidden && section.matches('.filter-item'))resetFilters();
  const linkedItem=section.matches('.filter-item');
  let target=section;
  if(q && !linkedItem && !normalize(section.matches('.article')?'':section.textContent).includes(q)) {
    const words=tokenize(q).map(stem);
    const near=[];
    let next=section.matches('.article')?section.firstElementChild:section.nextElementSibling;
    while(next && !next.matches('h2,h3,h4,h5,h6')) {
      if(next.matches('p,pre'))near.push(next);
      else near.push(...$$('tr,li,p',next));
      next=next.nextElementSibling;
    }
    target=near.find(el=>normalize(el.textContent).includes(q)) ||
      near.find(el=>words.length&&words.every(w=>normalize(el.textContent).includes(w))) || section;
  }
  if (!target.matches('.article')) {
    if(linkedItem || target!==section || hash)target.scrollIntoView({block:linkedItem?'center':'start'});
    if (q || linkedItem) {
      target.classList.add('flash');setTimeout(()=>target.classList.remove('flash'),2300);
    }
  }
}
listen(window,'hashchange',()=>{
  const id=decodeHash();
  const target=document.getElementById(id);
  if(target?.matches('.filter-item'))reveal(id);
});
listen(window,'load',async()=>{
  await document.fonts.ready;
  let jump;
  try {
    jump=JSON.parse(sessionStorage.getItem('cw.jump'));
    sessionStorage.removeItem('cw.jump');
  }catch{}
  const hash=decodeHash();
  if(jump && jump.href===relative(hash) && Date.now()-jump.time<15000)reveal(hash,jump.q);
  else if(hash && document.getElementById(hash)?.matches('.filter-item'))reveal(hash);
});

})();
