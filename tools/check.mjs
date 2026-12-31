// Check the actual HTML that will be served, independently of the generator.
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import { root, read, json } from './html.mjs';
import { pages, site, guides, combat } from '../src/catalog.mjs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

const files = fs.readdirSync(root+'docs',{recursive:true}).map(s=>s.replaceAll('\\','/'));
const expected=pages.map(p=>p.id+'.html');
assert.deepEqual(files.filter(f=>f.endsWith('.html')).sort(),expected.sort(), 'Набор страниц не совпадает с каталогом');
const links = [], ids = new Map(), checked = new Set(), connections=new Map();
const fail = [];
const privatePattern=/(?:\b[A-Z]:[\\/]|file:\/{2}|\/Users\/|\/home\/\w+\/|[\w.+-]+@[\w.-]+\.\w{2,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|-----BEGIN [\w ]*PRIVATE KEY|\.env\b|AELITE_INVESTOR)/i;
const blocked = /\.(?:zip|docx|pem|csv|ps1|exe|dll|log|bak|env|config|py|txt~|dump|map|sql)$/i;
for (const file of files) {
  if(blocked.test(file))fail.push('Недопустимый артефакт в docs/: '+file);
}
for (const name of ['tasks','glossary','properties']) {
  if (privatePattern.test(read('data/'+name+'.json')))fail.push('Проверьте личные данные в '+name);
}
for (const page of pages.filter(p=>p.file)) {
  const name='content/'+page.file;
  if (privatePattern.test(read(name)))fail.push('Проверьте личные данные в '+name);
}
let nTables=0, nNotes=0, nHeadings=0, nGuideTables=0;
for(const file of expected) {
  const html=read('docs/'+file);
  if (privatePattern.test(html)) fail.push('Проверьте закрытые данные в '+file);
  if (html.includes('\uFFFD')||html.includes('${')||html.includes('undefined.html'))fail.push('Кодировка или шаблон '+file);
  const win=new JSDOM(html).window;
  const doc=win.document;
  const all=sel=>[...doc.querySelectorAll(sel)];
  const check=(test,reason)=>{if(!test)fail.push(file+' — '+reason);};
  check(doc.documentElement.lang==='ru'&&doc.title.trim()&&all('h1').length===1, 'Нужны lang, title и один H1');
  const list=all('[id]').map(n=>n.id), known=new Set(list);
  check(known.size===list.length,'Повторы id: '+list.filter((id,i)=>list.indexOf(id)!==i));
  ids.set(file, known);
  connections.set(file,new Set());
  for(const a of all('a[href], img, link[href], script[src], use, [data-detail]')) {
    for(const attr of ['href','src','data-detail'])if(a.hasAttribute(attr)){
      const url=a.getAttribute(attr);
      check(url && !url.includes('undefined'), 'Пустая ссылка или шаблон ' + url);
      if (url.startsWith('https://')) {
        check(url===site.repo || a.rel.includes('noopener'),'Внешняя ссылка '+url);
      } else {
        links.push([file,url]);
        connections.get(file).add(url.split('#')[0]||file);
      }
    }
  }
  for(const selector of ['aria-controls','aria-labelledby','data-toggle','data-link','data-bookmark']) {
    for(const el of all('['+selector+']')) {
      const id=el.getAttribute(selector);
      check(!id||known.has(id), 'Отсутствует '+selector+' → '+id);
    }
  }
  for (const btn of all('button'))check(btn.getAttribute('aria-label')||btn.textContent.trim(),'Кнопка без подписи');
  const headings=all('.article :is(h2,h3,h4,h5,h6)');
  for (const h of headings) {
    check(h.id && h.querySelector('[data-link]')?.getAttribute('data-link')===h.id && h.querySelector('[data-bookmark]')?.getAttribute('data-bookmark')===h.id, 'Проверить действия у '+h.textContent);
  }
  nHeadings+=headings.length;
  check(all('.toc-links a').length===headings.length,'Оглавление не соответствует заголовкам');
  for(const t of all('table')) {
    nTables++;
    if(file.startsWith('guide-'))nGuideTables++;
    const cols=t.querySelectorAll('th').length;
    check(cols>0&&t.rows.length>1,'Структура таблицы');
    for(const row of t.rows)check(row.cells.length===cols,'Не совпадают столбцы в '+row.textContent.slice(0,55));
    for(const cell of t.querySelectorAll('td'))check(cell.hasAttribute('data-label'),'Ячейка без подписи');
  }
  for(const n of all('a.term')) {
    nNotes++;
    check(n.dataset.note && n.dataset.term && n.dataset.detail, 'Пустая сноска');
  }
  for(const [name,sel] of [['tasks','task'],['glossary','definition'],['properties','property']]) {
    if(file===name+'.html')check(all('.filter-item.'+sel).length===json(name).length,'Количество записей в '+name);
  }
  if(file==='combat-designer.html'){
    const lessons=all('.combat-lessons a').map(a=>a.getAttribute('href'));
    check(lessons.join('|')===combat.slice(1).map(c=>c.id+'.html').join('|'),'Порядок уроков Combat Designer');
    check(all('.combat-shot img[src="assets/combat/overview.png"][width="1676"][height="996"]').length===1,'Обновите координаты подсказок обзора Combat Designer');
  }
  for(const img of all('.combat-shot img')){
    check(img.alt && img.width && img.height && img.closest('a')?.getAttribute('href')===img.getAttribute('src'),'Проверьте подпись и ссылку на скриншот');
    check(img.closest('figure')?.querySelector('figcaption')?.textContent.trim(),'У скриншота нет пояснения');
  }
  if(file==='manual.html')check(all('.chapter-list a').length===guides.length,'Набор глав');
  check(!all('article a[href*=".md"], article a[href*=".docx"],article a[href*=".csv"]').length,'Ссылка на исходник');
  check(!all('article script, article iframe, article form, article [onclick]').length, 'Неожиданная разметка');
  win.close();
}
const search = JSON.parse(read('docs/assets/search-index.js').replace(/^window\.coldwakeIndex=/,'').replace(/;\s*$/,''));
for(const [url,title,,,,icon] of search){
  links.push(['index.html',url]);
  if(!title||!ids.get('index.html').has('i-'+icon))fail.push('Запись индекса — '+url+' '+icon);
}
for(const [from,href] of links) {
  const [page, hash]=href.split('#');
  const target=page || from;
  checked.add(target + (hash?'#'+hash:''));
  if (!files.includes(target) || (hash && !ids.get(target)?.has(decodeURIComponent(hash))))
    fail.push(from+' → '+href);
}
const seen=new Set(['index.html']);
for(const page of seen)for(const link of connections.get(page) || [])if(link.endsWith('.html'))seen.add(link);
for(const page of expected)if(page!=='404.html' && !seen.has(page))fail.push('Нет пути с главной до '+page);
for(const [,asset] of read('docs/assets/style.css').matchAll(/url\(\.\/([^)]+)\)/g))assert(files.includes('assets/'+asset),'Нет ресурса '+asset);
new Script(read('docs/assets/app.js'));
assert(!fail.length, 'Ошибки ('+fail.length+')\n' + fail.slice(0,35).join('\n'));
console.log(`Проверено страниц: ${expected.length}. Уникальных целей ссылок: ${checked.size}. Подразделов: ${nHeadings}. Таблиц: ${nTables} (из Word: ${nGuideTables}). Сносок: ${nNotes}.`);
