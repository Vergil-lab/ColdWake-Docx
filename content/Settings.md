# Настройки игры и переназначение клавиш

В `/Game/Aelite/UI/Menus/Settings/` лежат `DA_SettingsConfig`, `WBP_SettingsHost` (6 вкладок) и панели категорий. Что ещё проверить в Shipping, описано в [листе ручной проверки](ACCEPTANCE.md).

## 1. Архитектура ядра (`Source/Aelite/Settings/`)

| Класс | Роль |
|---|---|
| `AeliteSettingsTypes.h` | Enum'ы (`EAeliteColorblindMode`, `EAeliteAudioDynamicRange`, `EAeliteWindowMode`), `FAeliteRemappableInputEntry`, полный снимок `FAeliteSettingsState` (pending copy для `Apply`/`Revert`/`Reset`) |
| `UAeliteSettingsConfig` | `UDataAsset` (`/Game/Aelite/UI/Menus/Settings/DA_SettingsConfig`): списки разрешений, лимитов FPS, цветов прицела, опциональные `USoundMix`/`USoundClass`, **29 строк назначений клавиатуры и мыши** (`RemappableBindings`) в 5 категориях (`Movement`, `Combat`, `Weapons`, `Camera`, `Interface`) и **3 пресета геймпада** (`GamepadPresets`: `Default`, `Tactical`, `Legacy`) |
| `UAeliteGameSettingsSave` | Слот `AeliteUserSettings`, `SchemaVersion = 1`. После записи проверь `GetLastSaveFailed()` и повторную загрузку в том же профиле |
| `UAeliteGraphicsSettingsApplier` | Разрешение, режим окна, VSync, Max FPS, Resolution Scale, пресет (`Low/Med/High/Epic/Custom`) и 8 раздельных уровней scalability, Motion Blur, Bloom, Gamma, FOV, Ray Tracing (`bOutRestartRequired` при смене RT) |
| `UAeliteAudioSettingsApplier` | `MasterVolume` (`FAudioDevice::SetTransientMasterVolume` работает сразу даже без `SoundClass`), `Music/SFX/Voice/UI` (через `SoundMix` при назначении ассетов), `bMuteWhenUnfocused`, `DynamicRange` (`Full / Headphones / NightMode`) |
| `UAeliteAccessibilitySettingsApplier` | Режим и сила цветового фильтра, интенсивность тряски и снижение движения. Для остальных полей доступности см. матрицу ниже |
| `UAeliteInputRemapManager` | Переназначение `Action` и `Axis` (по знаку `Scale`) в `UInputSettings`, сохранение вторичных биндов (`P`, `RMB`), поиск и обмен конфликтов (`bAllowConflictSwap`), раздельное восстановление (`ResetBindingsByDevice`), применение пресетов кнопок/стиков геймпада (`ApplyGamepadPreset`), runtime мёртвых зон (`ApplyGamepadDeadzones`), `SaveKeyMappings()` и мгновенный `ForceRebuildingKeyMaps(true)` без перезапуска |
| `UAeliteSettingsSubsystem` | `UGameInstanceSubsystem` (0 `Tick`): авто-загрузка и применение при старте игры, `ApplyAndSaveSettings`, `ResetCategoryToDefaults`, `RebindInput`, `ResetAllBindings`, делегаты `OnSettingsApplied` и `OnKeyBindingsChanged` |

## 2. Модульный UI (`Source/Aelite/UI/Menus/Settings/` и `/Game/Aelite/UI/Menus/Settings/`)

WBP_SettingsHost встроен в WBP_MainMenu. В игре открой Esc → Settings, в PIE используй P. В досье настроек нет. Для подсказок редактируй HelpByRow в Class Defaults панели и HelpPreview → Brush → Image в Designer. После смены режима экрана повторно нажми Apply в течение DisplayConfirmationSeconds (15 секунд) либо нажми Revert. По истечении времени возвращается предыдущий режим.

