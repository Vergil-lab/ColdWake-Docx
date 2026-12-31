# UI — настройка интерфейса в UMG Designer

## Активный интерфейс Dark Materia

Общий вид клавиш меняется в **WBP_InputPrompt → Class Defaults → Style**. Key Frame задаёт рамку, Shared Glyph Height задаёт высоту всех значков. При нуле высоту задаёт Glyph Height у экземпляра. Глифы и подписи лежат в DA_InputGlyphs. Для текстового режима включи Use Keyboard Label или назначь текстуру Key Frame как KB Texture у действия. У мыши и геймпада используются отдельные значки. Сверь ESC, Q/E, Z/C, ENTER и навигацию при смене устройства.

Для подсказок в Designer используй `/Game/Aelite/UI/Widgets/WBP_InputPrompt`. Вложенный нативный `AeliteInputPromptWidget` вызывает вылет этой сборки UE при построении строк Hierarchy. См. [настройку подсказок](designer.md#как-безопасно-редактировать-подсказки-в-umg).

В `BP_AeliteHUD → Class Defaults → Aelite → UI → Audio` меняются **Menu Open Sound** и **Menu Close Sound** для Tab и главного меню. В Designer выдели Button и раскрой **Style → Sound** для Hovered Sound и Pressed Sound. У ContinueButton главного меню и CharacterBack меню Tab нажатие озвучивает закрытие. Отдельная громкость UI использует `SC_UI`. См. [звуки интерфейса](Audio.md#127-интерфейс-и-громкость).

В `/Game/Aelite/UI/HUD/BP_AeliteHUD` открой **Class Defaults**. Проверь **Gameplay HUD Widget Class** и **Dark Materia Menu Widget Class**. Для первой пробы измени только цвет брони в копии активного виджета и назначь её в тестовом HUD. Затем сравни цвет до и после урона. [Как проверить активные виджеты](manual/guide-09.md#91-как-найти-нужный-виджет).

| Задача | Куда идти внутри `/Game/Aelite/UI/` | Что проверить |
|---|---|---|
| Бой | `HUD/WBP_DarkMateriaHUD` | `HealthNormalColor`, `ArmorColor`, `RadarPlayerColor`, `RadarLineColor`, смена цели и потеря брони |
| Tab | `Menus/WBP_DarkMateriaMenu` | CHARACTER, WEAPONS, MAP, LOGS, CHALLENGES. Переключение Q/E или L1/R1 |
| Главное меню | `Menus/WBP_MainMenu` | P в PIE, Escape в отдельном окне. Стартовый показ задаёт `bShowMainMenuOnStart` |
| Настройки | `Menus/Settings/WBP_SettingsHost` | Вход через паузу и главное меню. [Сохранение и отмена](Settings.md) |
| Колесо и смерть | `HUD/WBP_WeaponWheel`, `HUD/WBP_DeathScreen` | После закрытия колеса возвращается управление. Кнопка возрождения должна работать после смерти |

### Экран Settings

Главное меню и пауза используют один экземпляр `WBP_MainMenu → EmbeddedSettingsHost`. Экран открывается отдельно от досье. В `WBP_SettingsHost` фон, Background Blur и стекло растянуты по окну. Под SettingsScale размещён макет 1920 × 1080 с учтённым масштабом элементов. Для позиции и размера разделов меняй CategoryRail, PanelSwitcher и HostFooter в Designer. Верхняя линия использует M_UI_Char_TabLight. Справа в каждой панели можно заменить HelpPreview через Brush → Image. [Клавиши, данные и проверки](Settings.md).

### Общая верхняя панель в WBP_DarkMateriaMenu

В Designer открой **DarkMateriaRoot → HeaderScale → HeaderSize → HeaderLayout → DossierHeader**. Этот виджет расположен над TabSwitcher и остаётся на экране для всех пяти вкладок. Масштаб панели задаёт Render Transform → Scale, сейчас X = Y = 0,80. Для названия игры используй Brand Text в Class Defaults.

- У кнопок **TabBtn0…4** внутри TabContent находятся надпись **TabCaption** и линия **TabUnderline** с материалом M_UI_Char_TabLight. Ширину задаёт надпись с симметричным отступом линии. Для изменения расстояния до текста используй Translation Y линии. Оставь одинаковые отступы слева и справа, чтобы центр совпадал при смене текста.
- Цвета меняются в **Class Defaults → Aelite → Dossier → Header** через Header Active Color и Header Idle Color. При переключении видна только линия выбранной вкладки. Кисти кнопок не рисуют рамок и заливки.
- У TabSwitcher, HeaderScale, CharacterScale, WeaponsScale, MapScale и LogsScale якоря растянуты на весь экран, отступы равны нулю. Scale To Fit задаёт пропорции от 1920 × 1080, выравнивание Fill у вложенных SizeBox позволяет фону и стеклу занимать всё окно. У Challenges отступы остаются в слоте Widget Switcher. Общую кривую DPI проекта менять не требуется.

### Масштаб пяти вкладок

В Designer используй **Render Transform → Scale**. У DossierHeader, CharacterFooter и элементов Character и Map значение 0,80. Группы Weapons, Logs и Challenges изначально свёрстаны в размерах прежнего оформления. У WeaponListPanel, WeaponPreviewFrame, InvStatsCard, LogListPanel, LogReaderCard, ChallengesPanel стоит коэффициент 80/90 ≈ 0,889. Уменьшение применяется один раз. Фоны, рамка и рабочая область карты растянуты по экрану. При правке LogListPanel и LogReaderCard выставь положение разделителя LogListRule между ними.

### Character в WBP_DarkMateriaMenu

Масштаб оформления Character — **80%**. В Designer открой **Render Transform → Scale** у CharacterRail, SubNavGroup, DetailCard, CharacterFooter, HeroRingImage и маркеров. Сохраняй одинаковые X и Y. При изменении карточки подстрой сегменты в CharacterCallouts и Leader End для студии. Размеры CharacterBackground и HeroPortraitImage независимы от этой настройки.

В **/Game/Aelite/UI/Menus/WBP_DarkMateriaMenu** выбери TabSwitcher → Active Widget Index = 0. В CharacterTabPanel → CharacterScale → CharacterSize → CharacterLayout лежит макет 1920 × 1080 с масштабированием Scale To Fit. Все пять вкладок используют одну кнопку HeaderLayout → CharacterFooter → CharacterBack. У Weapons, Map, Logs и Challenges общая подложка DarkMateriaRoot → DossierGlass. Для просмотра этих вкладок в Designer временно покажи DossierGlass. Массовый CreateDarkMateriaUI.py перезаписывает ручную вёрстку.

| Что менять | Где менять |
|---|---|
| Фон | CharacterBackground → Brush → Image. Без ресурса слот скрывается. Для просмотра в Designer задай Hit Test Invisible. Затемнение и размытие игрового мира задают CharacterGlassBase и CharacterWorldBlur, стекло над картинкой задаёт CharacterVeil. |
| Положение пунктов | SubNavGroup → CharacterRow0…3. Двигай строку вместе с кнопкой SubTabBtn и индикатором SubTabIndicator. Наведение и нажатие находятся в Button → Style. Цвета текста задают Character Selected Color и Character Idle Color в Class Defaults. |
| Шапка и выход | DossierHeader, CharacterFooter. В CharacterBackPrompt сохранён WBP_InputPrompt с действием Back. Последняя вкладка открывает Challenges. |
| Выноски | HeroStage → CharacterCallouts → Active Widget Index. 0 — Health, 2 — Dash. Сегменты и маркер настраиваются отдельно через Canvas Slot и Render Transform. 1 и 3 — пустые панели Armor и Double Jump. |
| Карточка | DetailCard → DetailTitleText, DetailDescText, DetailNextText, DetailIconWell и DetailPreviewFrame. Правь шрифт и интервалы на TextBlock. |
| Контуры и свечение | UI/Materials/Character → M_UI_Char_*. Для локальных изменений создай Material Instance и назначь в Brush. Ink и Strength задают цвет и интенсивность. Параметры отдельных материалов включают Width, Radius и Glow. |

**Class Defaults → Dossier → Shots** хранит HEALTH, ARMOR, DASH и DOUBLEJUMP в порядке строк. При выключенной **Use Portrait Studio** назначай Portrait Brush и Preview Brush отдельно для каждого пункта. Подходят текстура, Render Target или материал домена User Interface. При пустой Preview Brush используется Preview Image улучшения, если он задан. Icon Brush заменяет иконку улучшения и резервную Icon. После изменения Shots из Blueprint вызови Refresh Character Tab.

Description Format заменяет описание улучшения. Подстановка {Value} читает Value Per Level. Оставь поле пустым для исходного описания. Dash сокращает перезарядку. При Current Level > 1 видна галочка и Found Caption или общая Found Label. SECTOR 07 — редактируемая подпись из макета, автоматической регистрации места находки нет. До находки видна Missing Label.

Tab открывает досье. Клик выбирает строку, наведение сохраняет выбор. Стрелки или Z/C циклически переключают пункты. Esc и Back закрывают досье. Для проверки в отдельном профиле запусти Training с параметрами из [BUILD_AND_TEST.md](BUILD_AND_TEST.md), заменив команду на **-ExecCmds=Aelite.CharacterSmoke -CharacterExit -ResX=1920 -ResY=1080 -ForceRes**. Ожидается **CHARACTER DONE failures=0**. Тест выдаёт улучшения в тестовом мире. Кадры Character_*.png находятся в Saved/Screenshots/Windows выбранного профиля.

### Модель и награды

**WBP_DarkMateriaMenu → Class Defaults → Dossier → Use Portrait Studio** включает прежнюю студию с захватом и динамической выноской. Чтобы заменить arden_full, выбери другой Skeletal Mesh в Portrait Mesh. Подбери совместимую анимацию Portrait Pose или оставь пустой. В Shots по порядку лежат HEALTH, ARMOR, DASH и DOUBLEJUMP. Bone задаёт кость для привязки, Offset смещает камеру, Marker Offset смещает точку на модели. Yaw, Elevation, Distance и Orbit Seconds отвечают за ракурс и движение. При отсутствии кости используется центр габаритов. Проверь четыре привязки вручную на новой модели. При Reduce Motion переход мгновенный. Не заменяй HeroPortraitImage статическим рисунком, его заполняет студия. Материал M_UI_DossierPortrait принимает параметр Portrait.

Прогресс меняют находки. В BP_UpgradeTotem задай Options → Upgrade Id, для отдельной находки вызови TryGrantUpgrade. В меню покупок нет. Ромб HUD заполняется яростью, над оружием остаётся слот гранат. До подключения источника боезапаса счётчик показывает 0. Для проверки вызови SetGrenadeCount(3), затем SetGrenadeCount(-1) для возврата к данным HUD.

### Карта

В **/Game/Aelite/UI/Menus/WBP_DarkMateriaMenu** открой Designer. Выбери **TabSwitcher → Active Widget Index = 2**. Внутри **MapTabPanel → MapScale → MapSize → MapLayout** находится макет 1920 × 1080 с режимом Scale To Fit. После просмотра верни индекс 0 для исходного предпросмотра Character. В игре нужную вкладку открывает контроллер.

#### Как переименовать уровень

1. В WBP_DarkMateriaMenu открой **Class Defaults → Aelite → Dossier → Map → Map Sector Labels**. Строку можно найти через поиск по «Map Sector Labels».
2. Добавь запись кнопкой **+** или измени существующую. Ключ — имя файла уровня без пути и расширения, включая префикс L_. Например, у **L_Slice02_Foundry** значение **FOUNDRY**, у **L_Slice01_Training** значение **TRAINING**. В правом поле вводится текст для игрока.
3. Нажми **Compile → Save**, открой соответствующий уровень и проверь Tab → Map. Пустое значение или отсутствие записи оставляет автоматически оформленное имя карты. Префикс PIE убирается. **SECTOR 07** в MapSectorText служит примером в Designer. MapSectorFit уменьшает слишком длинный текст до ширины таблички.

#### Как отфильтровать мелкие объекты

Открой **WBP_DarkMateriaMenu → Class Defaults → Aelite → Dossier → Map**. Размеры задаются в сантиметрах. Длина — большая сторона габаритов объекта в плане, ширина — меньшая. Достаточно одного из трёх условий.

| Поле | Когда объект остаётся на карте |
|---|---|
| Map Structure Span | Длина от 1200 см. Поставь 0, чтобы показать все объекты из снимка уровня. |
| Map Passage Size | Длина X от 700 см, ширина Y от 60 см. Высота не превышает длину. Сохраняет проёмы, ворота и узкие перемычки. |
| Map Platform Size | Длина X от 350 см, ширина Y от 230 см. Высота не превышает ширину. Сохраняет короткие площадки и пологие рампы. |

Для исключения из фильтра добавь актору тег **MapGeometry**, а для полного скрытия используй **MapIgnore**. Общие ограничения снимка в BP_AeliteHUD, включая Map Minimum Box Size и Map Max Boxes, действуют до упрощения. Досье отбирает объекты один раз при сборе снимка. Зум и вращение не меняют этот набор. Радар использует исходный снимок. После изменения фильтра во время игры вызови **Invalidate Map Snapshot** у HUD.

#### Оформление

| Элемент | Где настроить |
|---|---|
| Шапка и кнопки | Общая DossierHeader → TabBtn2 открывает Map. Кнопки выхода и сброса находятся в HeaderLayout → CharacterFooter → CharacterBack и MapResetGroup → MapReset. |
| Масштаб | В Render Transform → Scale у MapSector, CharacterFooter, MapResetGroup и двух маркеров заданы X = Y = 0,80. Рабочая область карты и внешняя рамка сохраняют размер. |
| Границы и фон | MapFrame содержит углы и отрезки рамки. MapGlassBase полностью закрывает игровой мир. Для непрозрачного фона оставь Brush → Tint → A = 1 и Render Opacity = 1. MapWorldBlur отключён. MapFrameSurf задаёт затемнение поверх подложки. MapBackground и MapArchitecture принимают изображение, Render Target или материал User Interface в Brush → Image. Без ресурса эти слоты скрыты. |
| Карта | В MapPlot область MapSurface задаёт проекцию и границы перетаскивания. Сохраняй заполнение MapPlot у MapSurface и MapGrid. MapBoundaryFade смягчает обрезку по краям. MapPosText и MapHelpText скрыты, диагностика в них продолжает обновляться. |
| Стекло и сетка | В UI/Materials/Map создай экземпляр M_UI_Map_Prism для MapSurface → Face Material. Density управляет плотностью, RimWidth, RimLight и Feather задают кромку. У M_UI_Map_Grid параметр Spacing задаёт шаг в сантиметрах. MapPlaneX и MapPlaneY рассчитываются при изменении вида. Материалы маркеров — M_UI_Map_Player и M_UI_Map_Destination. |
| Стрелка и ромб | MapPlayerMarker указывает направление игрока. При назначении Map Player Icon Texture в BP_AeliteHUD приоритет получает эта текстура. MapExitMarker отмечает ближайший актор класса Map Destination Class, по умолчанию BP_EncounterExit. Это расположение выхода, независимо от состояния замка. Пустой класс скрывает ромб. Для обоих маркеров оставь якорь в начале MapPlot и Alignment (0,5, 0,5). |

#### Управление и камера

ЛКМ вращает вид вокруг центра, ПКМ и WASD сдвигают его, колесо приближает и отдаляет, Z/C меняют крен. После сдвига под центром остаётся та же точка на горизонтальной плоскости игрока. Левый стик двигает обзор, правый меняет масштаб. **R**, **R3** и **RESET** возвращают игрока в центр с исходным наклоном, азимутом и масштабом. Esc, Tab или Back закрывают досье. Подсказка клавиши в MapResetPrompt берёт значение Map Reset Key из HUD.

В **WBP_DarkMateriaMenu → Class Defaults → Aelite → Dossier → Map** задай Map Heading в градусах, цвета граней и стрелки, скорости и мёртвую зону стиков. В **/Game/Aelite/UI/HUD/BP_AeliteHUD → Class Defaults → Aelite → UI → Map** доступны следующие параметры.

| Параметр | Назначение |
|---|---|
| Map Zoom Min / Max / Step | Границы масштаба относительно сброса, шаг колеса. В проекте 0,64×, 1,85× и 0,135. |
| Map Reset Max Width / Map Fit Fraction | Верхний предел ширины обзора после сброса в см, доля окна для автоматического вписывания. Ноль в первом поле оставляет только вписывание. |
| Map Initial Rotation / Map Pitch Range / Map Roll Limit | Исходный наклон и крен, пределы наклона и допустимый крен в каждую сторону в градусах. Азимут досье берётся из Map Heading. |
| Map Reset Key / Map Orbit Sensitivity / Map Pan Speed | Клавиша сброса, чувствительность вращения и скорость перемещения клавишами. |
| Map Max Boxes / Map Include Tag / Map Exclude Tag | Снимок хранит габариты до 1024 мешей. Для включения составных акторов используй тег MapGeometry, для исключения — MapIgnore. Map Face Alpha задаёт прозрачность, Map Wall Opacity приглушает вертикальные грани, Map Edge Thickness управляет толщиной рёбер. |

При изменении геометрии, класса цели или цветов высот в игре вызови **Invalidate Map Snapshot** либо **Refresh Map Snapshot** у HUD. Вкладка использует кэш, своего Tick у неё нет. Для проверки в отдельном тестовом профиле укажи параметры из [BUILD_AND_TEST.md](BUILD_AND_TEST.md) с **-ExecCmds=Aelite.MapSmoke -MapLimits -MapExit -ResX=1920 -ResY=1080 -ForceRes**. Итоговая строка **MAPQA DONE failures=0**. Кадры Character_Default.png и Map_Default.png сохраняются в Saved/Screenshots/Windows этого профиля. Тест сверяет размер PNG, покрытие окна, центр линии и координаты панели при переключении. Если игра при старте применяет другое разрешение, укажи его и в параметрах окна, и перед тестом, например `-ResX=2560 -ResY=1440 -ForceRes -ExecCmds="r.SetRes 2560x1440w,Aelite.MapSmoke"`.

### Пауза, иллюстрации и испытания

В WBP_MainMenu меняй BackgroundImage → Brush → Image. Esc открывает паузу. В PIE используй P. Команды паузы продолжают игру, вызывают ReloadCheckpoint, открывают настройки, достижения, главное меню или выход. LOAD GAME и возврат к точке используют текущий сеанс и StartSpot. Состояние мира не откатывается. В AchievementList продублируй AchievementExample и замени AchievementArt, AchievementTitle, AchievementDescription, AchievementStatus. Это пример оформления без системы разблокировки.

В WBP_DarkMateriaMenu выбери ChallengeArt0…2 → Brush → Image. Идентификаторы по порядку Secret, Encounter, Boss. В Blueprint уровня вызови Get World Subsystem → Aelite Dossier Challenges → Complete Challenge один раз при находке или победе. Можно задать ChallengeOnCompletion у тотема улучшения или директора боя. Успешный запуск дополнительного боя у SkirmishTotem отмечает Encounter. Прогресс существует до смены мира. Исходные иллюстрации лежат в ArtSource/UI/DarkMateria.

[**WEAPONS**](#вкладка-в-активном-досье) получает доступные слоты и превью из HUD. Выбери полученное оружие и нажми EQUIP.

### LOGS в WBP_DarkMateriaMenu

#### Записи и прогресс

1. Открой **/Game/Aelite/UI/Data/DT_DarkMateriaLogs**. Добавь строку с постоянным **Row Name**, например **TheSpire**. Этот ключ связывает запись с SaveGame. Изменение ключа создаёт для игрока новую запись.
2. Заполни **Date Label**, **Title** и **Body**. Для нового абзаца используй переносы строк в Body. Выбери Texture2D в **Image**. Виджет подгружает только выбранную иллюстрацию и кадрирует её через Scale To Fill. Без изображения рамка скрывается.
3. Выбери **Category** и **Sort Order**. Порядок групп — Expedition, Personal, Technical. Внутри группы меньший номер выше, при равенстве решает Row Name. Подписи групп находятся в **DA_DarkMateriaLogs → Category Labels**. К этому же Data Asset подключены таблица через **Log Table** и слот через **Save Slot Name** и **Save User Index**. Старый массив Entries используется только без таблицы.
4. **Found by Default** задаёт начальное состояние для нового профиля или новой строки. У десяти примеров флаг включён для проверки. Убери его у будущих находок. Для проверки с чистого листа используй отдельное имя слота. Изменение флага не сбрасывает сохранённый прогресс.
5. В Blueprint на экземпляре **WBP_DarkMateriaMenu** вызови **Set Log Found** с Row Name и флагом Found. При необходимости получи экземпляр через Get All Widgets of Class с Top Level Only. **Is Log Found** и **Is Log Read** возвращают сохранённый статус. При открытии записи, включая первую показанную, ставится отметка о прочтении. Скрытие через Set Log Found с выключенным Found снимает её. Слот AeliteLogs отделён от настроек игры.

#### Вёрстка и управление

- В Designer выбери **TabSwitcher → Active Widget Index = 3 → LogsTabPanel → LogsScale → LogsSize → LogsLayout**. В игре список и содержимое заполняются из таблицы. Для исходного предпросмотра Character верни индекс 0.
- **LogListPanel → LogListScroll → LogEntries** использует Dynamic Entry Box. Один шаблон **/Game/Aelite/UI/Widgets/WBP_LogListItem** задаёт строки и заголовки всех групп. Переключатель **Kind** показывает запись при индексе 0 и заголовок при 1. Для размеров используй RecordSize и CategoryHeaderSize. Документ, рамки и стрелка находятся в UI/Materials/Logs. Подсветка использует материалы Character.
- **LogReaderCard** содержит заголовок, дату, LogPreviewFrame и LogBodyScroll. У обеих областей прокрутки толщина меняется в Scrollbar Thickness, цвета в Bar Style. Полоса появляется при переполнении.
- Нажми на запись для чтения. Клик по заголовку сворачивает или разворачивает его группу. Открытая статья и её прокрутка сохраняются. Счётчик показывает число найденных записей в группе. Пустые группы скрыты.
- ↑ и ↓ перемещаются по видимым элементам. ← и → сворачивают и раскрывают текущий раздел. Enter и пробел переключают выбранный заголовок. Колесо прокручивает область под курсором, Page Up и Page Down — текст справа. ESC или общая кнопка BACK закрывают досье.

## Ввод панелей

`AAelitePlayerController` управляет паузой, курсором, замедлением и вводом. HUD передаёт состояние виджетам. `UAeliteArenaMapController` обслуживает карту и радар, `UAeliteWeaponPreviewStudio` — 3D-превью. [Управление](Player.md).

## Настройка вкладки WEAPONS

### Вкладка в активном досье

В **WBP_DarkMateriaMenu** выбери **TabSwitcher → Active Widget Index = 1**. Внутри **InventoryTabPanel → WeaponsScale → WeaponsSize → WeaponsLayout** находятся список, студия и панель данных. В Designer можно временно показать DossierGlass. Перед сохранением верни прежнюю видимость и индекс вкладки.

- **WeaponListPanel → WeaponCards** задаёт порядок кнопок мыши и навигации вверх и вниз. Суффикс WeaponBtn соответствует индексу в инвентаре, 0 для Vesper и 4 для DB-666. Сохраняй кнопки прямыми детьми ScrollBox. У каждой кнопки высота задана в WeaponContent…Size, зазор меняется в Padding слота. Для замены миниатюры поменяй Brush у WeaponThumb. Для слота с подписью можно добавить Image в WeaponContent и скрыть WeaponLabel.
- **Class Defaults → Aelite → Dossier → Armory**. Minimum Weapon Cards задаёт минимум карточек, сейчас пять. Недостающие места используют кисть Disabled с замком и пропускаются при навигации. У подобранного оружия доступна экипировка. До подбора оружия скрыты миниатюра, модель и описание. Выбрать закрытую карточку нельзя. Без оружия видны только замки и пустая студия.
- **Armory Catalog** оформляет уже полученное оружие. Slot Number начинается с 1. Задай Weapon Type, Description, Initial Rotation и Zoom Multiplier. После подбора HUD читает название и модель из игры. В **BP_AeliteHUD → Weapons → Layout** для этого варианта оставь Use Custom Weapon Menu Entries выключенным. При отсутствии выбранного оружия Default Weapon Menu Slot задаёт предпочтительный слот среди уже открытых.
- **WeaponPreviewFrame** содержит изображение студии, кольцо и подсветку. Размеры WeaponPreviewImage и захвата должны иметь одинаковые пропорции, сейчас 1,6 к 1. В BP_AeliteHUD доступны разрешение захвата, свет, FOV и предел вращения. У MI_UI_Wpn_Hero в UI/Materials/Weapons меняй Exposure, Lift и Rim. Миниатюры используют отдельные экземпляры и текстуры с обратной альфой захвата.
- **InvStatsCard → WeaponReadouts**. Урон показан за один снаряд с множителем для залпа. При пустых стволах указан полный залп. Fire Rate рассчитан как обратный интервал первичного режима без перезарядки. Spread показывает базовый полуугол в градусах. Нижняя шкала показывает текущий запас относительно лимита общего пула либо заряженные патроны относительно вместимости магазина. В Armory можно менять подписи Pool Caption и Magazine Caption, пределы Damage Scale Max, Shots Per Second Max и Spread Degrees Max. Это настройки отображения.
- ЛКМ выбирает карточку. Перетаскивание ЛКМ и правый стик поворачивают модель только по горизонтали. В BP_AeliteHUD → Aelite → UI → Weapons поле Weapon Preview Pitch Limit равно 0. Начальный наклон берётся из Initial Rotation. Положительный предел снова разрешит вертикальное вращение. Enter, F и кнопка Equip экипируют выбранное оружие. Проверка на Training в отдельном профиле запускается через `-ExecCmds="Aelite.UISmoke" -ArmoryCheck`.

Смену класса оружия и стартовой доступности настраивай в [`BP_AeliteCharacter.WeaponSlots`](Player.md#61-добавить-оружие-в-слот). Из Blueprint меню доступны `SetWeaponMenuEntries`, `UseAutomaticWeaponMenuLayout` и `SelectWeaponMenuSlot` для выбора превью.

## Маркер попадания, вспышки и визор

Открой **/Game/Aelite/UI/HUD/WBP_ScreenFeedback → Designer**. Для просмотра скрытой группы временно измени её **Visibility** в Designer. В игре состоянием видимости управляет HUD.

| Группа | Что редактировать |
|---|---|
| **HitMarkerGroup**, **KillMarkerGroup** | Четыре полоски маркера обычного попадания и добивания. Положение задаётся в Slot, толщина и длина — размером, угол — в Render Transform, цвет — в Color and Opacity. |
| **DirectionalImpact** | Растянутое на весь экран изображение с материалом `M_UI_DirectionalImpact`. При известном источнике урона показывает трещину у края и дугу в направлении попадания. |
| **HealthFlashGroup**, **ArmorFlashGroup** | При неизвестном источнике или отсутствии материала подсвечиваются четыре края экрана. Размер края задаётся через якоря и отступы Slot. Настроенная прозрачность умножается на текущую силу вспышки. |
| **VisorFrame** | Верхние скосы, горизонтальные и боковые линии. Цвет, прозрачность, размеры и якоря редактируются у отдельных элементов. |

**BP_AeliteHUD → Class Defaults → Aelite / UI / Feedback** выбирает **Screen Feedback Widget Class** и длительности маркера и вспышек. Флаги **Рамка визора**, **Вспышки урона** и **Маркер попадания** остаются на HUD. Визор по умолчанию выключен. Колесо и экран смерти используют прежние правила появления эффектов. Открытая вкладка Tab скрывает этот слой.

Чтобы настроить эффект, создай экземпляр `/Game/Aelite/UI/Materials/M_UI_DirectionalImpact` и назначь его в **DirectionalImpact → Brush → Image**. Параметры **HealthTint** и **ArmorTint** задают цвет. **Glass** заменяет прозрачную текстуру, **Spread** меняет ширину вдоль кромки, **Depth** задаёт глубину, **GlassOpacity** и **ArcOpacity** меняют видимость деталей, **RingRadius** задаёт радиус дуги. HUD передаёт **Direction**, **Armor** и **Projectile** при получении урона. Для снарядов **BoltSize** задаёт размер следа у края, **BoltBoost** регулирует усиление свечения и дуги от 0 до 1. Для проверки снаряда в Blueprint включи **Projectile** на узле `SetImpactDirection`. В **Class Defaults → Frontal Threshold** задаётся порог, при котором почти прямой выстрел показывается сверху, а удар со спины снизу. Для проверки в Blueprint вызови `SetImpactDirection` в координатах камеры перед вспышкой.

Общую силу задаёт **Settings → Interface → Impact intensity**. Подробнее в [настройках](Settings.md#impact-intensity).

Начальные кисти и отступы подготовлены по прежнему Canvas при эталонной высоте 1080. После переноса следи за якорями в разных пропорциях viewport. Толщина полос вспышки задаётся новым слотом Designer. Визуальный паритет UMG и Canvas на разных разрешениях отдельно не проверялся.

## 1. Отрисовка HUD

Боевые панели, колесо, экран смерти, Tab и экранная обратная связь рисуются в UMG. `AAeliteWeaponTestHUD` подаёт им состояние, размеры viewport и данные студии оружия. Для пользовательского HUD без назначенного `Screen Feedback Widget Class` остаётся Canvas-отрисовка трёх экранных эффектов.

## 2. Виджеты и владельцы

Классы виджетов назначены в `BP_AeliteHUD`.

```text
AAelitePlayerController   пауза, замедление и режим ввода
BP_AeliteHUD → AAeliteWeaponTestHUD   создание виджетов и передача состояния
 ├─ WBP_DarkMateriaHUD   бой, радар и цель
 ├─ WBP_DarkMateriaMenu  Tab, персонаж, оружие, карта, журнал и испытания
 ├─ WBP_MainMenu         пауза, достижения и главное меню
 ├─ WBP_SettingsHost     общие настройки
 ├─ WBP_ScreenFeedback   попадание, вспышки и визор
 ├─ WBP_WeaponWheel      выбор оружия
 └─ WBP_DeathScreen      экран смерти и респавн
```

HUD получает события игрока, оружия и GameMode и обновляет состояние виджетов. C++ использует точные имена элементов через `BindWidget`. Раскладка, размеры, кисти и шрифты настраиваются в Designer. У карты есть собственная поверхность рисования, которая получает подготовленную проекцию от HUD.

## 3. Колесо оружия и экран смерти

- **WBP_WeaponWheel** находится в `/Game/Aelite/UI/HUD/`. В Designer редактируются фон, десять карточек `WheelCard01–10`, рамки, шрифты, заголовок и подсказка. Названия и доступность слотов берутся из действующего инвентаря. Направляющие рисуются собственным UMG-элементом `WheelGuides`. Радиус, размер карточек и мёртвая зона по-прежнему задаются в **BP_AeliteHUD → Class Defaults**. Q открывает колесо для мыши. RB/R1 открывает его для правого стика со скрытым курсором. В центре сохраняется последний выбранный сектор, при открытии выбран текущий слот. При отпускании кнопки контроллер подтверждает выбор и восстанавливает темп игры. `Wheel Dead Zone` в HUD относится к мыши, `Stick Wheel Threshold` в контроллере задаёт порог стика.
- В `WBP_DeathScreen` сохрани `DeathTitleText`, `RespawnButton`, `RespawnButtonText` и `RespawnFrame`. У рамки должен быть `CanvasPanelSlot`. Если пропала кнопка, проверь эти условия в `HasLayout` и привязки виджета.
- Центры `RespawnFrame` и `TitleMenuFrame` стоят на 85% высоты экрана. В Designer меняй позицию обеих рамок через Canvas Slot → Anchors. Внешние 16 единиц с каждой стороны оставлены для свечения. Подсказка появляется внутри выбранной кнопки. В `RespawnPrompt` и `TitleMenuPrompt` используется общий `WBP_InputPrompt` с действиями `Respawn` и `Select` из `DA_InputGlyphs`.
- Заголовок и подписи меняй в `DeathTitleText`, `RespawnButtonText` и `TitleMenuText`. Поля **Death Title** и **Respawn Title** в `BP_AeliteHUD` оставлены пустыми, чтобы действовали тексты Designer. Шрифт `F_AeliteSignal` рассчитан на заглавные латинские буквы. Для кириллицы выбери шрифт с нужными символами.
- В `DeathBlur` меняй **Blur Strength**. Кисти можно заменить экземплярами материалов в Designer. У `DimBackground` материал `M_UI_DeathShade` управляет затемнением сцены, включая нижнюю часть через **FloorShade**. У `TitleTopRule` материал `M_UI_DeathSignal` задаёт цвет и свечение ромба, толщину и яркость линии. У обеих рамок `M_UI_DeathButton` задаёт скос **Bevel**, толщину контура **Stroke** и свечение **Bloom**. Для подсветки выбранной рамки сохрани разницу альфа-каналов **Normal Frame Color** и **Hover Frame Color** в Class Defaults (0,51 и 1).
- По умолчанию выбран респавн. Стрелки, Tab, крестовина и левый стик переключают выбор. Подтверждение работает по Enter, пробелу, нижней лицевой кнопке геймпада или щелчку мыши. Удержание прыжка при смерти не даёт повторного подтверждения. «В главное меню» открывает титульный экран на паузе. «Назад» возвращает на экран смерти, «Продолжить» возрождает персонажа.
- В **BP_AeliteHUD → Class Defaults → Aelite / UI / Layout** назначены **Weapon Wheel Widget Class** и **Death Screen Widget Class**. Пустое поле отключает виджет. Сохраняй имена привязанных элементов Designer. `Tools/CreateAelitePlayerPanels.py` заполняет только новые виджеты и сохраняет существующие пользовательские назначения.

## 4. Грабли

- `BindWidget` требует точных имён. Это удобно: ошибка видна при Compile виджета, а не в игре.
- После правки в Designer нужен Compile; уже созданный в игре экземпляр обычно обновляется после перезапуска PIE.
- Не пиши раскладку в `NativeConstruct`/`RebuildWidget`: любой элемент, у которого есть положение или размер, должен быть в Designer.

## Актуализация R46–R48

- Из `AAeliteWeaponTestHUD` (`2076 → 1631` строк) выделены `UAeliteArenaMapController` (3D-карта/радар) и `UAeliteWeaponPreviewStudio` (offscreen `SceneCaptureComponent2D`). Контракты `UPROPERTY` и `UFUNCTION` сохранены.
- Мёртвая подписка `HandleWeaponImpact` удалена; обновление FP-рига идёт через `UWeaponSwayComponent::RefreshView()`, не перегружая `OnWeaponChanged`.
- `SyncDarkMateriaInventory` закрыт dirty-флагом (нет покадровых аллокаций `FString`). Превью оружия и картинки логов (`LOGS`) подгружаются асинхронно.
- Намеренные заглушки **`EQUIP`** и **`LOAD GAME`**, а также вёрстка всех `WBP_*` сохранены без изменений.
