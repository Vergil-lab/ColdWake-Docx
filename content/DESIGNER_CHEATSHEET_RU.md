# Шпаргалка дизайнера Aelite — «Хочу поменять X → куда нажать»

Все пути, имена вкладок и полей сверены с фактическими ассетами проекта (`UE Vite 4.27.2`).  
Подробные руководства: [Руководство дизайнера](manual/guide-01.md), [Enemies.md](Enemies.md), [Weapons.md](Weapons.md), [Animation.md](Animation.md), [Audio.md](Audio.md), [Settings.md](Settings.md), [UI.md](UI.md).

---

## 1. Враги (TestKit и Training)

Актуальные Blueprint противников:
- Базовые TestKit:
  - `/Game/Aelite/Development/Enemies/TestKit/BP_TestEnemy_Melee`
  - `/Game/Aelite/Development/Enemies/TestKit/BP_TestEnemy_Ranged`
  - `/Game/Aelite/Development/Enemies/TestKit/BP_TestEnemy_Heavy`
- Варианты для `L_Slice01_Training`:
  - `/Game/Aelite/Development/Enemies/TestKit/Training/BP_Training_Melee`
  - `/Game/Aelite/Development/Enemies/TestKit/Training/BP_Training_Ranged`
  - `/Game/Aelite/Development/Enemies/TestKit/Training/BP_Training_Heavy`
  - `/Game/Aelite/Development/Enemies/TestKit/Training/BP_Training_Fan` (3 болта со `Spread Degrees = 12`)
  - `/Game/Aelite/Development/Enemies/TestKit/Training/BP_Training_Lance` (1 быстрый болт, `1920` см/с)
  - `/Game/Aelite/Development/Enemies/TestKit/Training/BP_Training_Regent` (босс: 1650 HP, 150 брони, 2-я фаза на 50% HP)

| Задача | Куда открыть | Вкладка / компонент | Поле |
|---|---|---|---|
| Изменить HP / стартовое HP | Blueprint врага | `Components → Health` | `Max Health`, `Starting Health` (`-1` = полное) |
| Изменить броню врага | Blueprint врага | `Components → Health` | `Max Armor`, `Starting Armor` (`0` = без брони) |
| Ускорить / замедлить ходьбу | Blueprint врага | `Components → Character Movement` | `Max Walk Speed` |
| Изменить размер хитбокса | Blueprint врага | `Components → CapsuleComponent` | `Capsule Half Height`, `Capsule Radius` |
| Изменить урон / дальность / кулдаун атаки | Blueprint врага | `Components → PrimaryMeleeAttack` / `RangedTurret` / `StompAttack` | `Damage`, `Attack Range`, `Cooldown`, `Priority`, `Token Pool` |
| Дружественный огонь болтов | Blueprint болта врага | `Class Defaults → Aelite \| Projectile` | `bIgnoreOtherEnemies` (`true` = канал `EnemyBolt`, сквозь врагов), `bDamageNonPlayers` |
| Настроить оглушение (Stagger / Glory Kill) | Blueprint врага | `Components → Stagger` (`UAeliteStaggerComponent`) | `Low Health Stagger Threshold`, `Max Stagger Meter`, `Stagger Duration`, `Health Restore On Recover Fraction` |
| Слабые зоны (Weak Points) | Blueprint врага | `Components → WeakPointComponent` | Зоны, множители урона, `Component Name` |
| Время жизни трупа / смерть / ragdoll | Blueprint врага | `Class Defaults → Aelite \| Enemy` | Время жизни тела, `Death Montage`, настройки ragdoll |
| Найти / поправить дерево действий (Behavior Tree) | `/Game/Aelite/Development/Enemies/TestKit/AI/BT_TestKitCombat` | Behavior Tree Editor | Приоритеты `Selector`: `Staggered` → `Attack Target` → `Approach Target` → `Idle Wait` |
| Изменить ключи Blackboard | `/Game/Aelite/Development/Enemies/TestKit/AI/BB_TestKitCombat` | Blackboard Editor | `TargetActor`, `bIsStaggered`, `bIsAttacking`, `bCanAttack`, `bHasLineOfSight`, `DistanceToTarget` |
| Настроить зрение ИИ / таймаут сближения | `/Game/Aelite/Development/Enemies/TestKit/AI/BP_TestKitEnemyController` | `Class Defaults → Aelite \| AI` | `Sight Radius`, `Lose Sight Radius`, `Peripheral Vision Angle`, `Behavior Tree Asset`, в узле `Approach` → `Max Approach Time` |

