import fs from 'node:fs';
import MarkdownIt from 'markdown-it';
import { JSDOM } from 'jsdom';
import path from 'node:path';
import GithubSlugger, { slug } from 'github-slugger';
import { byId, byFile, pages, combat, practice } from '../src/catalog.mjs';
import { read, json, clean, pageUrl, tools, action, root, esc, icon } from './html.mjs';

export const tasks = json('tasks');
export const glossary = json('glossary');
export const fields = json('properties');
export const search = [];
export const articles = pages.filter(p => p.file);
const md = new MarkdownIt({ html: false, breaks:false, linkify:false });
const textOf = node => clean(node.textContent);
const inline = s => textOf(JSDOM.fragment(md.renderInline(s)));
const attributes = (el,attrs) => Object.entries(attrs).forEach(([name,value])=>el.setAttribute(name,value));
const headers = 'h2,h3,h4,h5,h6';

// Preserve saved links to sections renamed in the DarkMateria update.
const previousSections = {
  ui: {
    '3-нижние-панели-в-umg-designer': 'активный-интерфейс-dark-materia',
    '3d-карта-tab-в-designer': 'карта',
    'быстрая-настройка-боевого-hud-в-designer': 'активный-интерфейс-dark-materia',
    'как-добавить-запись-logs': 'записи-и-прогресс',
    'колесо-оружия-и-экран-смерти': '3-колесо-оружия-и-экран-смерти',
    'меню-tab-в-umg-designer': 'общая-верхняя-панель-в-wbp_darkmateriamenu',
    'прицел-крюк-компас-и-цель-в-umg-designer': 'активный-интерфейс-dark-materia'
  },
  settings: {'5-покрытие-43-полей-faelitesettingsstate': '5-покрытие-полей-faelitesettingsstate'}
};
const ids = new GithubSlugger();
const notes = new Map();

// Source headings remain addressable with the same fragments as on GitHub.
for (const p of articles) {
  const source = read('content/' + p.file);
  const html = md.render(source)
    .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
    .replace(/<p>&lt;a id=&quot;([\w-]+)&quot;&gt;&lt;\/a&gt;<\/p>/g, '<span class="anchor-alias" id="$1"></span>');
  const doc = p.doc = JSDOM.fragment(html);
  if (doc.querySelectorAll('h1').length !== 1) throw Error(p.file + ' — нужен один заголовок первого уровня');
  p.original = textOf(doc.querySelector('h1'));
  p.title ||= p.original;
  doc.querySelector('h1').remove();
  p.toc = [];
  ids.reset();
  for (const el of doc.querySelectorAll(headers)) {
    const title = textOf(el);
    el.id = ids.slug(title);
    p.toc.push({title, id:el.id, level:Number(el.localName[1])});
  }
  for (const [oldId, currentId] of Object.entries(previousSections[p.id] || {})) {
    const target = doc.getElementById(currentId);
    if (!target || doc.getElementById(oldId)) throw Error(p.id + ' — проверьте якорь ' + oldId);
    const anchor = doc.ownerDocument.createElement('span');
    anchor.id = oldId;
    anchor.className = 'anchor-alias';
    target.before(anchor);
  }
  p.targets = new Set([...doc.querySelectorAll('[id]')].map(el => el.id));
}

function findSource(item) {
  const page = byFile.get(item.file);
  if (!page) throw Error('Нужен материал ' + item.file);
  const title = inline(item.section);
  const section = page.toc.find(h => h.title === title);
  if (title && !section) throw Error(item.file + ' — проверьте ссылку на ' + item.section);
  return pageUrl(page, section?.id);
}

ids.reset();
for (const task of tasks) {
  task.href = findSource(task);
  task.id = ids.slug(task.title);
  search.push([pageUrl('tasks', task.id), task.title, 'Быстрые ответы · ' + task.category, task.path, task.aliases.join(' '), 'zap']);
}
for (const entry of glossary) {
  entry.id = slug(entry.term);
  entry.href = findSource(entry);
  search.push([pageUrl('glossary', entry.id), entry.term, 'Словарь', entry.definition, entry.aliases.join(' '), 'book-a']);
  for (const word of [entry.term, ...entry.aliases]) if (word.length >= 3)
    notes.set(word.toLowerCase(), entry);
}
ids.reset();
for (const f of fields) {
  f.id = ids.slug(f.owner + '-' + f.name);
  const spaced = f.name.replace(/([a-z])([A-Z])/g, '$1 $2');
  search.push([pageUrl('properties', f.id), f.name, 'Свойства Details · ' + f.system, [f.owner, f.category, f.tip].filter(Boolean).join(' · '), spaced, 'list-filter']);
}