- **WBP_SettingsHost** содержит шесть разделов слева. Порядок разделов AUDIO, GRAPHICS, KEY BINDINGS, INTERFACE, GAMEPAD, ACCESSIBILITY. Действия снизу применяют, отменяют или сбрасывают значения.
- **`WBP_SettingsGraphics`** (`UAeliteGraphicsSettingsPanelWidget`) — все параметры графики и экрана.
- **`WBP_SettingsAudio`** (`UAeliteAudioSettingsPanelWidget`) — 5 каналов громкости, отключение звука в фоне, динамический диапазон.
- **`WBP_SettingsAccessibility`** (`UAeliteAccessibilitySettingsPanelWidget`) — дальтонизм, субтитры, масштаб HUD, тряска, отключение вспышек, прицел, режим прицеливания.
- **`WBP_SettingsControls`** (`UAeliteControlsSettingsPanelWidget`) — настройки мыши (чувствительность, инверсия X/Y) и **категоризованный** список ремаппинга клавомыши (`MOVEMENT`, `COMBAT`, `WEAPONS`, `CAMERA`, `INTERFACE`), сброс только клавомыши.
- **`WBP_SettingsGamepad`** (`UAeliteGamepadSettingsPanelWidget`) — пресеты кнопок (`DEFAULT`, `TACTICAL / BUMPER JUMPER`, `LEGACY R1/L1`), раскладка стиков (`STANDARD` / `SOUTHPAW`), раздельные `SENS X/Y`, множитель `ADS`, кривая отклика, инверсия X/Y, радиальные мёртвые зоны левого и правого стиков, резерв вибрации и живая легенда кнопок выбранного пресета.
- **`WBP_KeyBindRow`** (`UAeliteKeyBindRowWidget`) — переиспользуемая строка захвата клавиши/кнопки мыши/колеса (`Escape` отменяет захват без потери бинда, фокус геймпада включён).
- **`WBP_SettingsInterface`** (`UAeliteInterfaceSettingsPanelWidget`) содержит масштаб, цвета и видимость элементов HUD.

### Две клавиши на действие

В **Key Bindings** щёлкни по ячейке или выбери её стрелками и нажми Enter. Затем нажми нужную клавишу или кнопку мыши. Esc отменяет захват. Для удаления второй привязки выбери Secondary и нажми Delete. При пустой ячейке занятую другим действием клавишу назначить нельзя. Если обе ячейки заняты и для обеих строк разрешён `bAllowConflictSwap`, возможен обмен. Повтор одной клавиши в обеих колонках одного действия блокируется.

Успешные изменения сохраняются сразу. Для основной колонки сохранились прежние ключи в `FAeliteSettingsState::CustomBindings`. Для второй колонки используется суффикс `:Secondary`, например `Axis:MoveForward:+:Secondary`. Отсутствие такого ключа означает исходное назначение, а сохранённый пустой FKey снимает даже заданную по умолчанию вторую клавишу. Кнопка Reset All Bindings восстанавливает обе колонки для клавиатуры и мыши. Настройки чувствительности и инверсии расположены ниже списка.

## 3. Как править без кода

- В `DA_SettingsConfig → Remappable Bindings` задай **Default Key** и **Default Secondary Key** в одной строке. Второе поле может оставаться пустым. Для направления оси сохраняй знак Axis Scale. Исходные вторые назначения для MeatHook и MainMenu — ПКМ и P.
- В `WBP_SettingsHost → SettingsScale → SettingsSize → SettingsLayout` меняй CategoryRail, PanelSwitcher и HostFooter. Сохраняй соответствие индексов панелей исходным категориям. Для смены порядка клавиатурной навигации меняй порядок TabSlot внутри CategoryRail → CategoryButtons вместе с координатами. В Render Transform → Scale группы CategoryButtons стоит 0,82 по обеим осям. Масштаб применяется только к шести кнопкам, их иконкам и подписям.
- Цвета клавиш задаются в `WBP_KeyBindRow → Class Defaults → Style`. Оставь KeyBtn, SecondaryBtn, KeyText и SecondaryText. Для общей подсказки используй ключ KeyBindRowBg в `WBP_SettingsControls → Class Defaults → Help By Row`. Можно задать отдельную подсказку по имени действия. Для остальных настроек ключом служит имя Border строки с окончанием Bg.
- Подсветка задаётся в Focused Row Brush. У ползунка Slider и индикатора ProgressBar общий родитель Overlay. Заполнение обновляется при переключении раздела, загрузке значений и событиях изменения без Tick. Материалы линий и символов находятся в `/Game/Aelite/UI/Materials/Settings/`.

