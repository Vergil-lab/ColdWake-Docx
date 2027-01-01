import { site, systems, combat, practice, guides, byId, extra } from '../src/catalog.mjs';
import { esc, pageUrl, icon, action, copyLink, save, go, line, tools } from './html.mjs';
import { tasks, glossary, fields } from './content.mjs';

const arrow = () => icon('arrow-right');
const right = () => icon('chevron-right');
const row = (id, label, active, iconName, cls='') =>
  `<a class="nav-link ${cls}" href="${pageUrl(id)}"${active ? ' aria-current="page"' : ''}>${iconName ? icon(iconName) : ''}<span>${esc(label || byId.get(id).title)}</span></a>`;
const title = (p) => p.id==='index' ? 'Документация ' + site.project : p.title;

function navigation(p) {
  function item(id, label) { return row(id, label, id===p.id, byId.get(id).icon); }
  function folder(id, ids, label, name, link = true) {
    const active = ids.includes(p.id);
    const open = active || p.id === id;
    const attr = `data-toggle="nav-${id}" aria-controls="nav-${id}" aria-expanded="${open}"`;
    const arrow = link ? action('chevron-right', 'Подразделы «' + label + '»', attr, 'nav-expand') :
      `<button class="nav-link nav-toggle" ${attr}>${icon(name)}<span>${label}</span>${right()}</button>`;
    return `<div class="nav-folder${active ? ' parent-active' : ''}">
      <div class="nav-parent">${link ? row(id,label,p.id===id,name) : ''}${arrow}</div>
      <div class="nav-children" id="nav-${id}" ${open?'':'hidden'}>${ids.map(sub => {
        const child = byId.get(sub);
        return row(sub, (child.num ? child.num+'  ' : '') + child.title, sub===p.id);
      }).join('')}</div>
    </div>`;
  }
  const dev = extra.filter(e=>e.group==='Разработка').map(e=>e.id);
  return `<aside id="sidebar" aria-label="Навигация по документации">
    <div class="brand-row"><a href="index.html" class="brand"><img src="assets/mark.svg" alt="" width="40" height="37">${esc(site.studio)}</a>
      ${action('x','Закрыть меню','data-close-nav','icon-button mobile-only')}</div>
    <nav id="sections" aria-label="Разделы">
      <div class="nav-group">
        ${item('index','Обзор') + item('start') + item('designer','Обновления')}
        ${folder('practice',practice.slice(1).map(c=>c.id),'Практикум','graduation-cap')}
        ${folder('combat-designer',combat.slice(1).map(c=>c.id),'Combat Designer','swords')}
        ${folder('manual',guides.map(g=>g.id),'Руководство','book-open')}
        ${item('tasks')}
      </div>
      <div class="nav-group"><h2>Игровые системы</h2>
      ${systems.map(s => {
        const subs = {player:['health','arden-s7'],encounters:['blockout'],pickups:['barrels'],ui:['darkmateria']}[s.id] || [];
        return subs.length ? folder(s.id,subs,s.title,s.icon) : item(s.id);
      }).join('')}</div>
      <div class="nav-group"><h2>Справочники</h2>
        ${item('cheatsheet','Шпаргалка') + item('glossary')}
        ${folder('details',['properties','priorities'],'Панель Details','settings-2')}
        ${item('authoring')}
        ${folder('development',dev,'Разработка','code-xml',false)}
      </div>
    </nav>
    <div class="sidebar-footer">
      <a href="${site.repo}" class="repo" target="_blank" rel="noopener noreferrer" aria-label="Репозиторий на GitHub, новая вкладка">${icon('github')}GitHub${icon('arrow-up-right')}</a>
      ${action('panel-left-close','Свернуть меню','data-collapse','icon-button desktop-only')}
    </div>
  </aside><div class="scrim" data-close-nav hidden></div>`;
}