// Mark only the first natural occurrence of a term. Never interrupt a path,
// a link, inline code, a command, or the user's copy/paste selection.
const matches = new RegExp(
  '(?<![\\p{L}\\p{N}_/])(' +
    [...notes.keys()].sort((a,b) => b.length - a.length)
      .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') +
  ')(?![\\p{L}\\p{N}_/])', 'giu');

function annotate(p) {
  const doc = p.doc;
  const seen = new Set();
  for (const el of doc.querySelectorAll('p,li,td')) {
    let used = false;
    function walk(node) {
      if (used || ['a','button','code','pre','em','script','ul','ol','table','label'].includes(node.localName)) return;
      if (node.nodeType !== 3) {
        for (const child of [...node.childNodes]) walk(child);
        return;
      }
      for (const hit of node.data.matchAll(matches)) {
        const entry = notes.get(hit[0].toLowerCase());
        if (!entry || seen.has(entry.id)) continue;
        seen.add(entry.id);
        const link=doc.ownerDocument.createElement('a');
        attributes(link,{class:'term',href:pageUrl('glossary',entry.id),'data-note':entry.definition,
          'data-term':entry.term,'data-detail':entry.href,'aria-haspopup':'dialog'});
        link.textContent=hit[0];
        node.replaceWith(node.data.slice(0,hit.index), link, node.data.slice(hit.index + hit[0].length));
        used = true;
        break;
      }
    }
    walk(el);
  }
}

function linkDocuments(p) {
  for (const link of p.doc.querySelectorAll('a[href]')) {
    const raw = decodeURIComponent(link.getAttribute('href'));
    if (/^https:\/\//.test(raw)) {
      attributes(link,{target:'_blank', rel:'noopener noreferrer'});
      continue;
    }
    let [file, hash] = raw.split('#');
    const name = file ? path.posix.normalize(path.posix.join(path.posix.dirname(p.file),file)) : p.file;
    let dest = name === 'DETAILS_PROPERTIES.csv' ? byId.get('properties') : byFile.get(name);
    if (name === 'manual/guide-01.md' && !hash && !p.num) {
      dest = byId.get(p.guide ? 'guide-' + String(p.guide).padStart(2,'0') : 'manual');
    }
    if (!dest) throw Error(p.file + ' — неизвестный документ ' + raw);
    if (hash && dest.original && hash === slug(dest.original)) hash = undefined;
    if (hash && !dest.targets?.has(hash)) throw Error(p.file + ' — недоступный раздел ' + raw);
    link.setAttribute('href', pageUrl(dest,hash));
    if (/^(?:docs\/)?[\w-]+\.md$/i.test(link.textContent)) link.textContent=dest.title;
    if (link.textContent === 'Маршрут проверки в Word') link.textContent='Маршрут проверки';
    if (/^§\d/.test(link.textContent)) {
      const heading = dest.toc?.find(x=>x.id===hash);
      link.title=heading?.title || dest.title;
    }
  }
}

