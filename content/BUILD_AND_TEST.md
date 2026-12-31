# Сборка и тестирование Aelite

## Проверка меню и карты

В отдельном тестовом профиле запусти Training с `-game -d3d12 -RenderOffscreen -NoIni -UserDir=<отдельная папка> -ExecCmds=Aelite.UISmoke -UIShots`. Нужен рендер, NullRHI не подходит. Команда меняет состояние тестового мира и возрождает героя. В журнале должна появиться строка `UI91 DONE failures=0`. Ввод стиков проходит через Slate. Для приёмки на устройстве проверь плавный ход, удержание, отпускание и R3. Проверь также возврат значков при движении мышью.

### Карта, настройки и входящий урон

Запускай сценарии по отдельности на Training в режиме Development. Каждому сценарию выдели собственный тестовый профиль через `-UserDir=<отдельная папка>`. Для повторного запуска того же сценария сохрани выбранный путь.

| Что проверить | Параметры запуска | Признак успеха |
|---|---|---|
| Управление картой через Slate | `-game -d3d12 -RenderOffscreen -ExecCmds=Aelite.MapSmoke` | В журнале есть `MAPQA DONE failures=0`. Проверь также снимок `Map_Default.png`. |
| Вторая клавиша | `-game -ExecCmds=Aelite.UISmoke -SettingsCheck` | После `SettingsCheck DONE` перезапусти с дополнительным `-VerifySecondary`. Проверь сохранение, удаление и конфликт клавиш. |
| Направление урона | `-game -ExecCmds=Aelite.ImpactSmoke` | Повтори с `-ImpactReload`. Ожидается `IMPACT DONE failures=0` и восстановление значения 35%. |