function topbar(p) {
  return `<header class="topbar"><div class="bar-content">
    ${action('menu','Открыть меню','data-open-nav aria-expanded="false" aria-controls="sidebar"','icon-button mobile-only')}
    <a class="brand mobile-only" href="index.html"><img src="assets/mark.svg" width="32" height="30" alt="">${esc(site.studio)}</a>
    ${action('panel-left-open','Развернуть меню','data-collapse','icon-button open-rail')}
    <button class="search-launch" data-search aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k">
      ${icon('search')}<span>Поиск по документации</span> <kbd>Ctrl K</kbd>
    </button>
    <div class="top-actions">
      <a aria-label="Закладки" class="bookmarks-link${p.id==='saved'?' current':''}" href="saved.html">${icon('bookmark')}<span>Закладки</span><small id="save-count" hidden></small></a>
      <span class="divider"></span>
      <button type="button" class="icon-button theme" data-theme-button title="Светлая тема" aria-label="Светлая тема">${icon('sun','for-dark')}${icon('moon','for-light')}</button>
    </div>
  </div></header>`;
}
function home() {
  const featured = ['Изменить скорость бега','Изменить общий запас патронов','Задать здоровье врага','Изменить состав волны','Переместить элемент боевого HUD','Заменить звук шагов'];
  return `<div class="overview">
    <section class="cover" aria-labelledby="home-title">
      <div class="cover-content">
        ${line('Unreal Engine 4.27.2')}
        <h1 id="home-title">Документация ${esc(site.project)}</h1>
        <p>Руководства и справочники для геймдизайнеров</p>
        <div class="hero-buttons">
          ${go('start','Быстрый старт'+arrow(),'btn primary')}
          ${go('cheatsheet',icon('zap')+'Шпаргалка','btn secondary')}
        </div>
      </div>
    </section>
    <a class="combat-entry" href="practice.html">${icon('graduation-cap')}<span><strong>Практикум Aelite</strong><span>14 занятий на примерах игры · скриншоты, упражнения и проверка результата</span></span>${right()}</a>
    <a class="combat-entry" href="combat-designer.html">${icon('swords')}<span><strong>Combat Designer</strong><span>От первой волны до готовой арены · 8 уроков со скриншотами</span></span>${right()}</a>
    <section class="systems" aria-labelledby="systems-heading">
      <div class="section-head"><h2 id="systems-heading">Игровые системы</h2>
        <div class="view-switch" role="group" aria-label="Вид разделов">
          ${action('layout-grid','Плитки','data-view="grid" aria-pressed="true"')}
          ${action('list','Список','data-view="list" aria-pressed="false"')}
        </div>
      </div>
      <div class="system-grid" id="systems">${systems.map((s,index) => `
        <a href="${pageUrl(s)}" class="system-item" data-system="${s.id}">
          <span class="system-text"><strong>${esc(s.title)}</strong><span>${esc(s.desc)}</span></span>
          <span class="blueprint" aria-hidden="true" style="--sprite-x:${index%3*50}%;--sprite-y:${Math.floor(index/3)*50}%"></span>
          ${icon('arrow-up-right','open-card')}
        </a>`).join('')}</div>
    </section>
    <section class="frequent" aria-labelledby="frequent-heading">
      <div class="section-head"><h2 id="frequent-heading">Частые задачи</h2>${go('tasks','Все задачи'+arrow(),'text-link')}</div>
      <div class="quick-grid">${featured.map(t => {
        const task=tasks.find(q=>q.title===t);
        if (!task) throw Error('Обновите подборку частых задач — '+t);
        return `<a href="${pageUrl('tasks', task.id)}">${icon('arrow-up-right')}<span>${esc(t)}</span></a>`;
      }).join('')}</div>
    </section>
  </div>`;
}
function crumbs(p) {
  return `<nav aria-label="Хлебные крошки" class="crumbs">${go('index','Обзор')}${right()}${p.lesson > 0 ? go('practice')+right()+'<span>Занятие '+p.lesson+'</span>' : p.step > 0 ? go('combat-designer')+right()+'<span>Урок '+p.step+'</span>' : p.num ? go('manual') + right() + '<span>Глава ' + p.num + '</span>' : '<span>' + esc(p.group) + '</span>'}</nav>`;
}
function head(p, subtitle='') {
  return `<header class="page-head">
    <div class="page-tools">${crumbs(p)}<div class="page-buttons">${save()}${copyLink()}</div></div>
    <h1>${esc(p.title)}</h1>${subtitle ? `<p>${subtitle}</p>` : ''}
  </header>`;
}

