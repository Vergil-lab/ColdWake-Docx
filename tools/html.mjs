import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import octicons from '@primer/octicons';
import { byId } from '../src/catalog.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const read = file => fs.readFileSync(root + file, 'utf8');
export const json = file => JSON.parse(read('data/' + file + '.json'));
export const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
export const clean = s => s.replace(/\s+/g,' ').trim();
export const pageUrl = (p, id = '') => (typeof p === 'string' ? p : p.id) + '.html' + (id ? '#' + id : '');
export const go = (id, label, cls = '') => `<a class="${cls}" href="${pageUrl(id)}">${label || esc(byId.get(id).title)}</a>`;

const usedIcons = new Set(['check','bookmark','trash-2','search','arrow-up-right','file-text','list-filter','book-open','zap','book-a','arrow-right','x','link-2','corner-down-left','copy','inbox','chevron-right','rocket','sun','moon']);
export function icon(name, cls = '') {
  usedIcons.add(name);
  return `<svg width="20" height="20" class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}
export function sprite() {
  const values = [...usedIcons].sort().map(key => {
    const svg = key === 'github' ? octicons['mark-github'].toSVG() : read('node_modules/lucide-static/icons/' + key + '.svg');
    const view = svg.match(/viewBox="([^"]+)"/)[1];
    const inside = svg.split(/<svg[^>]*>/)[1].split('</svg>')[0].replace(/\n\s*/g,'');
    return `<symbol id="i-${key}" viewBox="${view}"${key === 'github' ? ' fill="currentColor" stroke="none"' : ''}>${inside}</symbol>`;
  });
  return `<svg aria-hidden="true" focusable="false" width="0" height="0" style="position:absolute;overflow:hidden">${values.join('')}</svg>`;
}
export const action = (i, label, attr, cls = 'icon-button') =>
  `<button type="button" class="${cls}" aria-label="${esc(label)}" title="${esc(label)}" ${attr}>${icon(i)}</button>`;
export const copyLink = (hash = '') =>
  action('link-2', 'Скопировать ссылку', `data-link="${esc(hash)}"`);
export const save = (hash = '', label = '') =>
  action('bookmark', 'Добавить в закладки', `data-bookmark="${esc(hash)}" data-label="${esc(label)}" aria-pressed="false"`);
export const tools = (hash, label) => `<span class="anchor-tools">${copyLink(hash)}${save(hash,label)}</span>`;
export const line = label => `<span class="kicker"><i aria-hidden="true"></i>${esc(label)}</span>`;