for (const p of articles) {
  const doc=p.doc;
  linkDocuments(p);
  const records = [];
  let record = [pageUrl(p),p.title,p.group,'',p.original, p.num ? 'book-open':'file-text'];
  records.push(record);
  for (const node of [...doc.children]) {
    if (node.matches(headers)) {
      const title = textOf(node);
      record = [pageUrl(p,node.id), title, p.title, '', '', p.num ? 'book-open':'file-text'];
      records.push(record);
    } else {
      const s = textOf(node);
      if (s.startsWith('Для поиска —')) {
        record[4] += ' ' + s.slice(12);
        // Keep Ctrl+F keywords in search, spare readers repeated index lines.
        node.remove();
      } else if (s) record[3] = clean(record[3] + ' ' + s);
    }
  }
  search.push(...records);
  for (const [tableIndex,table] of doc.querySelectorAll('table').entries()) {
    const columns = [...table.querySelectorAll('thead th')];
    const n=columns.length;
    if (!n) throw Error(p.file + ' — таблица без заголовков');
    attributes(table,{'data-cols':n,role:'table'});
    const labels=columns.map(textOf);
    columns.forEach(th=>attributes(th,{scope:'col',role:'columnheader'}));
    for (const row of table.rows) {
      row.setAttribute('role','row');
      [...row.querySelectorAll('td')].forEach((cell,i)=>attributes(cell,{'data-label':labels[i],role:'cell'}));
    }
    const wrapper=doc.ownerDocument.createElement('div');
    attributes(wrapper,{class:'table-wrap',tabindex:0,role:'region','aria-label':`Таблица ${tableIndex+1} · ${labels.join(', ')}`});
    table.replaceWith(wrapper);
    wrapper.append(table);
  }
  for (const b of doc.querySelectorAll('blockquote')) {
    b.className=/^(?:Важно|Внимание|Осторожно|Ограничение)/.test(textOf(b)) ? 'warning' : 'note';
  }
  for (const el of doc.querySelectorAll('pre')) {
    const box=doc.ownerDocument.createElement('div');
    box.className='code-block';
    box.innerHTML=action('copy', 'Скопировать код','data-copy-code');
    el.replaceWith(box);
    box.append(el);
  }
  for (const e of doc.querySelectorAll('code')) {
    if (e.closest('a,pre,h2,h3,h4,h5,h6') || e.textContent.length < 3) continue;
    if (!/(?:\/[A-Za-z]|[_\.][A-Za-z]|[a-z][A-Z]|\b[A-Z][a-z]+ [A-Z]|^Aelite\|)/.test(e.textContent)) continue;
    attributes(e,{'data-code':'', title:'Нажмите, чтобы скопировать',role:'button',tabindex:'0'});
  }
  for (const item of doc.querySelectorAll('li')) {
    if (/^\[ \] /.test(item.textContent)) {
      const id = 'task-' + slug(textOf(item).slice(0,54));
      item.className='check-row';
      item.innerHTML=`<label><input type="checkbox" data-progress="${id}"><span>${item.innerHTML.replace(/^\[ \] /, '')}</span></label>`;
    }
  }
  annotate(p);
  if (p.step !== undefined || p.lesson !== undefined) {
    for (const img of doc.querySelectorAll('p > img:only-child')) {
      const file=img.getAttribute('src');
      if(!/^assets\/(?:combat|practice)\/[a-z0-9-]+\.png$/.test(file) || !img.alt || !img.title) throw Error('Проверьте иллюстрацию '+file);
      const bytes=fs.readFileSync(root+'docs/'+file);
      const w=bytes.readUInt32BE(16), h=bytes.readUInt32BE(20);
      const caption=img.title;
      img.removeAttribute('title');
      attributes(img,{width:w,height:h,loading:p.step===0?'eager':'lazy',decoding:'async'});
      const fig=doc.ownerDocument.createElement('figure');
      fig.className='combat-shot';
      fig.innerHTML=`<a href="${file}" aria-label="Увеличить — ${esc(img.alt)}">${img.outerHTML}<span>${icon('zoom-in')}</span></a><figcaption>${esc(caption)}</figcaption>`;
      // Only hide unused panel space in the preview. Keep the original in the viewer.
      const bottom = {walk:158, enemy:190,boss:190,hp:190,power:190,blast:240,fuse:239,mesh:150,gate:134,'gate-live':153,'exit-live':210,'director-live':190,'totem-live':180,'loot-live':183,'armor-live':183,'shell-live':183,'hook-pos':205,mode:328,tokens:300,arms:430,view:462,bob:380,'hud-class':360,'hud-color':427,map:303,walksound:355,'weapon-sound':274,'burst-kick':365,tracks:490,interface:195,projectiles:351,'gun-live':341,gun:378,primary:376,salvo:376}[file.split('/').pop().slice(0,-4)];
      if (bottom && w===786 && p.lesson !== undefined) {
        attributes(fig.querySelector('a'),{class:'details-preview',style:`aspect-ratio:${w}/${bottom+18}`});
      }
      img.parentElement.replaceWith(fig);
    }
    if(p.lesson===0) doc.getElementById('выбери-задачу').insertAdjacentHTML('afterend',
      '<nav class="combat-lessons" aria-label="Практические занятия">'+practice.slice(1).map(c=>
        `<a href="${pageUrl(c)}"><b>${String(c.lesson).padStart(2,'0')}</b><span><strong>${esc(c.title)}</strong><small>${esc(c.desc)}</small></span>${icon('chevron-right')}</a>`).join('')+'</nav>');
    if(p.step===0) doc.getElementById('уроки').insertAdjacentHTML('afterend',
      '<nav class="combat-lessons" aria-label="Уроки Combat Designer">'+combat.slice(1).map(c=>
        `<a href="${pageUrl(c)}"><b>0${c.step}</b><span><strong>${esc(c.title)}</strong><small>${esc(c.desc)}</small></span>${icon('chevron-right')}</a>`).join('')+'</nav>');
  }
  for (const node of doc.querySelectorAll(headers)) node.insertAdjacentHTML('beforeend',tools(node.id,textOf(node)));
  const box=doc.ownerDocument.createElement('div');
  box.append(doc);
  p.body=box.innerHTML;
  delete p.doc;
}
for (const p of pages.filter(p=>!p.file && p.id !== '404')) search.push([pageUrl(p),p.title,'Aelite','','',p.icon]);