- **Добавить/убрать переназначаемую клавишу, разрешение, FPS или SoundClass:** открой `/Game/Aelite/UI/Menus/Settings/DA_SettingsConfig`.
- Для изменения внешнего вида открой соответствующую панель `WBP_Settings*` или `WBP_KeyBindRow` в Designer. После Compile сравни панель в главном меню и паузе в новой сессии.
- Для правок используй Designer. Повторный запуск генератора дерева может заменить ручную раскладку.

<a id="gamepad"></a>
### Xbox и PlayStation (включая нативный DualSense Bluetooth)

Открой Project Settings → Input или `Config/DefaultInput.ini`. Обе раскладки используют общие клавиши Gamepad UE4.

- Для **Sony DualSense (`VID 054C`, `PID 0CE6`) по Bluetooth и USB** подключён встроенный read-only Win64 HID-плагин `Plugins/AeliteDualSenseInput` (отчёты Bluetooth `0x01`/`0x31` с проверкой CRC-32 и USB `0x01`, без внешних SDK и драйверов, с автоподключением и освобождением кнопок при потере фокуса/разрыве связи). **Обнаружение полностью событийное:** `IWindowsMessageHandler` + `RegisterDeviceNotificationW` (`GUID_DEVINTERFACE_HID`, `WM_DEVICECHANGE`) и однократный асинхронный стартовый поиск (`Async(ThreadPool)`) с предварительной фильтрацией по PnP-пути/HardwareID — без периодического опроса в `Tick` и без открытия посторонних HID-устройств. Вибрация, адаптивные курки, гироскоп и тачпад вне объёма.
- Для диагностики в Development-сборках доступны консольные команды `Aelite.InputDiag` (выводит `ScanCount`, `ScanDurationMs`, `LastScanDurationMs`, `GameThreadScanMs`, `Connected`, `Transport`, `PendingDiscovery`, `ReconnectCount`, `Listener`, `DevChangeEvents`, `SkippedEvents`, `LastScanSkipped` без MAC-адреса, серийника и сырых байтов) и `Aelite.DualSenseSelfTest` (**28 проверок** декодера, передачи осей, отпускания кнопок и фильтра путей HID). Проверь в игре взгляд вверх и вниз, выбор верхнего сектора колеса и движение вперёд при Southpaw. Инверсия камеры задаётся в настройках игрока.
- Если пользователь дополнительно включает внешний эмулятор XInput (например, DS4Windows/Steam Input), в Development можно подавить HID-ввод консольной переменной `Aelite.DualSense.DedupeWithXInput 1`. При этом достаточно любого подключённого XInput, включая отдельный Xbox. Для проверки одного DualSense по Bluetooth выключи эмуляторы и верни значение 0.

| Действие | Xbox | PlayStation |
|---|---|---|
| Движение и обзор | Левый и правый стики | Левый и правый стики |
| Прыжок, подход к уступу | A | Крест |
| Рывок | LB или B | L1 или круг |
| Атака, взаимодействие с тотемом | RT | R2 |
| Дополнительный выстрел или крюк | LT | L2 |
| Перезарядка поддерживаемого оружия | X | Квадрат |
| Последнее оружие | Y | Треугольник |
| Колесо оружия | Удерживать RB и выбрать стиком | Удерживать R1 и выбрать стиком |
| Предыдущее или следующее оружие | Крестовина влево или вправо | Крестовина влево или вправо |
| Смена вида и плеча, если доступны | Крестовина вверх и вниз | Крестовина вверх и вниз |
| Осмотр и добивание | Нажать левый или правый стик | L3 и R3 |
| Тактическое и главное меню | View и Menu | Create/Share и Options |

Оси `GamepadTurn` и `GamepadLookUp` передают поворот в `AAelitePlayerController`. Базовая скорость `StickLookRate` = `(110, 75)` град/с (умножается на `GamepadSensitivity` / `GamepadVerticalSensitivity` / `GamepadAimSensitivity` с кривой отклика `GamepadResponseCurve` и радиальной мёртвой зоной `GamepadDeadzoneRight`). `StickWheelThreshold` задаёт минимальный наклон для выбора сектора (0,35). Для правок в Blueprint создай дочерний класс этого контроллера и укажи его в GameMode → Player Controller Class.

