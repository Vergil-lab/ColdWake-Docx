// Импорт только разрешённых материалов из папки docs игрового проекта.
// Публикация и изменения в каталоге-источнике здесь не выполняются.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'csv-parse/sync';
import { extra, systems } from '../src/catalog.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = process.argv[2] || process.env.AELITE_DOCS;
if (!dir) throw Error('Укажите исходную папку, например npm run sync -- "../Aelite/docs"');
const source = path.resolve(dir);
const read = file => fs.readFileSync(path.join(source, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

const outputs = new Map();
function prepare(name, text) {
  if (/(?:\b[A-Z]:[\\/]|file:\/\/|(?:gh[pousr]_|\bgithub_pat_)[a-zA-Z0-9_]{12,}|[\w.-]+@[\w.-]+\.[\w]{2,}|-----BEGIN [\w ]*PRIVATE KEY)/i.test(text))
    throw Error(name + ' — проверьте локальные пути, адреса и закрытые данные до публикации.');
  outputs.set(name, text.trim() + '\n');
}

for (const {file} of [...extra, ...systems]) {
  // These two guides are maintained on the site, including the verified mesh catalogue.
  if (['ACCEPTANCE.md', 'arden-s7.md', 'BLOCKOUT_KIT_RU.md'].includes(file)) continue;
  let md = read(file);
  // Сохраняем рабочую часть стандарта, без одноразового задания для ИИ.
  if (file === 'UNREAL_FIRST_RU.md') {
    const end = md.indexOf('## Часть 2.');
    if (end < 0) throw Error('Изменилась структура UNREAL_FIRST_RU.md. Проверьте разделы.');
    md = md.slice(0, end).replace(/^Первая часть действует.*$/m, '')
      .replace('Часть 1. Правило', 'Правило').replace('Для разработчиков и ИИ-агентов · ', '');
  }
  md = md
    .replace(/\[([^\]]+)\]\((?:file:\/\/\/.*?\/Tools\/|\.\.\/Tools\/)([^)]+)\)/g, '`Tools/$2`')
    .replace(/\[([^\]]+)\]\(AGENTS\.md\)/g, '$1')
    .replace(/ \(см\. \[R38_R39_[^)]+\)\)/g, '')
    .replace(/^- Подробно: \[R46_R48_.*$/gm, '')
    .replace(/\[[^\]]+\]\(R49_R52_FINAL_REPORT\.md(?:#[^)]*)?\)/g, '[листе ручной проверки](ACCEPTANCE.md)')
    .replace(/([.>] |\*\*|· |^\s*|\| )\[листе ручной проверки\]/gm, '$1[Ручная проверка R51]')
    .replace('по [листе ручной проверки]', 'по [листу ручной проверки]')
    .replace('см. [листе ручной проверки]', 'см. [ручную проверку]')
    .replace(/(Результаты R50 и границы проверки Shipping приведены в )\[листе ручной проверки\]/, 'Что ещё проверить в Shipping, описано в [листе ручной проверки]')
    .replace(/\[([^\]]+)\]\(AELITE_DESIGNER_MANUAL\.docx\)/g, (_, label) => '[' +
      label.replace('AELITE_DESIGNER_MANUAL.docx', 'Руководство дизайнера').replace(' (Word)', '') + '](manual/guide-01.md)')
    .replace(/^(> )\[!(WARNING|NOTE|IMPORTANT|TIP|CAUTION)\]\s*$/gm, (_, a, type) => a + '**' +
      ({WARNING:'Внимание',NOTE:'Примечание',IMPORTANT:'Важно',TIP:'Совет',CAUTION:'Осторожно'})[type] + '**\n>')
    .replace(/[A-Z]:[\\/]Project\w+[\\/]Aelite[\\/]/gi, '')
    .replace(/Set-Location '[A-Z]:[^']+\\Aelite'/g, '# Откройте PowerShell в корне Aelite')
    .replace(/\$engine = '[A-Z]:[^']+\\UnrealEngineVite'/g, "$engine = Read-Host 'Путь к папке UnrealEngineVite'")
    .replace(/[A-Z]:\\Project\w+\\Aelite-R51-Shipping\\/g, 'Aelite-R51-Shipping\\')
    .replace(/[A-Z]:\\AeliteSmoke\\/g, '..\\AeliteSmoke\\')
    .replace(/^(\|[^\n]+)$/gm, row => row.replace(/`[^`\n]+`/g, code => code.replace(/(?<!\\)\|/g, '\\|')))
    .replace(/\n{3,}/g, '\n\n');
  if (file === 'DETAILS.md' && !/^## /m.test(md)) md=md.replace(/^### /gm,'## ');
  if (file === 'DESIGNER_CHEATSHEET_RU.md') {
    // Отличаем параметры Character от исполняющего компонента. См. Player.md и главу 3.
    md = md.replace('| Рывок (Dash) | `Components → DashComponent` | Заряды, скорость, перезарядка |',
      '| Рывок (Dash) | `Class Defaults → Aelite → Dash` | `MaxDashCharges`, `DashSpeed`, `DashDuration`, `DashRechargeTime`. [Пример настройки](manual/guide-03.md#32-как-подобрать-длину-рывка) |');
  }
  prepare('content/' + file, md);
}

// Только лист ручной приёмки без журналов, манифеста сборки и локальных путей.
const list = read('R49_R52_FINAL_REPORT.md').match(/### Лист ручной приёмки R51\n+((?:- \[.\] .+\n?)+)/)?.[1];
if (!list) throw Error('Проверьте заголовок листа ручной приёмки в R49_R52_FINAL_REPORT.md');
prepare('content/ACCEPTANCE.md',
  '# Ручная проверка сборки R51\n\nВ R50 пройдены 8 из 8 автоматических сценариев. Для Win64 Shipping R51 подтверждены сборка и упаковка. Запуск на чистом профиле и ручную проверку проводят отдельно.\n\n## Что проверить\n\n' +
  list + '\n[Команды сборки](BUILD_AND_TEST.md) · [Проверка перед передачей](manual/guide-11.md)');

// Из ведомости берём только справочные поля. Строки C++ и результаты внутреннего аудита не копируем.
const fields = parse(read('DETAILS_PROPERTIES.csv'), { delimiter: ';', columns: true }).map(row => {
  const header = row['Header (Source/Aelite)'];
  if (!header || !row.Property || !row.Scope) throw Error('Изменились столбцы ведомости свойств');
  // Both the wave and its reinforcement group have EnemyAssets and SpawnIntervalSeconds.
  const owner = row['Confirmed priority / note']?.startsWith('FAeliteReinforcementGroup.')
    ? 'AeliteReinforcementGroup' : path.posix.basename(header, '.h');
  return {
    name: row.Property, owner, system: header.split('/')[0],
    category: row.Category, scope: row.Scope, tip: row.Metadata.match(/ToolTip\s*=\s*"([^"]*)"/)?.[1] || '',
    stage: row['Review stage'].split(' (')[0],
  };
});
prepare('data/properties.json', JSON.stringify(fields, null, 2));
fs.mkdirSync(path.join(root, 'content'), {recursive:true});
// Главы руководства редактируются в Markdown. Импорт Word запускается отдельно.
for (const [file, text] of outputs) fs.writeFileSync(path.join(root, file), text);
console.log(`Импортировано статей: ${outputs.size - 1}. Свойств: ${fields.length}. Проверьте git diff и выполните npm test.`);