[Инструкция по настройкам](Settings.md#проверка-settings-на-training) · [Проверка рук Arden S7](arden-s7.md#проверка-в-training)


> **Срез R52.** Готовый Win64 Shipping R51 прошёл Build, Cook, Stage, Package и Archive с `ExitCode=0`. В cook зарегистрированы 6 предупреждений и отдельный `handled ensure` при завершении. [Ручная проверка R51](ACCEPTANCE.md). Команды ниже предназначены для следующего согласованного прогона.

## Окружение

- Windows x64, командный **Unreal Engine Vite 4.27.2** с готовыми `UE4Editor.exe`, `UE4Editor-Cmd.exe` и UnrealBuildTool. Идентификатор проекта — `UE_ViteFork`. При запуске через явный путь к движку настройки ассоциации не нужны. Для запуска двойным щелчком или интеграции с IDE ассоциация должна указывать на эту версию движка. На проверенной машине она зарегистрирована в `HKCU\Software\Epic Games\Unreal Engine\Builds`.
- Visual Studio с workload **Desktop development with C++**, MSVC x64 и Windows SDK. На проверенной машине UBT выбрал **Visual Studio 2026 Community**, MSVC **14.51.36231**, SDK **10.0.26100.0**. Для другой версии Visual Studio и SDK сначала сверь фактически выбранный инструмент в выводе UBT.
- Для целевого режима нужна видеокарта и драйвер с поддержкой DX12 и Ray Tracing. Прогон R1 выполнен на GeForce RTX 5070. Для проверки создания исторической конфигурации нужен Python Script Plugin и Editor Scripting Utilities в командной сборке. Команда подготовки в этой сборке проверена.
- Открой PowerShell в корне проекта. Подставь свои пути. Команды запуска smoke проверены на PowerShell 7 и Windows PowerShell 5.1; полный набор выполнен на PowerShell 7.

```powershell
$engine = Read-Host 'Путь к папке UnrealEngineVite'
# Откройте PowerShell в корне Aelite
$project = (Resolve-Path .\Aelite.uproject).Path
```

## Сборка Editor

Закрой Editor перед сборкой, чтобы DLL не были заняты. Для командной сборки решение Visual Studio не требуется.

```powershell
& "$engine\Engine\Build\BatchFiles\Build.bat" AeliteEditor Win64 Development "-Project=$project" -WaitMutex -NoUBTMakefiles -MaxParallelActions=2
if ($LASTEXITCODE -ne 0) { throw "Editor build failed (exit $LASTEXITCODE)" }
```

Успешная сборка создаёт `Binaries/Win64/UE4Editor-Aelite.dll`, `UE4Editor-AeliteEditor.dll` и `AeliteEditor.target`. Сообщение `Target is up to date` означает, что пересборка не потребовалась. Команда выше проверена и на рабочем проекте, и в копии Source/Config без Binaries и Intermediate. Она собирает только цель Editor.

## Сборка Game и Shipping (R51)

Для сверки R51 использовался результат упаковки в `Aelite-R51-Shipping\WindowsNoEditor`. Для следующей сборки выбери новый каталог. Между командами проверь код завершения.

```powershell
# Standalone Game (Development) — проверка отсутствия UnrealEd-зависимостей
& "$engine\Engine\Build\BatchFiles\Build.bat" Aelite Win64 Development "-Project=$project" -WaitMutex -NoUBTMakefiles -MaxParallelActions=2

# Полный Cook / Stage / Package Win64 Shipping во внешний каталог
$archive = Join-Path (Split-Path -Parent $PWD.Path) ("Aelite-Shipping-" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
& "$engine\Engine\Build\BatchFiles\RunUAT.bat" BuildCookRun -project="$project" -noP4 -platform=Win64 -clientconfig=Shipping -build -cook -stage -pak -archive -archivedirectory="$archive" -nocompileeditor -unattended -utf8output -SkipCookingEditorContent -ubtargs="-MaxParallelActions=2" -compile
if ($LASTEXITCODE -ne 0) { throw "Shipping failed (exit $LASTEXITCODE)" }
```

## Запуск проекта

```powershell
& "$engine\Engine\Binaries\Win64\UE4Editor.exe" $project -d3d12
```

Editor по умолчанию открывает **L_Arena_VerticalTest**. В Content Browser выбери Foundry из `/Game/Aelite/Maps/Slice/` для проверки готовой арены. Начинай каждый сценарий в новой PIE-сессии. Smoke могут менять состояние мира, текущий инвентарь и загруженную карту.

Версия с `UE4Editor-Cmd.exe -game` запускает отдельный игровой сеанс из Editor-бинарников. Ей не нужна Game-цель. Используй её для воспроизводимых проверок из таблиц ниже.

## Проверка первого слота и общего запаса

В новом игровом сеансе с собранным AeliteEditor запусти отдельный сценарий `Tests/AeliteVesperSmoke.cpp`. Параметр `-VesperFrames` добавляет контрольные кадры. Для проверки звука используй режим с фиксированным шагом и включённым аудиомикшером.

```powershell
& "$engine\Engine\Binaries\Win64\UE4Editor-Cmd.exe" $project /Game/Aelite/Development/Maps/L_Arena_VerticalTest?game=/Game/Aelite/Development/Core/BP_AeliteGameMode_LoadoutTest.BP_AeliteGameMode_LoadoutTest_C -game -d3d12 -RenderOffscreen -windowed -UseFixedTimeStep -fps=60 -seconds=19 -AudioMixer -DeterministicAudio -NoIni -NoP4 -unattended -nosplash "-ExecCmds=Aelite.VesperSmoke" -VesperFrames
```

Ищи `AELITE_VESPER_SMOKE 44/44 failures=0` в журнале. Повтори при `-fps=30`, `60`, `120` и `144`. Строки `VDPLAY GRAPH` показывают реально пройденные состояния. Для DB-666 проверь FireR → Reload → Ready и ненулевой масштаб кистей. Параметр `-VesperFrames` сохраняет серию `V08_Break_*.png`. Отдача проверяется относительно времени фактического нажатия. Сценарий временно отключает входящий урон для тестового персонажа и направляет ствол в пол, чтобы не получить добычу от убитых врагов. При завершении восстанавливает уязвимость и направление взгляда. В PIE дополнительно сравни остаток Shells после смены оружия, подбора и стрельбы. На старте с LoadoutTest без подбора выбери **1**, затем нажми ЛКМ и через полсекунды ПКМ. У Vesper ожидай 24/48 → 23/48 → 14/48. Выбери **5**. У DB-666 ожидай 2/14, после выстрела 0/14, после перелома 2/12. Вернись на **1** и проверь 12/48. При остатке меньше 9 ПКМ Vesper не вызывает залп, крюк или перезарядку.

## Первый подбор, руки и геймпад

После сборки AeliteEditor в отдельном процессе запусти из корня проекта два варианта Training. В первом профиль запрашивается при подборе, во втором он уже в памяти. Сценарий использует временный уступ и не сохраняет уровень.

```powershell
foreach ($run in 'cold', 'warm') {
    $flags = @('-CheckPad', '-NoGamepad', '-HandsFrames')
    if ($run -eq 'warm') { $flags += '-WarmHands' }
    $log = Join-Path (Get-Location) "Saved\Logs\Hands-$run.log"
    & "$engine\Engine\Binaries\Win64\UE4Editor-Cmd.exe" $project /Game/Aelite/Maps/Slice/L_Slice01_Training -game -d3d12 -RenderOffscreen -windowed -ResX=1280 -ResY=720 -ForceRes -UseFixedTimeStep -fps=60 -seconds=19 -NoSound -NoIni -NoP4 -unattended -nosplash "-ExecCmds=Aelite.HandsSmoke" "-abslog=$log" @flags
    Select-String -Path $log -Pattern 'AELITE_HANDS_|AELITE_PAD_'
}
```

Ожидаются `AELITE_HANDS_PASS` и при `-CheckPad` также `AELITE_PAD_PASS`. В двух строках `AELITE_HANDS_IK` проверь `leftOnly=1 rightOnly=1`. Тест сравнивает позы при отключении каждой стороны и погрешность до ограниченной цели IK на прямом и косом уступах. Проверь `raw=0` и `ref=0` в `AELITE_HANDS_DRAW`. Сценарий проверяет движение и остановку кулаков, подъёмы до и после подбора, первый кадр Vesper, оба стика, открытие колеса в центре, выбор сектора и расход 9 + 1 Shells. `-HandsFrames` перезаписывает одноимённые снимки в `Saved/Screenshots/Windows`. Скопируй снимки первого запуска перед вторым, если нужно сравнить их.

В `-CheckPad` события подаются в PlayerController. Ключ `-NoGamepad` изолирует тест от физических устройств. Проверь `AELITE_PAD_CONFIG` и `AELITE_PAD_LOOK`, включая обратное направление и учёт инверсии. Для физического DualSense запусти Development без `-NoGamepad`, выполни `Aelite.DualSenseSelfTest` (ожидается `AELITE_DUALSENSE_SELFTEST 28/28 failures=0`), затем `Aelite.InputDiag` до и после движения стиков. Сверь транспорт, прирост `decoded` и `events`, `ScanCount`, `GameThreadScanMs` и `LastScanSkipped`. Отдельно проверь повторный PIE, реальное устройство, LT/L2 с DB-666 и навигацию в нужных экранах меню. Дополнительные стабилизационные проверки: `Aelite.FinisherTests` (12/12), `Aelite.CameraRigTest` (8/8), `Aelite.FootstepCueTest` (6/6), `Aelite.BtApproachTest` (3/3), `Aelite.ProgressionLabelsTest` (2/2). Этот сценарий запускается отдельно от пакета Current.

## Актуальные smoke

Финальный прогон R50 сохранён в `Saved/Smoke/R50-Current-Final-20261226-194103/results.json`. Все восемь сценариев прошли. Цифры в таблице относятся к этому срезу. Условия карт при следующем запуске следует сверить с содержимым проверяемой версии.

`SliceProgressSmoke` перемещает игрока и наносит принудительный урон. Он проверяет ход событий. Ручной бой, баланс, звук, производительность и запуск готового Shipping оценивай отдельно по [листу ручной проверки](ACCEPTANCE.md).

Из корня проекта после успешной сборки:

```powershell
& .\Tools\RunAeliteSmoke.ps1 -EngineRoot $engine
& .\Tools\RunAeliteSmoke.ps1 -EngineRoot $engine -Test InventoryHudSmoke
```

Для L_Arena_VerticalTest и L_TestArena скрипт выбирает тестовый GameMode через URL `?game=/Game/Aelite/Development/Core/BP_AeliteGameMode_LoadoutTest.BP_AeliteGameMode_LoadoutTest_C`. В Training сценарий проверяет кулаки, 100/50, оба подбора, один выбор и возрождение. Передай при запуске процесса `-TrainingChoice=0`, `1` или `2` для Shells, брони или HP соответственно. По умолчанию выбран первый вариант.

Скрипт запускает восемь сценариев `Current`, каждый в отдельном процессе Editor с `-game`, DX12, Ray Tracing, `-NoSound`, фиксированным шагом 30 FPS и окном 640×360 вне экрана. Лимиты в таблице заданы в симулированном игровом времени. Для одиночного запуска передай имя из первого столбца.

| Имя в скрипте | Карта, условия и команда | Ожидается | Лимит |
|---|---|---|---:|
| `InventoryHudSmoke` | `/Game/Aelite/Development/Maps/L_Arena_VerticalTest`. BP_AeliteCharacter_LoadoutTest, 10 доступных слотов, старт с кулаками. `Aelite.InventoryHudSmoke` | `AELITE_INVENTORY_SMOKE 65/65 failures=0`. Включает пикапы HP, брони, патронов, оружия и их анимацию в радиусе, паркур, крюк и карту | 6 с |
| `MenuAuthoringSmoke` | VerticalTest. Штатный `BP_AeliteHUD` с десятью записями. `Aelite.MenuAuthoringSmoke` | `AELITE_MENU_AUTHORING_SMOKE 13/13 failures=0`. Раскладка, выбор, пустые меши пикапов, кулаки | 6 с |
| `HudPreviewSmoke` | VerticalTest. Доступно 3D-превью выбранного оружия, работает реальный рендер. `Aelite.HudPreviewSmoke` | `AELITE_PREVIEW_SMOKE_PASS capture=1 idle=0` | 6 с |
| `WaveFlowTest` | TestArena. `Aelite.WaveFlowTest` создаёт временных участников и проверяет пороги 0, 1, 3, 5, лимиты, награды, четыре одинаковых лидера, переход и сброс | `AELITE_WAVE_FLOW_TEST 62/62 failures=0` | 17 с |
| `EncounterSmoke` | VerticalTest. Нужен Runner с BP AI. `Aelite.EncounterSmoke /Game/Aelite/Enemies/Runner/BP_Enemy_Runner.BP_Enemy_Runner_C` | `AELITE_ENCOUNTER_SMOKE 48/48 failures=0`. Две независимые арены, поэтапный спавн, `MaxConcurrentEnemies`, награды, очистка и ошибки спавна | 12 с |
| `RegressionSmoke` | VerticalTest. Изолированные фикстуры Combat / Weapons / Enemies / Player / Settings (отдельный временный слот сохранения). `Aelite.RegressionSmoke` | `AELITE_REGRESSION_SMOKE 27/27 failures=0`. Награды без HUD, отсутствие двойной награды, DB-666 (2/1 патрон, возврат 0/1/2 при возрождении), автосоздание и восстановление Custom-пула, токены, резервация добивания, `PlayerState`, `Sanitize`, откат RT и отклонение несовместимой `SchemaVersion` (не входит в Shipping) | 6 с |
| `Aelite.ImpactSmoke` (консоль) | Training, отдельный процесс `-game -UserDir=<тестовый профиль> -ExecCmds=Aelite.ImpactSmoke`. Повторный запуск с тем же профилем и `-ImpactReload` проверяет сохранённые 35%. | `IMPACT DONE failures=0`. Направление попадания, усиление для снаряда и сброс при обычном уроне, броня, экран смерти, титульное меню, ползунок и управление через Slate. | 21 с |
| `Training` | `/Game/Aelite/Maps/Slice/L_Slice01_Training`. BP_AeliteGameMode_Training и штатные объекты карты. `Aelite.SliceProgressSmoke` | 48 проверок и `AELITE_MAP_PROGRESS_PASS L_Slice01_Training`. Пять арен, четыре опциональных боя, повтор после ухода, однократное ядро, статические якоря только за пикапом DB-666, состояния музыки и эвакуация | 75 с |
| `Foundry` | `/Game/Aelite/Maps/Slice/L_Slice02_Foundry`. Обычный GameMode и штатные волны. `Aelite.SliceProgressSmoke` | 50 успешных проверок и `AELITE_MAP_PROGRESS_PASS L_Slice02_Foundry`. Warden и эвакуация с сохранением карты | 75 с |
| `RangedSmoke` | VerticalTest. Нужен Sprinter с BP AI и снарядом. `Aelite.RangedSmoke /Game/Aelite/Enemies/Sprinter/BP_Enemy_Sprinter.BP_Enemy_Sprinter_C` | Два успешных попадания по HP или броне, `AELITE_RANGED_PASS` | 15 с |

## Шаги и переходы музыки в Training

Запускай каждый сценарий в новой игре. В `SliceProgressSmoke` флаг `-CheckScore` дополнительно проверяет фактическое воспроизведение боевых треков. В `StrideSmoke` он требует фоновую музыку. Для этого нужны работающий аудиомикшер и включённый звук.

```powershell
$training = '/Game/Aelite/Maps/Slice/L_Slice01_Training'
$client = "$engine\Engine\Binaries\Win64\UE4Editor-Cmd.exe"
$flags = '-game','-d3d12','-RenderOffscreen','-UseFixedTimeStep','-fps=60','-NoIni','-NoP4','-unattended','-nosplash','-AudioMixer','-DeterministicAudio','-CheckScore'
& $client $project $training @flags -seconds=12 "-ExecCmds=Aelite.StrideSmoke"
& $client $project $training @flags -seconds=60 "-ExecCmds=Aelite.SliceProgressSmoke"
```

Проверь `AELITE_STRIDE_PASS`, положительные `unarmed` и `synced`, а также `exploration=1`. При остановке между проходами шагов быть не должно. Параметр `-StrideFrame` сохраняет кадр с Vesper. Во втором прогоне ожидаются 48 успешных проверок без FAIL и итоговый маркер Training. Оцени громкость и петли вручную по [Audio.md](Audio.md).

## Исторические smoke

Открытие обычного L_TestArena даёт текущего игрока, который начинает без выданного оружия. Для старых тестов нужна одноразовая копия проекта с прежними условиями. Инструмент копирует нужные игровые ресурсы, Config и редакторские DLL. Он пересохраняет только Blueprint оружия, игрока и GameMode **в копии**. Архивы исключены из копирования. Укажи ещё не существующий внешний каталог с достаточным местом для Content и бинарников.

```powershell
$legacy = '..\AeliteSmoke\Procedural'
& .\Tools\PrepareAeliteLegacySmoke.ps1 -EngineRoot $engine -Destination $legacy
& .\Tools\RunAeliteSmoke.ps1 -EngineRoot $engine -Project "$legacy\Aelite.uproject" -Test Legacy
```

`Legacy` запускает Stage2, Stage3, ShieldWeaponSmoke и WeaponSwaySmoke. Для отдельной команды передай её имя скрипту. Копия использует настоящие игровые классы и геометрию L_TestArena. Дробовик имеет 6/24 патрона, 8 физических дробин на выстрел и поштучную перезарядку. Во втором слоте тестовой копии Vesper расходует общие Shells напрямую и использует мгновенное попадание. Основной игровой Vesper сохраняет свои снаряды. Игрок стартует с дробовиком и без брони, чтобы Stage3 проверял прямой урон HP от площадки. В `procedural` дробовик использует процедурный sway. В `animated` сохранён действующий FP Animation Set.

| Команда на `/Game/Aelite/Development/Maps/L_TestArena` | Условия и критерий | Результат R1 |
|---|---|---|
| `Aelite.Stage2Smoke` | Procedural, 30 FPS, 10 с. Боеприпасы 6/24, физические дробины, интервал, прерывание и завершение перезарядки. Метка `AELITE_STAGE2_SMOKE_PASS` | **16/16** |
| `Aelite.Stage3Smoke` | Procedural, 30 FPS, 18 с. На карте минимум две мишени и площадка урона. Проверяет урон одиночной дробиной, убийство мишени, HP на площадке, смерть, прямой вызов `RequestRespawn()` и заряды дэша. Метка `AELITE_STAGE3_SMOKE_PASS` | **24/24** |
| `Aelite.ShieldWeaponSmoke` | Procedural, 30 FPS, 6 с. Проверяет выстрел дробовика, смену на тестовый Vesper, скрытие и Tick убранного оружия, hitscan-урон без спавна дробин и сохранение патронов при смене. Метка `AELITE_SHIELD_WEAPON_PASS` | **7/7**. Историческое имя оставлено для совместимых вызовов |
| `Aelite.WeaponSwaySmoke` | Procedural, 60 FPS, 28 с. Проверяет движение pivot, слои sway, два профиля, ограничения и сон Tick. Метка `AELITE_SWAY_SMOKE_PASS` | **48/49, FAIL**. Понижение pivot при перезарядке не достигло условия исходной проверки |
| `Aelite.FPCheck` | Animated, 60 FPS, 32 с. Проверяет комбинированный риг, сокеты, старые клипы, Notify, камеру, слои и цикл перезарядки. Исторический критерий `FP_RESULT PASS` | **26 PASS, 11 FAIL** среди выполненных проверок. Финальной метки нет. Действующий FP-профиль использует другой набор клипов и Notify. В сценарии опустошения авто-перезарядка начинает вставлять патроны до следующей попытки |

```powershell
$legacyFP = '..\AeliteSmoke\Animated'
& .\Tools\PrepareAeliteLegacySmoke.ps1 -EngineRoot $engine -Destination $legacyFP -Fixture animated
& .\Tools\RunAeliteSmoke.ps1 -EngineRoot $engine -Project "$legacyFP\Aelite.uproject" -Test FPCheck
```

Оба анимационных ограничения воспроизводятся и видны как FAIL. Они не входят в актуальный набор `Current`.

### Профилирование дробовика

`Aelite.ProfileShotgun` — диагностическая команда для отдельной сессии с уже экипированным дробовиком. Она стреляет и перезаряжает до исчерпания боезапаса. На L_TestArena с копией `procedural` проверен запуск при 30 FPS и лимите 60 симулированных секунд:

```powershell
& "$engine\Engine\Binaries\Win64\UE4Editor-Cmd.exe" "$legacy\Aelite.uproject" /Game/Aelite/Development/Maps/L_TestArena -game -d3d12 -RenderOffscreen -windowed -ResX=640 -ResY=360 -NoSound -unattended -nop4 -nosplash -benchmark -fps=30 -seconds=60 "-ExecCmds=Aelite.ProfileShotgun"
```

Для этой конфигурации ожидается `AELITE_PROFILE_FINISHED shots=30 projectiles=240`. Число попаданий зависит от геометрии и разброса. Для сравнения производительности отдельно захватывай трассы одинакового сценария.

## Логи и диагностика

- Скрипт пишет лог на каждый тест и итоговый `results.json` в `Saved/Smoke/<время>/`. `-LogDirectory` задаёт отдельный выходной каталог. Ищи точную итоговую строку теста, отдельные FAIL и строку `Ray tracing is enabled for the game`. Код выхода Editor 0 без итоговой метки теста не подтверждает успех. Обёртка возвращает 1 при таком запуске, найденном FAIL или несовпадении ожидаемого количества проверок карт.
- PIE и обычный Editor пишут основной лог в `Saved/Logs/Aelite.log`. Ошибка старта проявляется до строк проверки. Для ошибок модулей сверь EngineRoot, выбранную версию MSVC/SDK, первую ошибку UBT и наличие редакторских DLL.
- `-NullRHI` подходит для технической загрузки ассетов, Map Check и editor commandlet. Им нельзя подтверждать корректность оружейного превью или визуальный паритет HUD.
- Известный ensure `ToolsetRegistry/FunctionLibraryToolset.cpp:511` возможен при завершении редактора или commandlet. Для диагностики сохраняй весь лог и проверяй порядок сообщений, итог теста и реальный код выхода.
