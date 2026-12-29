# UI — настройка интерфейса в UMG Designer

## Активный интерфейс Dark Materia

У экземпляров `WBP_InputPrompt` параметр **Glyph Height** задаёт высоту. **Use Keyboard Label** выводит `KB Label` текстом поверх фона **Key Background Color**. В шаблоне `FallbackKeyText` находится выше `GlyphImage`. Для мыши используется картинка, при переходе на геймпад выбирается его значок.

Для подсказок в Designer используй `/Game/Aelite/UI/Widgets/WBP_InputPrompt`. Вложенный нативный `AeliteInputPromptWidget` вызывает вылет этой сборки UE при построении строк Hierarchy. См. [настройку подсказок](designer.md#как-безопасно-редактировать-подсказки-в-umg).

В `BP_AeliteHUD → Class Defaults → Aelite → UI → Audio` меняются **Menu Open Sound** и **Menu Close Sound** для Tab и главного меню. В Designer выдели Button и раскрой **Style → Sound** для Hovered Sound и Pressed Sound. У ContinueButton главного меню и BackButton меню Tab нажатие озвучивает закрытие. Отдельная громкость UI использует `SC_UI`. См. [звуки интерфейса](Audio.md#127-интерфейс-и-громкость).

В `/Game/Aelite/UI/HUD/BP_AeliteHUD` открой **Class Defaults**. При `bUseDarkMateriaUI` проверь **Gameplay HUD Widget Class** и **Dark Materia Menu Widget Class**. Для первой пробы измени только цвет брони в копии активного виджета и назначь её в тестовом HUD. Затем сравни цвет до и после урона. [Маршрут проверки в Word](manual/guide-01.md).

| Задача | Куда идти внутри `/Game/Aelite/UI/` | Что проверить |
|---|---|---|
| Бой | `HUD/WBP_DarkMateriaHUD` | `HealthNormalColor`, `ArmorColor`, `RadarPlayerColor`, `RadarLineColor`, смена цели и потеря брони |
| Tab | `Menus/WBP_DarkMateriaMenu` | В INVENTORY выбери слот и проверь превью. В CHARACTER открой COMBAT SUIT и проверь доступность покупки |
| Главное меню | `Menus/WBP_MainMenu` | P в PIE, Escape в отдельном окне. Стартовый показ задаёт `bShowMainMenuOnStart` |
| Настройки | `Menus/Settings/WBP_SettingsHost` | Сравни вход из главного меню и из Tab. [Сохранение и отмена](Settings.md) |
| Колесо и смерть | `HUD/WBP_WeaponWheel`, `HUD/WBP_DeathScreen` | После закрытия колеса возвращается управление. Кнопка возрождения должна работать после смерти |

В COMBAT SUIT четыре видимые карточки заняты. Для пробного улучшения замени одну запись в копии данных прогрессии. Имя категории должно совпадать с `SubTabCategories`. При покупке проверь изменение цены, валюты и параметра героя. [Настройка игрока](Player.md).

**INVENTORY** использует тестовую раскладку. Слот 1 показывает VESPER D12 с превью `SM_VesperD12`, слот 5 — DB-666. Оставшиеся восемь слотов содержат визуальные заглушки. У Vesper HUD и превью показывают остаток и предел Shells, у DB-666 — патроны в стволах и остаток Shells. После одного одиночного выстрела Vesper со стартового запаса отображается 23/48. При первом выборе слота 5 ожидай 2/23. Кнопки **EQUIP** и **LOAD GAME** оставлены для будущих функций. При проверке интерфейса оценивай доступность слотов, выделение и превью.

### Как добавить запись LOGS

1. В `UI/Data/DA_DarkMateriaLogs` внутри `/Game/Aelite/` открой Entries. Пять записей уже заполнены. Шестой соответствует `LogBtn5`.
2. Заполни текст и изображение. Сверь `LogDatabase` активного HUD и резервное поле `DefaultLogDatabase`. При переключении записей проверь, что асинхронно загруженное изображение относится к выбранной записи.
3. Для вывода более шести записей потребуется расширить текущий набор кнопок `LogBtn0`–`LogBtn5` и его привязки.

## Ввод панелей

`AAelitePlayerController` управляет паузой, курсором, замедлением и вводом. HUD передаёт состояние виджетам. `UAeliteArenaMapController` обслуживает карту и радар, `UAeliteWeaponPreviewStudio` — 3D-превью. [Управление](Player.md).

## Быстрая настройка боевого HUD в Designer

> Следующие пять шагов описывают вариант с `WBP_CurvedHUD` и `WBP_CombatOverlay`. При активном Dark Materia начинай с `WBP_DarkMateriaHUD` в начале документа.

1. В Content Browser открой **/Game/Aelite/UI/HUD/WBP_CurvedHUD → Designer**. Выставь **Screen Size → 1920 × 1080** для просмотра базовой раскладки. Выбери **VitalsGroup** или **AmmoGroup** и меняй якоря в **Slot (Canvas Panel Slot)**. В **Render Transform → Translation / Scale** находятся перенесённые смещения и масштаб F9. Для отдельных элементов используй их собственные позиции и размеры.
2. В **/Game/Aelite/UI/HUD/WBP_CombatOverlay → Designer** меняй положение **ReticleGroup** и **HookGroup** через **Slot → Position**, масштаб через **Render Transform → Scale**, цвет основного изображения через **Color and Opacity**. Кисти прицела и крюка уже назначены, поэтому видны в Designer. Прицел и значок крюка по умолчанию белые. Для отдельного свечения выбери **ReticleGlowImage** или **HookGlowImage** и измени **Color and Opacity**. RGB задаёт цвет, канал **A** — силу свечения. При **A = 0** остаётся только основа. Свечение крюка в игре появляется при готовности или активном зацепе.
3. Нижние свечения находятся в **HpBarGlow**, **ArmorBarGlow**, **DashGlow0–2** и **AmmoGlowImg**. Обычная заливка полос, заряды дэша и значок патронов белые, а верхние слои glow окрашиваются отдельно. Размер меняется через слот, цвет и яркость — через **Color and Opacity** на самом изображении свечения. Для замены изображения используй **Brush → Image**. При низком HP заливка по-прежнему предупреждает цветом, при этом оттенок ореола сохраняется из Designer. Пустая полоса скрывает свой ореол. Текстура потраченного заряда задаётся в **Class Defaults → Aelite / HUD Appearance → Empty Dash Pip**.
4. Для кривизны выбери **RootRetainer → Effect → Effect Material**. Активный экземпляр **/Game/Aelite/UI/Materials/MI_UI_CurvedHUD** хранит **CurveAmount** и **EdgeZoom**. Встроенный Designer этой версии UE4.27 показывает раскладку до эффекта Retainer. Кривизну и поведение UI в игре проверяй в viewport при визуальной приёмке.
5. Нажми **Compile** и **Save** у Widget Blueprint. Проверь назначение класса в **BP_AeliteHUD → Class Defaults** и настрой нужную видимость в разделах **Layout**, **Visibility** и **Curved HUD**.

## Меню Tab в UMG Designer

> Разделы про Tactical Menu, его карту и WEAPONS относятся к дополнительной раскладке. Для активного меню используй `WBP_DarkMateriaMenu` и INVENTORY.

Открой **/Game/Aelite/UI/Menus/WBP_TacticalMenu → Designer**. В **TabGroup** находятся кнопки MAP, WEAPONS и CHARACTER, в **WeaponsPanel** — десять карточек **WeaponSlot01–10**, **PreviewPanel** и **DetailsPanel**. В **SkillsPanel** находятся статус экипировки и три колонки навыков с прежними заблокированными карточками. Подсказка паузы находится в **PauseFooter**. Вкладку CHARACTER можно сделать видимой в Designer для редактирования и вернуть **Collapsed** перед сохранением. Во время игры HUD переключает видимость автоматически.

- При использовании этого варианта поле **Tactical Menu Widget Class** выбирает класс `WBP_TacticalMenu`. Сохраняй имена привязанных элементов и индексы кнопок.
- По умолчанию позиции карточек, превью и характеристик берутся из прежних настроек `BP_AeliteHUD`. Чтобы задавать позиции и размеры этих элементов в Designer, включи **Use Designer Weapon Layout** в Class Defaults виджета и правь **Slot (Canvas Panel Slot)**. Позиции пересчитываются относительно области WEAPONS по эталону 1800 × 920. Видимость и подписи карточек, номер слота, модель и её поза остаются в настройках HUD и инвентаря.
- Клик по карточке выбирает превью. ЛКМ с перетаскиванием внутри 3D-панели вращает модель. `PreviewSurface` показывает результат существующей студии или назначенную 2D-текстуру. HUD переиспользует одну студию, обновляет захват при смене модели или повороте с действующим ограничением частоты и освобождает ссылки на ресурсы выбранного слота при выходе с WEAPONS. Меню открывается и закрывается Tab, паузой и курсором управляет PlayerController.
- `Tools/CreateAeliteTacticalMenu.py` создаёт начальный ассет через Editor или добавляет недостающую панель карты. Существующие элементы и пользовательское назначение виджета сохраняются.

## 3D-карта Tab в Designer

1. Открой **/Game/Aelite/UI/Menus/WBP_TacticalMenu → Designer → PixelLayout → MapPanel**. Меняй положение и якоря всего блока в **MapPanel**, область проекции и перетаскивания — в **MapPlot**. Элемент **MapSurface** заполняет **MapPlot**. `MapSectorLabel`, `MapPositionLabel` и `MapHelpLabel` задают оформление подписей. `MapPlayerLabel` задаёт подпись игрока и её смещение от отметки. Геометрия и реальные координаты появляются при открытии карты на уровне.
2. **BP_AeliteHUD → Class Defaults → Aelite / UI / Map** хранит настройки орбиты, крена, панорамирования, шага и границ зума, начальной ориентации, фильтров геометрии и тегов. По умолчанию ЛКМ вращает карту по двум осям, Z/C меняют крен, ПКМ и WASD панорамируют, колесо меняет масштаб, Home сбрасывает вид. Перетаскивание начинается внутри области карты и может продолжаться за её границами до отпускания кнопки.
3. HUD собирает снимок при открытии карты и пересчитывает точки при изменении вида, размеров области или снимка. Виджет получает готовые линии и отметки. Данные не запрашиваются через Tick виджета. Пользовательскому Widget Blueprint нужны привязки карты из `WBP_TacticalMenu`.

## Настройка вкладки WEAPONS

Следующие поля относятся к оформлению WEAPONS в Tactical Menu. Выдачу оружия настраивай отдельно в [слотах персонажа](Player.md#61-добавить-оружие-в-слот).

1. Открой `BP_AeliteHUD` → **Class Defaults** → **Aelite / UI / Weapons / Layout**. Включи **Use Custom Weapon Menu Entries** и редактируй массив **Weapon Menu Entries**. Его тип `FAeliteWeaponMenuEntry` объявлен в `UI/Menus/AeliteWeaponMenuEntry.h`.
2. В **Slot Number** выбери реальный слот от 1 до 10. В `BP_AeliteCharacter.WeaponSlots` нумерация массива начинается с нуля. Пятый слот соответствует индексу 4. Порядок записей задаёт порядок в автоматической сетке. **Visible** управляет видимостью, **Label Override** переопределяет подпись.
3. Для произвольного размещения включи **Custom Placement** и задай **Position** и **Size** в координатах от 0 до 1 относительно области вкладки WEAPONS. Значение `(0, 0)` для позиции соответствует левому верхнему углу.
4. Для отдельного превью заполни **Preview Mesh Asset** или включи **Use Texture Preview** и назначь **Preview Texture Asset**. Модель можно повернуть, сместить и масштабировать в записи. При пустых переопределениях HUD сначала берёт меш превью из слота персонажа, затем из Blueprint оружия. HUD читает ресурсы только для выбранного слота на открытой вкладке WEAPONS. При выходе с вкладки HUD освобождает ссылки на меш и текстуру превью.

Смену класса оружия и стартовой доступности настраивай в [`BP_AeliteCharacter.WeaponSlots`](Player.md#61-добавить-оружие-в-слот). Из Blueprint меню доступны `SetWeaponMenuEntries`, `UseAutomaticWeaponMenuLayout` и `SelectWeaponMenuSlot` для выбора превью.

## Маркер попадания, вспышки и визор

Открой **/Game/Aelite/UI/HUD/WBP_ScreenFeedback → Designer**. Для просмотра скрытой группы временно измени её **Visibility** в Designer. В игре состоянием видимости управляет HUD.

| Группа | Что редактировать |
|---|---|
| **HitMarkerGroup**, **KillMarkerGroup** | Четыре полоски маркера обычного попадания и добивания. Положение задаётся в Slot, толщина и длина — размером, угол — в Render Transform, цвет — в Color and Opacity. |
| **HealthFlashGroup**, **ArmorFlashGroup** | Четыре края экрана. Размер края задаётся через якоря и отступы Slot. Настроенная прозрачность умножается на текущую силу вспышки. |
| **VisorFrame** | Верхние скосы, горизонтальные и боковые линии. Цвет, прозрачность, размеры и якоря редактируются у отдельных элементов. |

**BP_AeliteHUD → Class Defaults → Aelite / UI / Feedback** выбирает **Screen Feedback Widget Class** и длительности маркера и вспышек. Флаги **Рамка визора**, **Вспышки урона** и **Маркер попадания** остаются на HUD. Визор по умолчанию выключен. Колесо и экран смерти используют прежние правила появления эффектов. Открытая вкладка Tab скрывает этот слой.

Начальные кисти и отступы подготовлены по прежнему Canvas при эталонной высоте 1080. После переноса следи за якорями в разных пропорциях viewport. Толщина полос вспышки задаётся новым слотом Designer. Визуальный паритет UMG и Canvas на разных разрешениях отдельно не проверялся.

## 1. Отрисовка HUD

Боевые панели, колесо, экран смерти, Tab и экранная обратная связь рисуются в UMG. `AAeliteWeaponTestHUD` подаёт им состояние, размеры viewport и данные студии оружия. Для пользовательского HUD без назначенного `Screen Feedback Widget Class` остаётся Canvas-отрисовка трёх экранных эффектов.

## 2. Виджеты и владельцы

Схема показывает доступные классы. Выбор боевого виджета и меню зависит от `bUseDarkMateriaUI` и назначений в `BP_AeliteHUD`.

```text
AAelitePlayerController   пауза, замедление и режим ввода
BP_AeliteHUD → AAeliteWeaponTestHUD   создание виджетов и передача состояния
 ├─ WBP_DarkMateriaHUD   бой, радар и цель
 ├─ WBP_DarkMateriaMenu  Tab, инвентарь, карта, улучшения и журнал
 ├─ WBP_MainMenu         главное меню
 ├─ WBP_SettingsHost     общие настройки
 ├─ WBP_ScreenFeedback   попадание, вспышки и визор
 ├─ WBP_WeaponWheel      выбор оружия
 ├─ WBP_DeathScreen      экран смерти и респавн
 └─ Дополнительный вариант: WBP_CurvedHUD, WBP_CombatOverlay, WBP_TacticalMenu
```

HUD получает события игрока, оружия и GameMode и обновляет состояние виджетов. C++ использует точные имена элементов через `BindWidget`. Раскладка, размеры, кисти и шрифты настраиваются в Designer. У карты есть собственная поверхность рисования, которая получает подготовленную проекцию от HUD.

## 3. Нижние панели в UMG Designer

Здесь описана дополнительная раскладка с Curved HUD. Для Dark Materia проверь поля и классы из первой таблицы.

1. В Content Browser открой **/Game/Aelite/UI/HUD/WBP_CurvedHUD → Designer**. Внутри **RootRetainer → LayoutCanvas** находятся **VitalsGroup** слева и **AmmoGroup** справа.
2. Меняй привязки к краям, положение и размер элементов в **Slot (Canvas Panel Slot)**. Для полос HP и брони размер слота задаёт ширину при полном значении. Заливка меняет ширину по текущей доле.
3. Сохраняй имена связанных элементов. `RootRetainer` использует назначенный в Designer `MI_UI_CurvedHUD`. `HpBarFill`, `ArmorBarFill`, `HpValueText`, `ArmorValueText`, `DashPip0–2`, `DashGlow0–2`, `MagValueText`, `ResValueText` и другие элементы получают состояние через `UAeliteCurvedHUDWidget`. Кисти и обычные цвета задаются в Designer. C++ меняет заполнение, предупреждения здоровья, состояние дэша и патронов.
4. В **BP_AeliteHUD → Class Defaults → Aelite / UI / Curved HUD → Curved HUD Widget Class** назначен `WBP_CurvedHUD`. При пустом поле доступен старый нативный UMG-виджет с материалом HUD. **Use Curved Retainer HUD** управляет видимостью нижних панелей.
5. Перенесённые смещения и масштабы хранятся в самом Widget Blueprint. Яркость свечений задаётся на изображениях, параметры кривизны — в экземпляре материала.

`Tools/CreateAeliteCurvedHUD.py` создаёт начальный ассет в Unreal Editor из прежней раскладки. При повторном запуске он сохраняет пользовательскую раскладку существующего виджета.

### Прицел, крюк, компас и цель в UMG Designer

1. Открой **/Game/Aelite/UI/HUD/WBP_CombatOverlay → Designer**. `ReticleGroup` и `HookGroup` содержат основные изображения, тени и свечение. В `CompassGroup` находятся линия, 24 деления, восемь направлений, `ObjectiveMarker` и `ObjectiveLabel`.
2. В **Slot (Canvas Panel Slot)** настраиваются положение, размеры, якоря и размещение внутри группы. Сохраняй имена привязанных элементов и делений. В игре используются кисти из Designer. Свечение использует экземпляр `MI_UI_CombatGlow` с аддитивным смешиванием. Шрифты подписей и цели настраиваются в Designer. Явно назначенный `HUDSmallFont` в Class Defaults переопределяет этот шрифт.
3. В **BP_AeliteHUD → Class Defaults → Aelite / UI / Layout → Combat Overlay Widget Class** назначен `WBP_CombatOverlay`. `Draw Reticle`, `Draw Hook Bar` и `Draw Compass` управляют видимостью. Компас и цель используют общий переключатель. Смещения, масштаб, цвета и свечение прицела и крюка хранятся в Designer. Угол и деления вычисляются от текущего направления взгляда. Текст цели обновляется событием GameMode.
4. Колесо, экран смерти и Tab скрывают боевые виджеты. Виджет принимает данные из HUD и не использует собственный Tick.
5. `Tools/CreateAeliteCombatOverlay.py` создаёт начальный виджет и материал через Editor. Скрипт сохраняет существующую раскладку и назначенный пользовательский класс.

### Колесо оружия и экран смерти

- **WBP_WeaponWheel** находится в `/Game/Aelite/UI/HUD/`. В Designer редактируются фон, десять карточек `WheelCard01–10`, рамки, шрифты, заголовок и подсказка. Названия и доступность слотов берутся из действующего инвентаря. Направляющие рисуются собственным UMG-элементом `WheelGuides`. Радиус, размер карточек и мёртвая зона по-прежнему задаются в **BP_AeliteHUD → Class Defaults**. Q открывает колесо для мыши. RB/R1 открывает его для правого стика со скрытым курсором. В центре сохраняется последний выбранный сектор, при открытии выбран текущий слот. При отпускании кнопки контроллер подтверждает выбор и восстанавливает темп игры. `Wheel Dead Zone` в HUD относится к мыши, `Stick Wheel Threshold` в контроллере задаёт порог стика.
- В `WBP_DeathScreen` сохрани `DeathTitleText`, `RespawnButton`, `RespawnButtonText` и `RespawnFrame`. У рамки должен быть `CanvasPanelSlot`. Если пропала кнопка, проверь эти условия в `HasLayout` и привязки виджета.
- В **BP_AeliteHUD → Class Defaults → Aelite / UI / Layout** назначены **Weapon Wheel Widget Class** и **Death Screen Widget Class**. Пустое поле отключает виджет. Сохраняй имена привязанных элементов Designer. `Tools/CreateAelitePlayerPanels.py` заполняет только новые виджеты и сохраняет существующие пользовательские назначения.

## 4. Грабли

- `BindWidget` требует точных имён. Это удобно: ошибка видна при Compile виджета, а не в игре.
- После правки в Designer нужен Compile; уже созданный в игре экземпляр обычно обновляется после перезапуска PIE.
- Не пиши раскладку в `NativeConstruct`/`RebuildWidget`: любой элемент, у которого есть положение или размер, должен быть в Designer.
- Для `RetainerBox` проверь, что в материале есть параметр текстуры `HUDTexture`.

## Актуализация R46–R48

- Из `AAeliteWeaponTestHUD` (`2076 → 1631` строк) выделены `UAeliteArenaMapController` (3D-карта/радар) и `UAeliteWeaponPreviewStudio` (offscreen `SceneCaptureComponent2D`). Контракты `UPROPERTY` и `UFUNCTION` сохранены.
- Мёртвая подписка `HandleWeaponImpact` удалена; обновление FP-рига идёт через `UWeaponSwayComponent::RefreshView()`, не перегружая `OnWeaponChanged`.
- `SyncDarkMateriaInventory` закрыт dirty-флагом (нет покадровых аллокаций `FString`). Превью оружия и картинки логов (`LOGS`) подгружаются асинхронно.
- Намеренные заглушки **`EQUIP`** и **`LOAD GAME`**, а также вёрстка всех `WBP_*` сохранены без изменений.
