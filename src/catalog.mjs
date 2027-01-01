// Сведения о студии и навигация. Ключи страниц входят в адреса ссылок.
export const site = {
  studio: 'coldwake',
  project: 'Aelite',
  engine: 'UE 4.27.2',
  repo: 'https://github.com/Vergil-lab/ColdWake-Docx',
};

export const systems = [
  { id: 'player', title: 'Игрок', desc: 'Движение, камера и способности', icon: 'user-round', file: 'Player.md', guide: 3, related: ['health', 'guide-04'] },
  { id: 'weapons', title: 'Оружие', desc: 'Режимы огня, слоты и боезапас', icon: 'crosshair', file: 'Weapons.md', guide: 5, related: ['animation', 'pickups'] },
  { id: 'enemies', title: 'Враги', desc: 'Поведение, атаки и боссы', icon: 'skull', file: 'Enemies.md', guide: 7, related: ['health', 'encounters'] },
  { id: 'encounters', title: 'Арены и волны', desc: 'Спавн, события и цели уровня', icon: 'layers-3', file: 'Encounters.md', guide: 2, related: ['enemies', 'barrels'] },
  { id: 'pickups', title: 'Предметы', desc: 'Подбор, добыча и награды', icon: 'package', file: 'Pickups.md', guide: 8, related: ['health', 'barrels'] },
  { id: 'animation', title: 'Анимация', desc: 'Риги, клипы и монтажи', icon: 'person-standing', file: 'Animation.md', guide: 6, related: ['player', 'audio'] },
  { id: 'ui', title: 'Интерфейс', desc: 'HUD, меню и карта', icon: 'panels-top-left', file: 'UI.md', guide: 9, related: ['darkmateria', 'settings'] },
  { id: 'audio', title: 'Звук', desc: 'Эффекты, музыка и микс', icon: 'audio-lines', file: 'Audio.md', guide: 12, related: ['guide-10', 'animation'] },
  { id: 'settings', title: 'Настройки', desc: 'Управление, графика и сохранения', icon: 'sliders-horizontal', file: 'Settings.md', guide: 10, related: ['guide-13', 'ui'] },
];

export const guides = Array.from({length: 14}, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return { id: 'guide-' + num, file: 'manual/guide-' + num + '.md', num, icon: 'book-open', group: 'Руководство' };
});

export const extra = [
  ['arden-s7', 'Arden S7', 'arden-s7.md', 'user-round', 'Игровые системы', ['animation', 'guide-03', 'build']],
  ['blockout', 'Blockout Kit', 'BLOCKOUT_KIT_RU.md', 'boxes', 'Игровые системы', ['guide-02', 'guide-03', 'encounters']],
  ['designer', 'Обновления для дизайнера', 'designer.md', 'notebook-pen', 'Введение', ['encounters', 'ui', 'audio']],
  ['start', 'Быстрый старт', 'START_HERE.md', 'rocket', 'Введение', ['guide-01', 'authoring', 'tasks']],
  ['cheatsheet', 'Шпаргалка дизайнера', 'DESIGNER_CHEATSHEET_RU.md', 'notebook-tabs', 'Введение', ['tasks', 'details', 'properties']],
  ['authoring', 'Создание контента', 'AUTHORING.md', 'boxes', 'Введение', ['guide-01', 'unreal-first', 'details']],
  ['health', 'Здоровье и броня', 'Health.md', 'heart-pulse', 'Игровые системы', ['guide-04', 'player', 'enemies']],
  ['barrels', 'Взрывные бочки', 'ExplosiveBarrels.md', 'cylinder', 'Игровые системы', ['guide-08', 'encounters', 'health']],
  ['darkmateria', 'Виджеты DarkMateria', 'DarkMateria_UI_Guide.md', 'panels-top-left', 'Игровые системы', ['guide-09', 'ui']],
  ['details', 'Панель Details', 'DETAILS.md', 'settings-2', 'Справочники', ['properties', 'priorities', 'cheatsheet']],
  ['priorities', 'Приоритеты настроек', 'DETAILS_AUDIT.md', 'list-ordered', 'Справочники', ['properties', 'details']],
  ['structure', 'Структура проекта', 'PROJECT_STRUCTURE.md', 'folder-tree', 'Разработка', ['classes', 'architecture']],
  ['classes', 'Карта классов', 'CLASS_MAP.md', 'network', 'Разработка', ['structure', 'properties']],
  ['architecture', 'Архитектура', 'ARCHITECTURE.md', 'workflow', 'Разработка', ['classes', 'unreal-first', 'maintenance']],
  ['unreal-first', 'Инструменты Unreal', 'UNREAL_FIRST_RU.md', 'wrench', 'Разработка', ['guide-14', 'authoring']],
  ['standards', 'Стандарты C++ и Blueprint', 'CODING_STANDARDS.md', 'code-xml', 'Разработка', ['architecture', 'classes']],
  ['build', 'Сборка и тестирование', 'BUILD_AND_TEST.md', 'terminal', 'Разработка', ['acceptance', 'guide-11']],
  ['maintenance', 'Сопровождение', 'MAINTENANCE.md', 'git-branch', 'Разработка', ['acceptance', 'build']],
  ['acceptance', 'Ручная проверка', 'ACCEPTANCE.md', 'list-checks', 'Разработка', ['guide-11', 'settings', 'build']],
].map(([id,title,file,icon,group,related])=>({id,title,file,icon,group,related}));

