# Структура проекта

| Путь | Роль |
|---|---|
| `Aelite.uproject` | Проект для командной сборки UE Vite. В файле указана ассоциация `UE_ViteFork` |
| `Source/Aelite/` | Игровой runtime. Папки `Core`, `Player`, `Combat`, `Weapons`, `Enemies`, `Encounters`, `Pickups`, `Animation`, `Progression`, `Settings`, `UI`, `World`, `Subsystems` соответствуют системам |
| `Source/AeliteEditor/` | Инструменты редактора для AI, анимаций, VFX, виджетов UMG (DarkMateria + Settings) и миграции R39 (`AeliteR39MigrationLibrary`). Подключены только к Editor-цели |
| `Source/Aelite/Tests/` | Десять файлов с проверками и профилированием для разработки. Сценарии `Current` перечислены в [BUILD_AND_TEST](BUILD_AND_TEST.md#актуальные-smoke). Команды тестов исключены из Shipping и Test |
| `Content/Aelite/` | Игровые Blueprint, DataAsset, карты и ресурсы. Пакеты открываются под `/Game/Aelite/` |
| `Content/Aelite/Development/` | Тестовые карты, враги TestKit, пример Montage и заглушки оружия. В раскладке используются восемь, прежний `BP_WeaponPlaceholder_01` отвязан от слота 1 |
| `Content/Aelite/Weapons/VesperD12/` | Оружие, FireModes, Projectiles, FirstPerson, Meshes, Audio, Materials, Textures и FX |
| `ArtSource/Weapons/VesperD12/` | Исходники совместного рига Arden и Vesper, FBX и данные клипов |
| `Content/Maps/`, `Content/Environment/` | Карты семейств Sever и Sever17 и связанное окружение на существующих путях |
| `Config/` | Стартовые карты и GameMode, назначение ввода, настройки Windows RHI, список карт cook |
| `Tools/` | Командный запуск smoke и редакторские Python-инструменты. Генераторы карт и Blueprint запускаются только по назначению |
| `Saved/`, `Intermediate/`, `Binaries/` | Логи и результаты smoke, промежуточные файлы и бинарники. `Saved/StagedBuilds/WindowsNoEditor/` содержит файлы для сверки с архивом R51 |
| `docs/` | Быстрый старт, рецепты авторинга и актуальное устройство игровых систем. [START_HERE.md](START_HERE.md) |
| `report_gpt.md` | Хронология изменений, тестов и резервных копий |

## Карты и назначение

| Карта | Для чего открывать |
|---|---|
| `/Game/Aelite/Development/Maps/L_Arena_VerticalTest` | Карта редактора по умолчанию. Инвентарь, HUD, превью, боевые smoke |
| `/Game/Aelite/Development/Maps/L_TestArena` | Сценарии ранних этапов, мишени и площадка урона. Исторический старт с оружием воспроизводится в отдельной копии |
| `/Game/Aelite/Maps/Slice/L_Slice01_Training` | Стартовая карта по `GameDefaultMap`. Для версии R51 см. [Ручная проверка R51](ACCEPTANCE.md) |
| `/Game/Aelite/Maps/Slice/L_Slice02_Foundry` | Шесть волн, Warden и завершение столкновения |

В Unreal Editor пути можно сверить через **Copy Reference**. Для запуска карты передавай путь пакета без суффикса объекта. Для аргумента класса Blueprint используй путь сгенерированного класса с окончанием `_C`. Точные примеры есть в [BUILD_AND_TEST.md](BUILD_AND_TEST.md).

Назначение игровых классов и редакторских помощников описано в [CLASS_MAP.md](CLASS_MAP.md).

В `Config/DefaultGame.ini` проверь `MapsToCook` и `DirectoriesToAlwaysCook`. Для R51 в пакет вошли обе игровые карты, `DA_CombatRewards` и `DA_SettingsConfig`. Тестовые карты в состав поставки не вошли. Достижимые по ссылкам игровые ресурсы из `Development/` могут попасть в cook.

## Блокаут Training

Карта находится в `Maps/Slice/L_Slice01_Training`. Сетка, разметка и материал подписей хранятся в `World/Training/Materials`. Волны находятся в `Encounters/Data/Training`, противники в `Development/Enemies/TestKit/Training`, таблицы добычи в TestKit на уровень выше. Стационарные предметы находятся в `Pickups/Supplies`, добыча в `Pickups/Drops`. Исходные FBX находятся вне Content в `ArtSource/Pickups/Training`.

В `Training/Rewards` на уровне размещены `Weapons/VesperD12/BP_WeaponPickup_VesperD12`, `Weapons/Shotgun/BP_WeaponPickup_DB666` и `Progression/BP_UpgradeTotem`. Режим `Core/BP_AeliteGameMode_Training` использует `Player/BP_AeliteCharacter`. Для прежней раскладки выбери `Development/Core/BP_AeliteGameMode_LoadoutTest` с `Player/BP_AeliteCharacter_LoadoutTest`. Основной режим и карта не зависят от тестовой копии.

### Открытые стычки, крюк и звук

- На Training пять основных стычек и четыре тотема в `Training/01_Link/Skirmish` … `Training/04_Link/Skirmish`. Авторские шаблоны находятся в `Encounters/CombatDesigner/Instances/`, игровые снимки в `Encounters/CombatDesigner/Baked/`. Для [правки боёв](designer.md#как-изменить-стычку-training-в-combat-designer) открывай акторы `ACD_…` в плагине. Старые `Encounters/Data/Training/` сохранены как исходные данные.
- В `Training/Mobility` лежат 34 экземпляра `World/Hook/BP_HookAnchor` с дочерними скобами. Они стоят на маршруте только после места выдачи DB-666 за воротами 02.
- `Training/Audio/TR_LevelMusic` использует `Audio/Music/Training/BP_LevelMusic_Training`. WAV находятся в `ArtSource/Audio/Music/Training`, `ArtSource/Audio/Player/Footsteps`, `ArtSource/Audio/Player/Movement` и `ArtSource/Audio/UI`. Импортированные звуки лежат в таких же папках под `Content/Aelite/Audio`. Там же в корне Audio лежат `SC_Music`, `SC_Effects`, `SC_UI` и `SMix_Aelite`. См. [Audio.md](Audio.md).
- Исходники кулаков и подъёма на уступ (`FP_BoxMantle.fbx`) лежат в `ArtSource/Player/Arden/Boxer`. Переимпорт выполняется в `Content/Aelite/Player/Arden/Boxer` с сохранением скелета Arden. Там же находятся `ABP_Boxer` и `ABP_Mantle`. Оружейные автоматы лежат в `Weapons/VesperD12/FirstPerson/ABP_VesperD12` и `Weapons/Shotgun/FirstPerson/ABP_FirstPerson`. См. [Animation](Animation.md).