function tableOfContents(p) {
  if (!p.toc?.length) return '';
  const min = Math.min(...p.toc.map(h=>h.level));
  const links = p.toc.map(h=>`<a class="toc-level-${h.level-min}" href="#${esc(h.id)}">${esc(h.title)}</a>`).join('');
  return `<aside class="on-page">
    <details class="toc-mobile"><summary>${icon('list')}На этой странице${icon('chevron-down')}</summary><nav aria-label="Содержание статьи">${links}</nav></details>
    <nav class="toc-main" aria-label="Содержание статьи"><h2>На этой странице</h2><div class="toc-links">${links}</div>
      <a class="jump-up" href="#top">${icon('arrow-up')}К началу</a>
    </nav></aside>`;
}

function article(p) {
  const lab=practice.find(l=>l.related.includes(p.id));
  const neighbors = p.lesson!==undefined ? [practice[p.lesson-1],practice[p.lesson+1]].filter(Boolean) : p.step !== undefined ? [combat[p.step-1],combat[p.step+1]].filter(Boolean) : p.num ? [guides[Number(p.num)-2],guides[Number(p.num)]].filter(Boolean) : [];
  const related = p.related?.length ? `<div class="related"><strong>По теме</strong>${p.related.map(id=>go(id,(byId.get(id).num?'Глава '+byId.get(id).num+' · ':'')+esc(byId.get(id).title)+right())).join('')}</div>` : '';
  const direction = neighbors.map(next => {
    const prev = p.num ? next.num < p.num : (next.lesson ?? next.step) < (p.lesson ?? p.step);
    return `<a href="${pageUrl(next)}" class="${prev?'prev':'next'}"><small>${prev?'← Назад':'Далее →'}</small><span>${(next.lesson ?? next.step)===0?'':(next.num || next.lesson || next.step)+' · '}${esc(next.title)}</span></a>`;
  }).join('');
  const guide = p.guide && byId.get('guide-'+String(p.guide).padStart(2,'0'));
  const intro = p.id==='encounters' || p.id==='designer' ? go('combat-designer',icon('swords')+'<span>Combat Designer · пошаговые уроки со скриншотами</span>'+right(),'guide-link') : '';
  const chapter = guide ? `<a class="guide-link" href="${pageUrl(guide)}">${icon('book-open')}<span>Глава ${guide.num} · ${esc(guide.title)}</span>${right()}</a>` :
    p.id==='cheatsheet' ? `<a class="guide-link" href="tasks.html">${icon('zap')}<span>Найти настройку по задаче</span>${right()}</a>` : '';
  return `<div class="reading-layout${p.toc.length ? '' : ' no-toc'}">
      ${head(p)}
      ${tableOfContents(p)}
      <article class="article">${lab?go(lab.id,icon('graduation-cap')+'<span>Практикум · '+esc(lab.title)+'</span>'+right(),'guide-link'):''}${intro}${chapter}${p.body}
        ${related}${direction ? `<nav class="chapter-nav" aria-label="Соседние главы">${direction}</nav>` : ''}
      </article>
    </div>`;
}

function manual(p) {
  return head(p,'Пошаговые инструкции, примеры настроек и проверки в Unreal Editor.') +
    `<div class="chapter-list">${guides.map(g => `<a href="${pageUrl(g)}"><span class="chapter-number">${g.num}</span><span>${esc(g.title)}</span>${right()}</a>`).join('')}</div>`;
}