`UAeliteInputRemapManager` проверяет тип устройства (`bGamepadBinding` / `IsGamepadKey()`) при переназначении, чтении сохранённых привязок и сбросе по устройству (`ResetBindingsByDevice`). Изменение клавиатурного действия сохраняет привязку геймпада, а смена пресета геймпада не трогает клавомышь. Для `Gamepad_RightX/Y` в памяти ставится нулевая осевая `DeadZone` в `PlayerInput`, чтобы круговая мёртвая зона применялась без двойного ограничения `BaseInput.ini` (`0.25`).

## 4. Применение и сохранение

В `DA_SettingsConfig` 29 строк, включая направления осей и прямые слоты 1–10. Отдельно проверяй полную раскладку `DefaultInput.ini`. При захвате клавиши Escape отменяет ввод. При `bAllowConflictSwap` проверь обмен занятых клавиш и сохранность вторых назначений P и ПКМ.

| Действие | Ожидаемый результат |
|---|---|
| Изменить чувствительность и выбрать Revert до Apply | `RevertPendingSettings` вызывает `RefreshAll` и перечитывает текущие значения панели |
| Успешно поменять клавишу или сбросить категорию | `RebindInput` и `ResetCategoryToDefaults` сразу вызывают сохранение. Revert панели не возвращает предыдущую запись |
| Применить и перезапустить игру | Проверь слот `AeliteUserSettings.sav`, состояние после загрузки и отсутствие SAVE FAILED |
| Вернуть графику после начала подтверждения | Отдельный API `RevertGraphicsChanges` восстанавливает снимок. Проверь флаг перезапуска RT относительно стартового значения |

### Impact intensity

В **Settings → Interface** под **HUD opacity** расположен ползунок **Impact intensity**. Он задаёт силу вспышки у края и дуги направления урона. Значение от 0 до 100%, по умолчанию 60%. Ноль отключает оба эффекта. В **Accessibility** отключение вспышек имеет приоритет и сохраняет выбранную интенсивность.

В `WBP_SettingsInterface` за строку отвечает `UiImpactRowSize`, за значение — `ImpactIntensitySlider`. `Apply` сохраняет `FAeliteSettingsState::ImpactIntensity`, `Revert` восстанавливает применённое значение, `Reset Tab` берёт его из `DA_SettingsConfig → Default State → Interface`. Маркеры попадания по врагам настраиваются отдельно.

### Проверка Settings на Training

Запусти Development с `-game -ExecCmds=Aelite.UISmoke -SettingsCheck -UserDir=<отдельный каталог для теста>`. После `SettingsCheck DONE` перезапусти с тем же каталогом и дополнительным `-VerifySecondary`. Первый проход назначает ↑ второй клавишей движения вперёд. Второй проверяет восстановление, удаление, обработку конфликта и сбрасывает тестовые назначения. Используй отдельный профиль, так как сценарий записывает SaveGame.

### Проверка звука в Training

В `DA_SettingsConfig` полям **Master Sound Mix**, **Music Sound Class**, **SFX Sound Class** и **UI Sound Class** назначены `SMix_Aelite`, `SC_Music`, `SC_Effects` и `SC_UI` из `/Game/Aelite/Audio/`. При замене WAV проверь **Sound Class** у самого звука.

1. Запусти Training со звуком. Убавь Music до нуля и нажми Apply. Должны замолчать фон и оба боевых трека актора `TR_LevelMusic`. При ходьбе шаги остаются слышны.
2. Верни Music, убавь SFX и снова нажми Apply. Проверь шаги, дэш и второй прыжок. Верни SFX, убавь UI, нажми Apply и проверь наведение, нажатие, открытие и закрытие меню. Другим эффектам требуется соответствующий класс.
3. Верни исходные значения. При одинаковой громкости режим Night Mode применяет к музыке множитель 0,60, к шагам — 0,65. В Headphones действуют 0,95 и 0,90, в Full — 1 и 1.

## 5. Покрытие полей FAeliteSettingsState

Матрица отражает наличие кода и зависимостей. Для R51 отдельно нужны проверка изображения, звука, ввода и повторного запуска на чистом профиле.

