# Интерфейс DarkMateria

## 9.1 Как найти нужный виджет

*Для поиска — BP_AeliteHUD, UMG Designer, BindWidget, HUD, главное меню, экран смерти, EQUIP, LOAD GAME*

В `UI/HUD/BP_AeliteHUD` проверь классы активных виджетов. Открой нужный виджет в UMG Designer, выбери элемент в Hierarchy и проверь имя и тип до правки. Сохраняй привязанные имена. После переименования даже необязательный элемент может перестать обновляться.

| Что видит игрок | Где менять и как проверить |
| --- | --- |
| `WBP_DarkMateriaHUD` | Ромб ярости заполняется красным. Гранаты над оружием. Для теста вызови SetGrenadeCount(3), затем SetGrenadeCount(0). Настрой цвета и проверь урон. |
| `WBP_DarkMateriaMenu` | Tab открывает персонажа, оружие, карту, журнал и испытания. [Настройка Character](#94-как-настроить-вкладку-character-и-оформление-меню) и [выдача улучшений](guide-04.md#42-как-добавить-улучшение-костюма). |
| `WBP_MainMenu` | Esc открывает паузу, в PIE используй P. Для запуска с главного меню включи `bShowMainMenuOnStart` в HUD. Контрольная точка действует в текущем сеансе. |
| `WBP_DeathScreen` | Проверь обе кнопки, фокус и подсказки. В Designer положение задают `RespawnFrame` и `TitleMenuFrame`. [Настройки экрана смерти](../UI.md#3-колесо-оружия-и-экран-смерти). |
| `WBP_WeaponWheel` | Открой Q, сравни расположение и доступность слотов. Проверь, что после закрытия вернулось управление мышью. |

**Если изменения не видны.** `WBP_CurvedHUD`, `WBP_CombatOverlay` и `WBP_TacticalMenu` относятся к прежнему оформлению. Для активного интерфейса сверяй Gameplay HUD Widget Class и Dark Materia Menu Widget Class. Превью оружия проверь на открытии и после смены ячейки.

### Как проверить цвет, шрифт и фокус

Для тёмного фона возьми `#050608` и `#0B0D10`, для подписей `#EDF1F4`, для здоровья `#5EC86E`, для брони `#58B8F0`. Проверь кириллицу в слове «Возродиться» и длинный текст цели. Для оформления экрана смерти в Designer оставь `bOverrideFontsFromHUD` и `bOverrideColorsFromHUD` выключенными.

> **Контроль**
>
> Открой и закрой Tab, P и Q по очереди. Сравни управление до и после. Погибни при открытой панели и проверь кнопку возрождения, фокус, курсор и возврат в бой. Сравни 16∶9 и широкое окно.

## 9.2 Как добавить запись в журнал

В проекте текст и изображение лежат в таблице `/Game/Aelite/UI/Data/DT_DarkMateriaLogs`. Ассет `DA_DarkMateriaLogs` задаёт таблицу, подписи категорий и слот сохранения. Массив `Entries` используется только при отсутствии таблицы.

1. Добавь строку в таблицу. Укажи постоянное имя в **Row Name**, например `REACTOR_NOTE_06`. Игра хранит прогресс по этому ключу. Если сменить ключ, игрок увидит новую запись.
2. Заполни **Date Label**, **Title** и **Body**. Для иллюстрации задай текстуру в **Image**. Если оставить поле пустым, рамка скроется.
3. Выбери **Category** и **Sort Order**. Внутри категории меньшие номера идут раньше. При равных номерах порядок задаёт **Row Name**.
4. Для проверки включи **Found by Default** на новой строке и открой **Tab → LOGS**. Убедись, что текст помещается и открытая запись помечается прочитанной. Для реальной находки отключи флаг и вызови **Set Log Found** на экземпляре `WBP_DarkMateriaMenu` с тем же ключом и включённым **Found**.

> **Проверка прогресса**
>
> Изменение **Found by Default** не сбрасывает сохранённый результат. Для чистого прогона используй отдельный слот. [Как проверить флаги, прокрутку и расположение журнала](../UI.md#logs-в-wbp_darkmateriamenu).

## 9.3 Где настраиваются три вида карты

| Вид | Где проверить |
| --- | --- |
| Радар на HUD | Пройди вдоль стены и повернись. Проверь обрезку линий по окружности и направление метки игрока. |
| Tab → MAP | В `WBP_DarkMateriaMenu` открой **Class Defaults → Aelite → Dossier → Map**. В **Map Sector Labels** используй имя файла уровня без расширения, например `L_Slice01_Training`. |
| Голограмма в мире | В `Development/Enemies/TestKit/BP_HoloMap` проверь `bAutoBuildOnBeginPlay`, `bAutoTrackLocalPlayer` и `TrackingUpdateInterval`. Пример есть на VerticalTest. |

**Проверка управления.** ЛКМ вращает вид. ПКМ, WASD и левый стик сдвигают обзор. Колесо и правый стик меняют масштаб. Нажми **R**, **R3** или **RESET** и проверь возврат к игроку. После возрождения указатель должен следовать за новым персонажем. [Геометрия, цвета и камера](../UI.md#карта).

## 9.4 Как настроить вкладку Character и оформление меню

*Для поиска — CHARACTER, WBP_DarkMateriaMenu, SubNavGroup, CharacterCallouts, Shots, Portrait Brush*

Открой `UI/Menus/WBP_DarkMateriaMenu`. В Designer меняй расположение элементов. Для настройки карточек открой Class Defaults → Dossier → Shots. Индексы от 0 до 3 соответствуют Health, Armor, Dash и Double Jump. Сверь Id каждой записи с Progression → Upgrades.

| Что изменить | Где настроить |
| --- | --- |
| Строки меню | В Designer раскрой SubNavGroup. Перемещай строки CharacterRow0…3 вместе с кнопками и подсветкой. Сохрани имена и типы виджетов. |
| Подписи и шрифт | В Dossier задай Character Selected Color для выбранной строки и Character Idle Color для остальных. Шрифт меняй у текста кнопки в Designer. |
| Фон и материалы | Выбери CharacterBackground → Brush → Image и назначь фон. Материалы оформления лежат в `UI/Materials/Character`. |
| Портрет и фрагмент | При выключенном Use Portrait Studio в Shots задай Portrait Brush для портрета и Preview Brush для правой карточки. Выбери текстуру, UI-материал или Render Target. Пустой Preview Brush оставляет Preview Image улучшения. |
| Значок и описание | Значок задай в Icon Brush. В Description Format фраза «+{Value} maximum health» использует Value Per Level. Если поле пусто, меню покажет Description из Upgrades. Заголовок задаёт Title. |
| Подпись о находке | До находки виден Missing Label. При Current Level выше 1 появятся галочка и Found Caption. Если поле пусто, меню покажет Found Label. |
| Метка и линия выноски | В Designer выбери CharacterCallouts. В Active Widget Index укажи 0 для Health или 2 для Dash. Выставь метку и линию над нужной точкой портрета. |
| Съёмка модели | По умолчанию Use Portrait Studio в Dossier выключен. Для съёмки включи его, проверь Portrait Mesh и совместимый Portrait Pose. В Shots настрой Bone, Offset, Marker Offset, Yaw, Elevation и Distance. Метка следует за моделью. |

> **Контроль**
>
> Нажми Compile и Save. Открой Tab → Character. Выбери Dash мышью, стрелками вернись к Health. Сверь выделение, текст и выноску. Нажми Esc и открой меню повторно.

Для испытаний замени Brush → Image у ChallengeArt0, ChallengeArt1 и ChallengeArt2. В событии уровня вызови Complete Challenge у Aelite Dossier Challenges. Идентификаторы Secret, Encounter и Boss соответствуют трём карточкам. Открытие нового мира обнуляет результат.

В `WBP_MainMenu` меняй BackgroundImage → Brush → Image. Для примера достижения продублируй AchievementExample в AchievementList. Измени AchievementArt, AchievementTitle, AchievementDescription и AchievementStatus. Карточка служит образцом оформления. Логику разблокировки нужно подключить отдельно.

В `WBP_InputPrompt → Class Defaults` проверь **Key Frame** и **Shared Glyph Height**. В проекте заданы `T_DM_Frame_KeyCap` и высота 34. При нулевой общей высоте используется Glyph Height экземпляра. Глифы меняются в `UI/Data/DA_InputGlyphs`. Проверь клавиатуру, геймпад и возврат к клавиатуре. В Designer добавляй только `WBP_InputPrompt`.
