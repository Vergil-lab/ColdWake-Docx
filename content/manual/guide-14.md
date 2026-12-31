# Стандарт Unreal-First: настройка без C++

Все новые и обновлённые возможности Aelite следуют правилу Unreal-First ([docs/UNREAL_FIRST_RU.md](../UNREAL_FIRST_RU.md)): сначала настраиваются штатные возможности Unreal Engine 4.27.2, C++ отвечает только за уникальную игровую логику. Ниже указаны точные пути к ассетам, вкладки и поля.

| Система | Ассет / путь | Вкладка и поле | Поведение и проверка |
| --- | --- | --- | --- |
| Защита ручных правок UMG | `/Game/Aelite/UI/Menus/Settings/*`, `WBP_MainMenu`, `WBP_DarkMateriaMenu`, `WBP_DeathScreen` | AeliteSettingsAssetBuilder / AeliteDarkMateriaAssetBuilder / RebuildDeathScreen | По умолчанию непустые деревья и встроенный EmbeddedSettingsHost пропускаются без перезаписи. Перезапись возможна только флагом `bForceRebuild`=true / `bForceReplace`=true. |
| Снаряды врагов (канал коллизий) | `Config/DefaultEngine.ini` → Collision; `BP_EnemyBolt` | Канал EnemyBolt (`ECC_GameTraceChannel1`); `bIgnoreOtherEnemies` | При `bIgnoreOtherEnemies`=true болты проходят сквозь всех врагов, включая новых, без обхода списков. При false работает дружественный огонь по `ECC_WorldDynamic`. |
| Маркеры Montage и добивания | `/Game/Aelite/Development/Tests/R19/AM_R19_FireNotify`; `BP_AeliteCharacter` → FinisherComponent | PlayMontageNotify (Notify Name = Fire); Details → Aelite \| Finisher \| Animations → Impact Notify Name (Hit) | Для монтажа добивания проверь Montage Notify с именем Hit. Если маркер не распознан, возможен переход на таймер. Пропущенный маркер уже активного режима Notify не должен давать урон в конце. |
| Простые звуки клипов | Vesper D12 → клипы стрельбы. DB-666 → `DA_FP_Bastion` → FX → Sounds. | Vesper → Play Sound. DB-666 → ключи FP-уведомлений ([§12.4](guide-12.md#124-оружие-дробь-и-подтверждение-урона)). | У Vesper открой клип выстрела → `VD12_Audio` → Play Sound. У DB-666 используй `DA_FP_Bastion` → FX → Sounds. Шаги редактируй в Sound Cue. Подробнее в [§12](guide-12.md). |
| Вспышка выстрела Niagara | `BP_Burst_VesperD12_Primary` / `BP_Burst_VesperD12_Salvo` | Class Defaults → Aelite \| Burst \| Visual → Burst Niagara System | Плагин Niagara включён. Назначенная система запускается один раз за залп (AutoRelease) вместо процедурных `Flash/Disc/Sparks`. Дублирующий MuzzleFlashLight на оружии подавляется автоматически. |
| Тряска камеры (Camera Shake) | `BP_AeliteCharacter` / `_LoadoutTest` / `_Test` | Class Defaults → Aelite \| CameraShake → Fire Camera Shake Class | Назначь ассет CameraShakeBase (WaveOscillatorCameraShakePattern). При назначении заменяет встроенную синусоиду с сохранением масштаба доступности, FOV и игровой отдачи. |
| Решения ИИ в Behavior Tree | `BT_TestKitCombat` для Training. `BT_AeliteCombat` для прежних врагов. | Details узла → Aelite \| AI → Mode (Auto / TryAttack / Approach) | Auto сохраняет старый CombatStep. TryAttack возвращает Failed, если атака недоступна, позволяя строить явные `Selector/Sequence/MoveTo` в Behavior Tree. |
| Бочка и подписи улучшений | `BP_ExplosiveBarrel`; ProgressionComponent → Upgrades | BarrelMesh → MassInKg; Upgrades → Next Level Label / Value Per Level | Масса бочки больше не перезаписывается в BeginPlay. Если Next Level Label пустое, меню автоматически подставляет значение из Value Per Level; макс. уровень унифицирован как MAX. |
| Настройки и DualSense | Settings → Graphics / Gamepad; `Plugins/AeliteDualSenseInput` | Scalability (`r.ViewDistanceScale`); `GamepadDeadzoneLeft/Right` | `r.ViewDistanceScale` берётся напрямую из UE Scalability; двойное сохранение после ApplySettings устранено; DualSense отдаёт сырые оси без двойной мёртвой зоны. |

## Стабилизация F1–F7 (актуальные пути и настройки)

1. Niagara Vesper D12: `/Game/Aelite/Weapons/VesperD12/FX/NS_VesperD12_Primary` и `NS_VesperD12_Salvo` (3 эмиттера: PulseRing на базе `M_VD12_Pulse` через `MI_NS_VesperD12_Primary_Ring` / `MI_NS_VesperD12_Salvo_Ring`, MuzzleFlash с `SM_Flash` / `SM_AltFlash`, Sparks). Меняй Energy в `MI_*` и размер/скорость/срок жизни в Niagara Editor без C++.
2. Camera Shake: `CS_VesperD12_Primary` и `CS_VesperD12_Salvo` (`/Game/Aelite/Weapons/VesperD12/FX/`) имеют FOV.Amplitude = 0 (единый FOV-импульс принадлежит SampleKick, высокочастотная тряска — только CameraShakeBase). DB-666 использует `CS_DB666_Fire` и `CS_DB666_DoubleFire` (`/Game/Aelite/Weapons/Shotgun/FX/`).
3. Шаги (Sound Cue): `/Game/Aelite/Audio/Player/Footsteps/SC_ArmorFootsteps_Clean` (Modulator -> Random с `bRandomizeWithoutReplacement` -> `S_ArmorStep_01_Clean…S_ArmorStep_05_Clean`, Sound Class `SC_Effects`). Назначен в `BP_AeliteCharacter` -> FootstepComponent -> Footstep Cue. В UE4.27 SoundNodeRandom не повторяет последний звук даже на границе цикла.
4. В `Development/Enemies/TestKit/AI` открой `BT_TestKitCombat` и `BB_TestKitCombat`. Approach ждёт завершения движения. При остановке задача сверяет расстояние до цели. При блокировке проверь видимость цели, доступность атаки, NavMesh и Max Approach Time.
5. DualSense. Поиск выполняется при запуске и по событиям Windows. В `Aelite.InputDiag` сравни ScanCount и LastScanDurationMs. Счётчик Decoded относится к чтению отчётов подключённого контроллера. Эти показатели не измеряют время всего кадра.

## Быстрая шпаргалка: «Хочу поменять X — куда нажать»

Сводная карта для дизайнеров, аниматоров, звуковиков и VFX-художников. Все пути проверены по фактическим ассетам проекта. Текстовая версия с поиском Ctrl+F: [docs/DESIGNER_CHEATSHEET_RU.md](../DESIGNER_CHEATSHEET_RU.md).

### Враги TestKit и Training

Базовые: `/Game/Aelite/Development/Enemies/TestKit/BP_TestEnemy_Melee`, `_Ranged`, `_Heavy`. Training: `/Game/Aelite/Development/Enemies/TestKit/Training/BP_Training_Melee`, `_Ranged`, `_Heavy`, `_Fan`, `_Lance`, `_Regent`.

| Задача | Ассет / путь | Вкладка и поля |
| --- | --- | --- |
| HP и броня моба | Blueprint врага | Components → Health → Max Health, Starting Health, Max Armor, Starting Armor |
| Скорость ходьбы моба | Blueprint врага | Components → Character Movement → Max Walk Speed |
| Размер хитбокса | Blueprint врага | Components → CapsuleComponent → Capsule Half Height / Radius |
| Урон, дальность, кулдаун, токены | Blueprint врага | MeleeAttack, PrimaryMeleeAttack, RangedTurret или StompAttack → Damage, Range, Cooldown, Priority, Token Pool |
| Дружественный огонь болтов | Blueprint болта врага | Class Defaults → `bIgnoreOtherEnemies` (EnemyBolt), `bDamageNonPlayers` |
| Оглушение (Stagger / Glory Kill) | Blueprint врага | Components → Stagger → Low Health Stagger Threshold, Max Stagger Meter, Stagger Duration |
| Слабые зоны | Blueprint врага | Components → WeakPointComponent → зоны и множители урона |
| Дерево действий (Behavior Tree) | `/Game/Aelite/Development/Enemies/TestKit/AI/BT_TestKitCombat` | Selector: Staggered → Attack Target → Approach Target → Idle Wait |
| Ключи Blackboard | `/Game/Aelite/Development/Enemies/TestKit/AI/BB_TestKitCombat` | TargetActor, `bIsStaggered`, `bIsAttacking`, `bCanAttack`, `bHasLineOfSight`, DistanceToTarget |
| Зрение ИИ и таймаут Approach | `/Game/Aelite/Development/Enemies/TestKit/AI/BP_TestKitEnemyController` | Class Defaults → Aelite \| AI (Sight Radius, Lose Sight Radius, Behavior Tree Asset); узел Approach → Max Approach Time |

### Игрок (BP_AeliteCharacter)

| Задача | Вкладка / компонент | Поля |
| --- | --- | --- |
| HP / броня (100 / 50) | Components → Health Component | Max Health, Starting Health, Max Armor, Starting Armor |
| Скорость / прыжок | Components → Character Movement | Max Walk Speed, Jump Z Velocity, Class Defaults → Jump Max Count |
| Рывок / крюк / Mantle | `BP_AeliteCharacter` → Class Defaults. Для рук открой `ABP_Mantle`. | Dash, MeatHook и Parkour на персонаже. Для каждой руки в `ABP_Mantle` проверь Contact Start и Contact End. |
| Добивания и кулаки | FinisherComponent / MeleeComponent | Finisher Range, Finisher Damage, Heal On Finisher, Impact Notify Name (Hit), Timing |
| Общие патроны и слоты | Ammo Pool Component / Class Defaults → Weapon Slots | Pools → Current Ammo и Max Ammo. В пикапах Vesper — индекс 0, DB-666 — индекс 4. |
| Звуки движения | Components → FootstepComponent | Footstep Cue → `SC_ArmorFootsteps_Clean`. В Movement Audio выбери Dash Sound и Double Jump Sound ([§12.2](guide-12.md#122-движение-персонажа)). |

### Оружие, Niagara и Camera Shake

| Задача | Путь к ассету | Где менять |
| --- | --- | --- |
| Vesper ЛКМ / ПКМ | `/Game/Aelite/Weapons/VesperD12/FireModes/BP_FM_VesperD12_Primary` / `_Salvo` | Primary расходует 1 Shell, урон 54. Salvo расходует 9 Shells, по 16 урона за снаряд. |
| DB-666 | `Weapons/Shotgun/BP_Weapon_Shotgun` и `FM_Shotgun_Primary` | Magazine Capacity = 2 на оружии. В режиме расход 2, по 10 дробин на патрон. |
| Вспышка и кольцо Vesper | `/Game/Aelite/Weapons/VesperD12/FX/NS_VesperD12_Primary` / `_Salvo` | Эмиттеры PulseRing, MuzzleFlash, Sparks в Niagara Editor |
| Цвет кольца Vesper | `/Game/Aelite/Weapons/VesperD12/FX/MI_NS_VesperD12_Primary_Ring` / `_Salvo_Ring` | Vector Parameter → Energy |
| Свет / импульс залпа | `/Game/Aelite/Weapons/VesperD12/FX/BP_Burst_VesperD12_Primary` / `_Salvo` | Burst Niagara System, Flash Lumens, Camera Kick, Fov Kick |
| Camera Shake Vesper | `/Game/Aelite/Weapons/VesperD12/FX/CS_VesperD12_Primary` / `_Salvo` | Root Shake Pattern (FOV Amplitude держать 0.0) |
| Camera Shake DB-666 | `/Game/Aelite/Weapons/Shotgun/FX/CS_DB666_Fire` / `CS_DB666_DoubleFire` | Root Shake Pattern (Duration, `Location/Rotation/FOV`) |

### Анимации, звук, пикапы, прогрессия и UI

| Задача | Путь / инструмент | Как настроить |
| --- | --- | --- |
| Маркер удара / выстрела | Persona → Anim Montage | Add Notify → Montage Notify (Notify Name = Hit / Fire / InsertRound) |
| Окно попадания | Persona → Anim Montage | Add Notify State → Montage Notify Window (Notify Name + границы полосы) |
| Звук на кадр | Persona → клип/монтаж | Add Notify → Play Sound (не игровой маркер) |
| Шаги без повторов | `/Game/Aelite/Audio/Player/Footsteps/SC_ArmorFootsteps_Clean` | Modulator → Random (Randomize Without Replacement) → `S_ArmorStep_01_Clean…S_ArmorStep_05_Clean` |
| Музыка уровня | `TR_LevelMusic` (`BP_LevelMusic_Training`) | Track и Volume для Exploration / Combat / Intense |
| Пикапы уровня vs лут | `Pickups/Supplies/BP_Supply_*` и `Pickups/Drops/BP_Loot_*` | Не объединять статические пикапы и выпадающий лут |
| Тотем улучшений | `/Game/Aelite/Progression/BP_UpgradeTotem` | Options (Upgrade Id); все 7 типов имеют авто-подписи |
| Вкладка Character | `/Game/Aelite/UI/Menus/WBP_DarkMateriaMenu` | Строки в **SubNavGroup**, карточки в **Class Defaults → Dossier → Shots**. [Настройка портрета и выносок](guide-09.md#94-как-настроить-вкладку-character-и-оформление-меню). |
| UMG и настройки | `/Game/Aelite/UI/HUD/WBP_*` и `UI/Menus/Settings/DA_SettingsConfig` | Designer → Button → Style → Sound. Звуки панелей меняй в `BP_AeliteHUD` ([§12.7](guide-12.md#127-интерфейс-и-громкость)). |

### Быстрые консольные проверки (Development)

| Команда | Что проверяет |
| --- | --- |
| `Aelite.DualSenseSelfTest` / `Aelite.InputDiag` | Декодирование отчётов и диагностика подключения. Реальный контроллер проверь отдельно. |
| `Aelite.FinisherTests` / `Aelite.CameraRigTest` | Сценарии добивания и сброс эффектов камеры. Амплитуду FOV проверь в обоих CS Vesper. |
| `Aelite.FootstepCueTest` / `Aelite.BtApproachTest` | Структура Cue и варианты Approach. Отдельно проверь прерывание движения и блокировку пути. |
| `Aelite.ProgressionLabelsTest` | Все 7 типов EAeliteUpgradeStat (2/2) |
| `Aelite.Perf.SpikeMs 17` / `Aelite.PerfTrack start 60` | Замер реального времени кадра (`P50/P95/P99/Max`, пики, GC) |