- **Валидация и устойчивость:** проверка `UAeliteGameSettingsSave::CurrentSchemaVersion = 1` и повреждённых `.sav` с `Warning`, возврат `bool` из `SaveSettingsToDisk()` + `GetLastSaveFailed()`, честный статус `SAVE FAILED` в `WBP_SettingsHost`, пересчёт флага перезапуска RT относительно стартового значения (без «липкого» предупреждения), хук `PostLoadMapWithWorld` для повторного применения аудио, валидация enum и `CrosshairColorIndex`, API отката графики (`BeginGraphicsConfirmation` / `ConfirmGraphicsChanges` / `RevertGraphicsChanges`), восстановление `DefaultKey` для записей вне `CustomBindings`.
- **Есть обработчик применения.** Интенсивность входящего урона `ImpactIntensity` и отключение вспышек `bDisableFlashingEffects` применяет HUD. Графика (19) включает `Resolution`, `WindowMode`, `bVSync`, `MaxFPS`, `ResolutionScale`, `OverallQuality`, восемь уровней scalability, `MotionBlurQuality`, `BloomQuality`, `BrightnessGamma`, `FieldOfView` для FP и `bRayTracingEnabled`. Дополнительно применяются `bMuteWhenUnfocused`, `ColorblindMode`, `ColorblindSeverity`, `ScreenShakeScale`, `bReduceMotion`, `MouseSensitivity`, `bInvertY`, `bInvertX` и `CustomBindings`.
- **Категория 2 — громкость и динамический диапазон (6).** `MasterVolume` применяется через аудиоустройство без отдельного `MasterSoundClass`. `MusicVolume`, `SFXVolume` и `UIVolume` управляют музыкой Training, движением и интерфейсом. `DynamicRange` корректирует уровни групп. Для `VoiceVolume` ещё нужен звуковой класс.
- **Категория 3 — только Save/Load без runtime-потребителя (8):** `bHighContrastUI`, `bSubtitlesEnabled`, `SubtitleScale`, `HUDScale`, `CrosshairColorIndex`, `CrosshairScale`, `bHoldToAim`, `bThirdPersonDefault`.
- **Категория 4 — намеренные заглушки в `FAeliteSettingsState` (0).** *(Кнопки `EQUIP` и `LOAD GAME` являются намеренными заглушками UI, не полями настроек.)*

## 6. Владельцы сохраняемых параметров и защита UMG (Unreal-First)

- **`AeliteGraphicsSettingsApplier`:** `r.ViewDistanceScale` больше не перезаписывается вручную — единственным источником значения является штатный `Scalability` (`[ViewDistanceQuality@0..3]` в `BaseScalability.ini`). `SaveSettings()` вызывается только в ветке `ApplyNonResolutionSettings()`, так как `ApplySettings(false)` сохраняет настройки сам.
- **Матрица владения:**
  - `GameUserSettings.ini` (движок) + `AeliteUserSettings.sav`: 14 полей графики и display (`Resolution`, `WindowMode`, `bVSync`, `MaxFPS`, `ResolutionScale`, `OverallQuality`, 8 уровней scalability).
  - `Input.ini` (движок) + `AeliteUserSettings.sav`: `CustomBindings`, `GamepadButtonPreset`, `GamepadStickLayout`.
  - `AeliteUserSettings.sav`: `MotionBlurQuality`, `BloomQuality`, `BrightnessGamma`, `FieldOfView`, `bRayTracingEnabled`, аудио, доступность, чувствительности/инверсия/кривая/мёртвые зоны.
- **DualSense (`Plugins/AeliteDualSenseInput`):** `FAeliteDualSenseReportDecoder::StickDeadzone` снижен до `0.0f` — плагин отдаёт нормализованные сырые оси без диагонального крестообразного среза. Единственную пользовательскую радиальную мёртвую зону применяет `AAelitePlayerController::PostProcessInput` (правый стик) и `UPlayerInput::SetAxisProperties` (левый стик).
- **Защита ручных правок UMG:** `AeliteSettingsAssetBuilder`, `AeliteDarkMateriaAssetBuilder` и `AelitePlayerPanelsAssetBuilder::RebuildDeathScreen` пропускают существующие непустые деревья (и уже встроенный `EmbeddedSettingsHost`) без модификации пакета. Перезапись возможна только явным флагом `bForceRebuild` / `bForceReplace = true`.
- **Повторное открытие панелей:** `Controls` и `Gamepad` не перестраивают список строк заново, если конфигурация привязок / выбранный пресет не изменились.
