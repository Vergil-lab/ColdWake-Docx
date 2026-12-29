import fs from 'node:fs';
import { pages } from '../src/catalog.mjs';
import { root, read, sprite } from './html.mjs';
import { articles, search, fields } from './content.mjs';
import { layout } from './layout.mjs';

const out = root + 'docs/';
const write = (target, s) => fs.writeFileSync(out + target, s);
fs.mkdirSync(out + 'assets/', {recursive:true});

const output = pages.map(p=>[p.id + '.html', layout(p)]);
const icons = sprite();
for (const [file, html] of output) write(file, html.replace('<!--SPRITE-->',icons));

// GitHub Pages serves docs/ as-is. The flat relative paths also work offline.
write('.nojekyll','');
const licenses = [];
let fonts = '';
for (const family of ['inter','manrope']) {
  const pkg = 'node_modules/@fontsource-variable/' + family;
  licenses.push(family + '\n' + read(pkg + '/LICENSE'));
  const fontCSS = read(pkg + '/wght.css');
  for (const subset of ['cyrillic','latin']) {
    const file = family + '-' + subset + '-wght-normal.woff2';
    fs.copyFileSync(root + pkg + '/files/' + file, out+'assets/'+file);
    const block = fontCSS.split('}').find(s=>s.includes(file));
    fonts += block.trim().replace('./files/', './') + '\n}\n';
  }
}
for (const pkg of ['lucide-static', '@primer/octicons']) licenses.push(pkg + '\n'+read('node_modules/'+pkg+'/LICENSE'));
write('assets/credits.txt',licenses.join('\n\n').replace(/\r\n/g,'\n'));
write('assets/style.css',fonts + '\n' + ['style','reading','controls'].map(f=>read('src/'+f+'.css')).join('\n'));
write('assets/app.js',`(() => {\n'use strict';\n${read('src/interface.js')}\n${read('src/search.js')}\n})();\n`);
write('assets/search-index.js', 'window.coldwakeIndex=' + JSON.stringify(search).replaceAll('<','\\u003c') + ';\n');
console.log(`Собрано страниц: ${output.length}. Статей: ${articles.length}. Полей: ${fields.length}. Записей в поиске: ${search.length}.`);