function filters(label, extra='') {
  return `<div class="filters"><label class="filter-input">${icon('search')}<input type="search" data-filter autocomplete="off" placeholder="${label}" aria-label="${label}"></label>${extra}
    <span class="filter-total" aria-live="polite"></span></div>`;
}
const noMatch = () => `<div class="no-match" hidden>${icon('search')}<p>Совпадений нет</p><button class="btn muted" data-reset>Сбросить фильтры</button></div>`;
function taskList(p) {
  const tags = ['Все', ...new Set(tasks.map(q=>q.category))].map((c,i) =>
    `<button class="chip" data-tag="${i?esc(c):''}" aria-pressed="${i===0}">${esc(c)}</button>`).join('');
  return head(p,'Выберите задачу, чтобы найти нужный объект, вкладку и поле в редакторе.') +
    filters('Найти задачу или параметр') + `<div class="chips" role="group" aria-label="Категории">${tags}</div>
    <div class="task-list">${tasks.map(q=>`<section class="filter-item task" data-cat="${esc(q.category)}" data-keys="${esc(q.aliases.join(' '))}" id="${q.id}">
      <div class="item-head"><h2>${esc(q.title)}</h2>${tools(q.id,q.title)}</div>
      <div class="path"><span>${esc(q.path).replaceAll('→','<b>→</b>')}</span>${action('copy','Скопировать путь','data-copy-path')}</div>
      <div class="task-tail"><span>${esc(q.category)}</span><a class="text-link" href="${q.href}">Открыть инструкцию${arrow()}</a></div>
    </section>`).join('')}</div>${noMatch()}`;
}

function dictionary(p) {
  return head(p,'Термины Unreal Engine и названия игровых механик Aelite. В статьях их можно узнать по пунктирному подчёркиванию.') +
    filters('Найти термин или сокращение') +
    `<div class="definition-list">${glossary.map(g=>`<section class="filter-item definition" data-keys="${esc(g.aliases.join(' '))}" id="${g.id}">
      <div class="item-head"><h2>${esc(g.term)}</h2>${tools(g.id,g.term)}</div>
      <p>${esc(g.definition)}</p>
      <a href="${g.href}" class="text-link">${esc(byId.get(g.href.split('.')[0]).title)}${arrow()}</a>
    </section>`).join('')}</div>${noMatch()}`;
}

function properties(p) {
  const systems = [...new Set(fields.map(f=>f.system))].sort();
  const labels = {config:'Настройка', 'runtime/API':'Runtime / API', state:'Состояние', visible:'Для просмотра'};
  const select = (name, title, opts) => `<select aria-label="${title}" data-select="${name}"><option value="">${title}</option>${opts.map(([val,label])=>`<option value="${esc(val)}">${esc(label)}</option>`).join('')}</select>`;
  return head(p, 'Ведомость отражает состояние на указанном этапе. Текущие значения сверяйте в Blueprint. ' + go('priorities','Как применяются настройки','text-link')) +
    filters('Имя свойства или класса', select('cat','Все системы',systems.map(s=>[s,s])) + select('scope','Все типы',Object.entries(labels))) +
    `<div class="property-list">${fields.map(f=>`<section class="property filter-item" id="${esc(f.id)}" data-cat="${esc(f.system)}" data-scope="${esc(f.scope)}">
      <div class="item-head"><h2><code data-code role="button" tabindex="0" title="Скопировать имя">${esc(f.name)}</code></h2>${tools(f.id,f.name+' · '+f.owner)}</div>
      <div class="field-meta">${esc(f.system)} / ${esc(f.owner)} · ${esc(labels[f.scope])} · ${esc(f.stage)}</div>
${f.category ? `      <div class="field-cat">${esc(f.category.replaceAll('|',' → '))}</div>` : ''}
${f.tip ? `      <p>${esc(f.tip)}</p>` : ''}
    </section>`).join('')}</div>${noMatch()}`;
}

