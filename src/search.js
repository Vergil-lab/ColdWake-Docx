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