> **Примечание:** старые враги используют `/Game/Aelite/Enemies/Shared/AI/BP_AeliteEnemyController` + `BT_AeliteCombat` + `BB_AeliteCombat`. Не переводи их на новые боевые токены и не ставь на новые карты.

---

## 2. Игрок (HP, броня, движение, добивания, Mantle)

Основной персонаж: `/Game/Aelite/Player/BP_AeliteCharacter`  
Тестовый персонаж с преднастроенным снаряжением: `/Game/Aelite/Player/BP_AeliteCharacter_LoadoutTest`

| Задача | Вкладка / компонент | Поле |
|---|---|---|
| Стартовые HP / броня (100 / 50) | `Components → Health Component` | `Max Health`, `Starting Health`, `Max Armor`, `Starting Armor` |
| Скорость бега / прыжка | `Components → Character Movement` | `Max Walk Speed`, `Jump Z Velocity` |
| Двойной прыжок | `Class Defaults` | `Jump Max Count`, `Air Jump Z Velocity` |
| Рывок (Dash) | `Class Defaults → Aelite → Dash` | `MaxDashCharges`, `DashSpeed`, `DashDuration`, `DashRechargeTime`. [Пример настройки](manual/guide-03.md#32-как-подобрать-длину-рывка) |
| Крюк (MeatHook) | `Components → MeatHookComponent` | Дальность, скорость, ограничения (только DB-666) |
| Залезание на уступ (Mantle + IK кистей) | `Components → MantleComponent`, `MantleHands` | Высота уступа, `Mantle Anim Class` (`ABP_Mantle`) |
| Добивания (Glory Kill) | `Components → FinisherComponent` | `Finisher Range`, `Finisher Cone Degrees`, `Finisher Damage` (`< 0` летально), `Heal On Finisher`, `Glory Kill Animations`, `Impact Notify Name` (`Hit`) |
| Кулаки (Boxer) | `Components → MeleeComponent` | Урон, дальность, `Timing`, `Hit Montage`, `Aelite \| Melee \| Impact` |
| Общий запас патронов (Shells и др.) | `Components → Ammo Pool Component` | `Pools` (`Current Ammo`, `Max Ammo`) |
| Слоты оружия (Vesper = слот 1 / индекс 0, DB-666 = слот 5 / индекс 4) | `Class Defaults → Weapon Slots` | `Weapon Asset`, `Available at Start` |
| Звук шагов (Sound Cue) | `Components → FootstepComponent` | `Footstep Cue` (`/Game/Aelite/Audio/Player/Footsteps/SC_ArmorFootsteps_Clean`), `Volume`, `Step Distance`, `Minimum Interval` |

> **Важно:** в Blueprint Editor не добавляй `Animation` в `HideCategories` у наследников `USkeletalMeshComponent` — иначе редактор падает в `SkeletalMeshComponentDetails.cpp:100`.

---

## 3. Оружие (Vesper D12 и DB-666)

| Задача | Путь к ассету | Где менять |
|---|---|---|
| Общие параметры Vesper D12 | `/Game/Aelite/Weapons/VesperD12/BP_Weapon_VesperD12` | `Class Defaults` (`Fire Interval`, `Animation Set`, `Sway Profile`) |
| Vesper ЛКМ (1 патрон) | `/Game/Aelite/Weapons/VesperD12/FireModes/BP_FM_VesperD12_Primary` | `Class Defaults → Aelite \| Fire Mode` (`Shot Burst Class`, `Fire Camera Shake Class`, расход, урон) |
| Vesper ПКМ (залп 9 за 9) | `/Game/Aelite/Weapons/VesperD12/FireModes/BP_FM_VesperD12_Salvo` | `Class Defaults → Aelite \| Fire Mode` (`Shot Burst Class`, `Fire Camera Shake Class`, расход, разброс) |
| Снаряды Vesper | `/Game/Aelite/Weapons/VesperD12/Projectiles/BP_Projectile_VesperD12_Primary` / `_Salvo` | `Projectile Movement`, урон, скорость, срок жизни |
| Общие параметры DB-666 | `/Game/Aelite/Weapons/Shotgun/BP_Weapon_Shotgun` | `Magazine Capacity` (2), `Auto Reload`, `bSupportsMeatHook = true` |
| Режим стрельбы DB-666 | `/Game/Aelite/Weapons/Shotgun/BP_Firemode` (`FM_Shotgun_Primary`) | `Rounds Per Shot`, `Projectiles Per Shot`, `Fire Camera Shake Class`, `Multi Barrel Camera Shake Class` |
| Дробина DB-666 | `/Game/Aelite/Weapons/Shotgun/BP_ShotgunPellet` | `Projectile Movement`, урон, декаль, звук |

---

## 4. VFX (Niagara) и Camera Shake

| Задача | Путь к ассету | Что крутить (без C++) |
|---|---|---|
| Вспышка и кольцо Vesper ЛКМ | `/Game/Aelite/Weapons/VesperD12/FX/NS_VesperD12_Primary` | Эмиттеры `PulseRing`, `MuzzleFlash`, `Sparks` (размер, скорость, `Lifetime`, количество) |
| Цвет/яркость кольца Vesper ЛКМ | `/Game/Aelite/Weapons/VesperD12/FX/MI_NS_VesperD12_Primary_Ring` | `Vector Parameter → Energy` |
| Вспышка и кольцо Vesper ПКМ | `/Game/Aelite/Weapons/VesperD12/FX/NS_VesperD12_Salvo` | Эмиттеры `PulseRing`, `MuzzleFlash`, `Sparks` |
| Цвет/яркость кольца Vesper ПКМ | `/Game/Aelite/Weapons/VesperD12/FX/MI_NS_VesperD12_Salvo_Ring` | `Vector Parameter → Energy` |
| Настройка света/импульса залпа | `/Game/Aelite/Weapons/VesperD12/FX/BP_Burst_VesperD12_Primary` / `_Salvo` | `Burst Niagara System`, `Flash Lumens`, `Flash Seconds`, `Camera Kick`, `Fov Kick`, `Kick Duration` |
| Тряска камеры Vesper | `/Game/Aelite/Weapons/VesperD12/FX/CS_VesperD12_Primary` / `_Salvo` | `Root Shake Pattern` (`Duration`, `Location`/`Rotation` amp/freq). **`FOV Amplitude` держать `0.0`**, т.к. FOV идёт из `SampleKick` |
| Тряска камеры DB-666 | `/Game/Aelite/Weapons/Shotgun/FX/CS_DB666_Fire` / `CS_DB666_DoubleFire` | `Root Shake Pattern` (`Duration`, `Location`/`Rotation`/`FOV`) |

---

## 5. Анимации, Montage Notify и звук

| Задача | Инструмент / путь | Как сделать |
|---|---|---|
| Поставить игровой маркер удара / выстрела / перезарядки | Persona → `Anim Montage` | **Add Notify → Montage Notify** (`UAnimNotify_PlayMontageNotify`), задать **Notify Name** (`Hit`, `Fire`, `InsertRound`) |
| Поставить окно попадания | Persona → `Anim Montage` | **Add Notify State → Montage Notify Window** (`UAnimNotify_PlayMontageNotifyWindow`), задать **Notify Name** и длину |
| Добавить простой звук на кадр анимации | Persona → клип/монтаж | **Add Notify → Play Sound** *(это косметический звук, а НЕ игровой маркер)* |
| Настроить вариативность шагов | `/Game/Aelite/Audio/Player/Footsteps/SC_ArmorFootsteps_Clean` | `Modulator` (`Pitch` / `Volume`) → `Random` (`Randomize Without Replacement = true`) → `S_ArmorStep_01_Clean…S_ArmorStep_05_Clean` |
| Настроить громкость / микшер | `/Game/Aelite/Audio/SMix_Aelite`, `SC_Effects`, `SC_Music` | Уровни и привязка звуков к Sound Class |
| Адаптивная музыка уровня | Актор `TR_LevelMusic` на карте (`/Game/Aelite/Audio/Music/Training/BP_LevelMusic_Training`) | `Track` и `Volume` для `Exploration` / `Combat` / `Intense` |

---

## 6. Пикапы, выпадающий лут и прогрессия

> Статические пикапы уровня и физически выпадающий лут — разные классы. Не объединяй их.

| Задача | Путь к ассету | Где менять |
|---|---|---|
| Статический пикап HP / брони / патронов | `/Game/Aelite/Pickups/BP_Health_Pickup`, `BP_Armor_Pickup`, `BP_ShotGunAmmo_Pickup`, `BP_Supply_*` | `Pickup Effect Class`, `Payload`, `Destroy On Pickup`, `Respawn Delay` |
| Выпадающий с врага лут | `/Game/Aelite/Pickups/Drops/BP_Loot_Health`, `BP_Loot_Armor`, `BP_Loot_Shell` | Меш, физика, эффект; шанс выпадения — на `DropComponent` врага |
| Пикап оружия | `/Game/Aelite/Weapons/VesperD12/BP_WeaponPickup_VesperD12`, `/Game/Aelite/Weapons/Shotgun/BP_WeaponPickup_DB666` | `Weapon Class`, `Weapon Slot Index` (`0` = слот 1, `4` = слот 5) |
| Тотем выбора улучшения (3 варианта) | `/Game/Aelite/Progression/BP_UpgradeTotem` | `Options` (`Upgrade Id` берётся из улучшений персонажа) |
| Автоподписи улучшений (7 типов) | `UAeliteProgressionComponent` (на `BP_AeliteCharacter`) | Поддерживаются `MaxHealth`, `MaxArmor`, `DashCooldown`, `DashCharges`, `DashSpeed`, `RageGain`, `AmmoCapacity`; пустой `Next Level Label` формируется автоматически |

---

## 7. Интерфейс (UMG), настройки и карты

| Задача | Путь к ассету | Примечание |
|---|---|---|
| Боевой HUD | `/Game/Aelite/UI/HUD/WBP_DarkMateriaHUD` | Двигать/красить/менять шрифты прямо в UMG Designer, **сохранять имена `BindWidget`** |
| Меню по Tab | `/Game/Aelite/UI/Menus/WBP_DarkMateriaMenu` | Вкладки, цвета, анимации в Designer |
| Колесо оружия / экран смерти / главное меню | `/Game/Aelite/UI/HUD/WBP_WeaponWheel`, `WBP_DeathScreen`, `/Game/Aelite/UI/Menus/WBP_MainMenu` | Полностью редактируются в UMG Designer |
| Панели настроек и шаблоны строк | `/Game/Aelite/UI/Menus/Settings/WBP_Settings*`, `WBP_KeyBindRow`, `WBP_SettingsCategoryHeader`, `WBP_SettingsLegendRow` | Правки сохраняются (генераторы не перезаписывают заполненное `WidgetTree` без `bForceRebuild`) |
| Список настроек, клавиш, FPS, SoundClass | `/Game/Aelite/UI/Menus/Settings/DA_SettingsConfig` | Единый источник конфигурации настроек |
| Игровые карты | `/Game/Aelite/Maps/Slice/L_Slice01_Training`, `L_Slice02_Foundry` | После правок делай **Validate Assets** и **Map Check** |
| Бои и волны на карте | `AeliteEncounterDirector` + `AeliteEnemySpawner` + `NavMeshBoundsVolume` | Проверяй `Encounter Data`, `Spawn Points`, `Start Trigger` и покрытие `NavMesh` |

---

## 8. Быстрые консольные проверки в Development

| Команда | Что проверяет |
|---|---|
| `Aelite.DualSenseSelfTest` | Декодер, оси, фильтр путей HID и защиту от суммирования пакетов за кадр (**30/30**) |
| `Aelite.InputDiag` | Подключение геймпада, транспорт, `ScanCount`, `GameThreadScanMs`, `LastScanSkipped`, `decoded`, `events` |
| `Aelite.FinisherTests` | 12 сценариев добиваний (`Hit`, отмена, пропуск маркера, таймаут, без двойной награды) |
| `Aelite.CameraRigTest` | `PlayerCameraManager`, отсутствие двойного FOV и точечная остановка `ClearFeedback` |
| `Aelite.FootstepCueTest` | Проверяет исходный `SC_ArmorFootsteps` и наличие любого Cue в `BP_AeliteCharacter`. Активный `SC_ArmorFootsteps_Clean` сверяй отдельно |
| `Aelite.BtApproachTest` | Валидность `BT_TestKitCombat` / `BB_TestKitCombat` и честный `Failed` при отсутствии цели |
| `Aelite.ProgressionLabelsTest` | Все 7 типов `EAeliteUpgradeStat` |
| `Aelite.Perf.SpikeMs 17` → `Aelite.PerfTrack start 60` | Реальное профилирование кадров (`P50/P95/P99/Max`, пики, GC) |