function special(p) {
  if (p.id === 'saved') return `<div class="saved-page"><h1>Закладки</h1><p class="lead">Страницы и разделы, сохранённые в этом браузере.</p>
    <div id="saved-list"></div><div class="empty" id="empty-saved">${icon('bookmark')}<h2>Пока нет закладок</h2><p>Нажмите значок закладки в начале статьи или рядом с заголовком раздела.</p>${go('index','К обзору','btn primary')}</div></div>`;
  return `<div class="empty not-found">${line('404')}<h1>Страница не найдена</h1><p>Откройте обзор или воспользуйтесь поиском.</p>${go('index','К обзору','btn primary')}</div>`;
}

function dialogs() {
  return `<dialog id="search-dialog" aria-label="Поиск по документации">
    <div class="dialog-input">${icon('search')}<input id="query" role="combobox" aria-expanded="true" aria-controls="results" aria-autocomplete="list" aria-label="Поисковый запрос" placeholder="Раздел, параметр или Blueprint" type="text" autocomplete="off" spellcheck="false">
      <button data-close-search><kbd>Esc</kbd> <span class="sr-only">Закрыть поиск</span>${icon('x')}</button></div>
    <div class="search-label" id="search-status" role="status"></div>
    <div id="results" role="listbox" aria-label="Результаты поиска"></div>
    <div class="search-help"><span>↑ ↓ &nbsp; Выбрать</span><span>↵ &nbsp; Открыть</span><span>Esc &nbsp; Закрыть</span></div>
  </dialog>
  <div id="definition" class="popover" role="dialog" aria-labelledby="term-title" hidden>
    <div class="item-head"><strong id="term-title"></strong>${action('x','Закрыть подсказку','data-close-term')}</div>
    <p></p><a class="text-link">Подробнее${arrow()}</a>
  </div>
  <div id="toast" role="status" aria-live="polite"></div>`;
}

export function layout(p) {
  const body = ({ index:home, manual, tasks:taskList, glossary:dictionary, properties })[p.id] || (p.file ? article : special);
  const t = esc(title(p));
  return `<!doctype html>
<html lang="ru" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
${p.id==='404'?`  <base href="/${site.repo.split('/').pop()}/">`:''}
  <title>${t} · ${p.id==='index'?'':esc(site.project)+' · '}${esc(site.studio)}</title>
  <meta name="description" content="${t}. Руководства по игровым системам ${esc(site.project)} для геймдизайнеров.">
  <meta name="color-scheme" content="dark light">
  <meta name="theme-color" content="#090e18">
  <link rel="icon" type="image/svg+xml" href="assets/mark.svg">
  <script>try{const d=document.documentElement;for(const key of ['theme','rail','view']){const value=localStorage.getItem('cw.'+key);if(value)d.dataset[key]=value}}catch{}</script>
  <link rel="stylesheet" href="assets/style.css">
${p.id==='index' ? '  <link rel="preload" href="assets/cover.webp" as="image">' : ''}
  <script src="assets/app.js" defer></script>
</head>
<body id="top" data-page="${p.id}" data-title="${t}" data-public="https://${new URL(site.repo).pathname.split('/')[1].toLowerCase()}.github.io/${site.repo.split('/').pop()}/">
  <a href="#main" class="skip">Перейти к содержанию</a>
  <!--SPRITE-->
  ${navigation(p)}
  <div class="shell">
    ${topbar(p)}
    <main id="main" tabindex="-1" class="content${p.file ? ' reading' : ''}">${body(p)}</main>
  </div>
    ${p.file || ['properties','tasks','glossary','manual'].includes(p.id) ? `<a href="#top" id="back-up" class="icon-button" aria-label="К началу страницы" hidden>${icon('arrow-up')}</a>` : ''}
    ${dialogs()}
</body></html>\n`;
}