export const hubs = [
  ['index', 'Обзор', 'layout-grid'],
  ['manual', 'Руководство', 'book-open'],
  ['tasks', 'Быстрые ответы', 'zap'],
  ['glossary', 'Словарь', 'book-a'],
  ['properties', 'Свойства Details', 'list-filter'],
  ['saved', 'Закладки', 'bookmark'],
  ['404', 'Страница не найдена', 'circle-help'],
].map(([id,title,icon])=>({id,title,icon,group:'Справочники'}));

// Site-native lessons have their own reading order, independent of the Word manual.
export const combat = [
  ['combat-designer', 'Combat Designer', 'Как устроен бой и что делает каждая кнопка'],
  ['combat-first', 'Первый тест в Training', 'Открой Dock, измени лимит и проверь результат без запекания'],
  ['combat-level', 'Своя арена и расстановка', 'Создай стычку, настрой вход, поставь врагов и награду'],
  ['combat-waves', 'Волны и темп боя', 'Настрой число врагов, интервалы и переход между волнами'],
  ['combat-leaders', 'Лидеры и подкрепления', 'Выбери главного врага и собери его отряд'],
  ['combat-play', 'Тест, сохранение и Bake', 'Перенеси проверенный бой в обычный Play и проверь ворота'],
  ['combat-recipes', 'Готовые сценарии', 'Повтори четыре боя по таблицам и сравни с Training'],
  ['combat-fields', 'Поля и команды', 'Найди настройку по её названию в окне редактора'],
  ['combat-help', 'Если что-то не работает', 'Разбери сообщение проверки и исправь причину']
].map(([id,title,desc],step)=>({id,title,desc,step,file:'combat/'+id+'.md',icon:'swords',group:'Combat Designer'}));

export const practice = [
  ['index','Практикум Aelite','С чего начать в редакторе','start','cheatsheet','authoring'],
  ['editor','Как найти нужное поле','Details, компоненты, наследование и безопасная копия','details','priorities','unreal-first','guide-01'],
  ['player','Движение игрока','Скорость, прыжок, рывок и крюк на Training','player','guide-03'],
  ['vitals','Здоровье и броня','Пределы, стартовый запас и проверка урона','health','guide-04'],
  ['weapon','Оружие Vesper D12','Одиночный выстрел, залп, разброс и расчёт боезапаса','weapons','guide-05','guide-06'],
  ['enemy','Враги, ИИ и боссы','Здоровье Heavy, зрение, очередь атак и Regent','enemies','guide-07'],
  ['arena','Арена от входа до выхода','Зона, директор Dock, ворота и цель','encounters','guide-02'],
  ['loot','Предметы и награды','Аптечка, броня, патроны и тотем','pickups','guide-08'],
  ['world','Геометрия и бочки','Масштаб блоков, проходимость и взрыв за укрытием','blockout','barrels'],
  ['arms','Анимации от первого лица','Кулаки Arden, профиль Vesper, сокеты и маркеры','animation','arden-s7','guide-14'],
  ['hud','HUD и меню DarkMateria','Боевой экран, карта, досье и журналы','ui','darkmateria','guide-09'],
  ['sound','Звук в игре','Шаги, рывок, выстрел и музыка уровня','audio','guide-12'],
  ['options','Настройки и сохранения','Клавиши, геймпад, экран и проверка после перезапуска','settings','guide-10','guide-13'],
  ['project','От Blueprint до исходника','Структура проекта, события и диагностика по коду','structure','classes','architecture','standards','maintenance'],
  ['testing','Сборка и проверка','Проверка Training, автоматические сценарии и разбор ошибок','build','acceptance','guide-11']
].map(([key,title,desc,...related],lesson)=>({id:lesson?'lab-'+key:'practice',file:'practice/'+key+'.md',title,desc,related,lesson,icon:'graduation-cap',group:'Практикум'}));

export const pages = [...hubs, ...practice, ...combat, ...systems.map(s => ({ ...s, group:'Игровые системы',
  related: ['guide-' + String(s.guide).padStart(2, '0'), ...s.related] })), ...extra, ...guides];
export const byId = new Map(pages.map(page => [page.id, page]));
export const byFile = new Map(pages.filter(p => p.file).map(page => [page.file, page]));
