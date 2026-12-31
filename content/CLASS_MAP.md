# CLASS_MAP — быстрая карта классов Aelite

Это **краткая дока**: найди класс → пойми его роль → узнай, где его подключать.
[Быстрый старт](START_HERE.md) · [Руководство дизайнера R52](manual/guide-01.md) · [Ручная проверка R51](ACCEPTANCE.md). Пути в таблицах относятся к игровому модулю, если не указан редакторский модуль.

**Статусы:** ✅ оставить · 🔧 переделать/разрезать · 🗑 удалить · 🆕 нужно создать · 🧪 тест/dev

> **Актуализация B–D.** Фактические папки игрового модуля находятся в `Source/Aelite/`, редакторские инструменты — в `Source/AeliteEditor/`. Пути игровых файлов указаны относительно `Source/Aelite/`. Архив не использовался.
> Статус 🆕 — план, этих классов в проекте ещё нет.

---

## 1. Быстрые рецепты: «Хочу … → иду сюда»

[Ведомость отражённых настроек, владельцев и приоритетов R16](DETAILS_AUDIT.md).

Пошаговые сценарии и перечень совместимых полей находятся в [AUTHORING.md](AUTHORING.md) и [MAINTENANCE.md](MAINTENANCE.md).

| Хочу | Куда идти |
|---|---|
| Поменять скорость/заряды/перезарядку дэша | `BP_AeliteCharacter` → Class Defaults или Details → `Aelite\|Dash` |
| Настроить MeatHook (дальность, скорость, кулдаун) | `BP_AeliteCharacter` → `Aelite\|MeatHook` |
| Перенести якоря в Training | В World Outliner открой `Training/Mobility` и перемещай `BP_HookAnchor` на маршруте после места выдачи DB-666 |
| Изменить частоту и звук шагов | `BP_AeliteCharacter` → `FootstepComponent` → `Footstep Cue`, `First Contact Phase`, `Step Distance`. Для отдельного оружия задай `Step Contact Phase` в профиле `DA_FP_*` |
| Изменить музыку уровня | В `BP_LevelMusic_Training` назначь `Exploration`, `Combat` и `Intense`. Громкость, зацикливание и переходы описаны в [Audio.md](Audio.md) |
| Настроить паркур (Mantle) | `BP_AeliteCharacter` → `Aelite\|Parkour` для движения. `MantleHands` → `Mantle Animation` для клипа рук. См. §3.8 в руководстве |
| Сделать хилку / броню / патроны | BP от `AAelitePickupBase` в `/Game/Aelite/Pickups/` → см. `Pickups.md` |
| Сделать новый тип эффекта пикапа | Наследник `UAelitePickupEffect` (переопредели `CanApply` / `ApplyEffect`) |
| Добавить оружие (сейчас) | BP от `AAeliteWeaponBase` → слот в `FAeliteWeaponSlotStub` (`BP_AeliteCharacter` → `Aelite\|Weapon`) → пикап `BP_WeaponPickup_Base` (`WeaponClass`, `WeaponSlotIndex`) |
| Назначить режим стрельбы | В `AAeliteWeaponBase` обязателен `PrimaryFireMode`, опционален `AlternateFireMode`. Примеры — `FM_Shotgun_Primary` и `BP_FM_VesperD12_Primary` |
| Поменять отдачу, тряску камеры | `BP_AeliteCharacter` → `Aelite\|Recoil` / `Aelite\|CameraShake`; свет вспышки — `BP_Weapon_*` → `Aelite\|Effects\|MuzzleLight` |
| Вес/покачивание оружия, ходьба | `DA_Sway_*` (`Sway\|Bob`, `Sway\|Reload`), `DA_FP_*` (`WalkCycleDistance`) |
| Настроить 3D-карту / превью пушки в Tab | Дочерний BP от HUD → `Aelite\|UI\|Map` / `Aelite\|UI\|Weapons` |
| Задать волны новой арены | `UAeliteEncounterData`, `AAeliteEncounterDirector` и `AAeliteEnemySpawner`. Для примера возьми [Foundry](Encounters.md) |
| Настроить стычку без ворот | На Training открой `ACD_Skirmish_01…04` в Combat Designer. `BP_SkirmishTotem` → `Encounter` связан с игровым директором. Награду задаёт `Reward Cores` тотема |
| Зона урона на уровне | Поставь `AAeliteDamageZone` (таймер работает, только когда игрок внутри) |
| Дать актору здоровье | Добавь `UAeliteHealthComponent` (броня съедает урон первой) |
| Отреагировать на событие в UI/BP | Подпишись на делегат: `OnArmorChanged`, `OnMeatHookStateChanged`, `OnMantleStarted`, `OnPickupCollected` … |
| Собрать тестовую арену | Используй [рецепт столкновения](Encounters.md#создание-арены-в-unreal-editor) в отдельной dev-карте. `Tools/Build_VerticalArena.py` создаёт и сохраняет карту, поэтому для обычной настройки используй существующий уровень или его копию |

---

## 2. Владельцы систем и проверки

Пути реализации и заголовки указаны относительно `Source/Aelite/`. Файлы команд находятся в `Tests/`. Команды показывают соответствие между системой и сценарием из [BUILD_AND_TEST.md](BUILD_AND_TEST.md). Статус последнего игрового прогона смотри там же.

| Система | Владелец и исходники | Проверка |
|---|---|---|
| Игровые правила, цели и режимы ввода | `Core/AeliteGameModeBase.h/.cpp` — респавн и цели. `Core/AelitePlayerController.h/.cpp` — ввод Tab/Q и экрана смерти | `AeliteInventorySmoke.cpp` — InventoryHudSmoke, MenuAuthoringSmoke. `AeliteStage3Smoke.cpp` — Stage3Smoke |
| Игрок и инвентарь | `Player/AeliteCharacter.h/.cpp` — публичный Blueprint API. `Player/Components/` — Dash, CameraFeedback, MeatHook, Mantle, Footstep и WeaponInventory, по паре файлов на компонент | `AeliteInventorySmoke.cpp` — InventoryHudSmoke. `AeliteStage3Smoke.cpp` — Stage3Smoke |
| Оружие и снаряды | `Weapons/AeliteWeaponBase.h/.cpp`, `Weapons/FireModes/AeliteWeaponFireModeBase.h/.cpp`, `Weapons/Projectiles/AeliteProjectile.h/.cpp` | `AeliteRegressionSmoke.cpp` проверяет расход двух и одного патрона у DB-666. Для исторических сценариев см. [условия запуска](BUILD_AND_TEST.md#исторические-smoke) |
| Здоровье и урон | `Combat/AeliteHealthComponent.h/.cpp`, `Combat/AeliteDamageZone.h/.cpp` | `AeliteStage3Smoke.cpp` — Stage3Smoke. `AeliteInventorySmoke.cpp` — InventoryHudSmoke |
| Пикапы | `Pickups/AelitePickupBase.h/.cpp`, `Pickups/AeliteWeaponPickup.h/.cpp`, `Pickups/Effects/` — API и реализации эффектов | `AeliteInventorySmoke.cpp` — InventoryHudSmoke, MenuAuthoringSmoke |
| Враги, атаки и ИИ | `Enemies/AeliteEnemy.h/.cpp`, `Enemies/Attacks/`, `Enemies/AI/AeliteEnemyController.h/.cpp`, `Enemies/AI/BTTask_AeliteCombat.h/.cpp` | `AeliteSliceSmoke.cpp` — RangedSmoke, SliceProgressSmoke. `AeliteInventorySmoke.cpp` — InventoryHudSmoke |
| Арены | `Encounters/AeliteEncounterDirector.h/.cpp`, `Encounters/AeliteEncounterData.h/.cpp`, `Enemies/AeliteEnemySpawner.h/.cpp` | `AeliteEncounterSmoke.cpp` — EncounterSmoke. `AeliteSliceSmoke.cpp` — SliceProgressSmoke |
| HUD, меню и карта | `UI/HUD/AeliteWeaponTestHUD.h/.cpp` — создание виджетов и данные. `UI/HUD/` и `UI/Menus/` — логика виджетов | `AeliteInventorySmoke.cpp` — три сценария HUD и инвентаря. `AeliteMapSmoke.cpp` — ввод Slate, поворот, пределы масштаба, сброс и кадры карты |
| FP-анимации и sway | `Animation/FPAnimationSet.h/.cpp`, `Animation/FPAnimInstance.h/.cpp`, `Animation/WeaponSwayComponent.h/.cpp` | `FPAnimationSmoke.cpp` — FPCheck. `WeaponSwaySmoke.cpp` — WeaponSwaySmoke. Оба остаются открытыми |

## 3. Карта по папкам

### Core/ — глобальные правила и ввод · [Настройка ввода игрока](Player.md#управление-вводом-панелей)

| Класс | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|
| `AAeliteGameModeBase` | AGameModeBase | `PrepareRespawn` сохраняет состояние до очистки оружия, `RespawnPlayer` восстанавливает его, цель уровня (`SetObjective`/`OnObjectiveChanged`), лимиты декалей (`MaxImpactDecals`, `ImpactDecalLifetime`). Конструктор задаёт нативные резервные классы; `BP_AeliteGameMode` задаёт игровые | World Settings → GameMode Override | ✅ |
| `AAelitePlayerController` | APlayerController | `Core/AelitePlayerController.h/.cpp`. Пауза Tab, замедление Q, состояние вкладки и колеса, режим ввода экрана смерти и открытие титульного меню после смерти. Обзор правым стиком и выбор сектора без курсора на RB/R1 | `AAeliteGameModeBase.PlayerControllerClass`. Команды и делегаты Blueprint сохранены на Character | ✅ R2 |
| `UAeliteGameInstance` | UGameInstance | Данные между уровнями, настройки | Project Settings → Maps & Modes | 🆕 |
| `UAeliteSaveGame` | USaveGame | Сохранения и чекпоинты | Через GameInstance | 🆕 |
| `UAeliteObjectiveSubsystem` | UWorldSubsystem | Цели уровня | Автоматически | 🆕 |

### Player/ — [Игрок](Player.md)

| Класс | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|
| `AAeliteCharacter` | ACharacter | `Player/AeliteCharacter.h/.cpp`. Передаёт дополнительное действие инвентарю. При нажатии ЛКМ сначала проверяет тотем улучшения и тотем стычки, затем выполняет обычную атаку. Создаёт компоненты игрока, включая FootstepComponent и MantleHands | `BP_AeliteCharacter` | ✅ |
| `UAeliteFootstepComponent` | UActorComponent | `Player/Components/AeliteFootstepComponent.h/.cpp`. Озвучивает успешный дэш и второй прыжок по OnSwayDashed и OnSwayJumped. По событию движения сверяет фазу шага с анимацией рук. Без активного клипа ходьбы отсчитывает пройденное расстояние. В воздухе, при рывке, подтягивании и захвате уступа шаги отключены | `BP_AeliteCharacter` → `FootstepComponent` | ✅ |
| `FAeliteWeaponSlotStub` | USTRUCT | `Player/AeliteWeaponSlotStub.h/.cpp`. Мягкие ссылки на класс оружия и меш превью, подпись и стартовая доступность | `BP_AeliteCharacter.WeaponSlots` | ✅ A6 |
| `UAeliteDashComponent` | UActorComponent | `Player/Components/AeliteDashComponent.h/.cpp`. Запуск, завершение и отмена дэша. Восстановление зарядов идёт отдельно. Завершение учитывает текущий лимит MaxWalkSpeed | Нативный компонент Character. Настройки и события Blueprint остаются на Character | ✅ R3.1 |
| `UAeliteMeatHookComponent` | UActorComponent | `Player/Components/AeliteMeatHookComponent.h/.cpp`. Поиск цели, тяга, угол прицела MaxAimOffsetDegrees, обрыв при преграде, цепь и кулдаун | Нативный компонент Character. Настройки, меш цепи и Blueprint API остаются на Character | ✅ R3.3 |
| `UAeliteMantleComponent` | UActorComponent | `Player/Components/AeliteMantleComponent.h/.cpp`. Находит уступ, выполняет подъём со sweep (`SafeMoveUpdatedComponent` + проекция скольжения по стартовой стене), проверяет опору и зазор перед завершением, передаёт кромку, нормаль стены и прогресс компоненту рук | Настройки паркура у Character | ✅ |
| `UAeliteMantleHandsComponent` | USkeletalMeshComponent | `Animation/AeliteMantleHandsComponent.h/.cpp`. Находит опору для каждой руки и показывает руки Arden на время подъёма | `MantleHands → Mantle Anim Class` | ✅ |
| `UAeliteMeleeComponent` | UActorComponent | `Player/Components/AeliteMeleeComponent.h/.cpp`. Кулдаун, попадание и урон кулаков. Без Tick | Нативный компонент Character. Урон и маркеры задаёт MeleeComponent, переходы рук доступны в ABP_Boxer | ✅ R10.1 |
| `UAeliteWeaponInventoryComponent` | UActorComponent | `Player/Components/AeliteWeaponInventoryComponent.h/.cpp`. Доступность и создание оружия в десяти слотах, экипировка, выбор между вторым режимом и крюком, пополнение пула при повторном подборе, восстановление зарядов по слотам, очистка и время жизни существующих запросов FP-профиля. При завершении загрузки проверяет актуальность оружия и обновляет вид даже при сбое загрузки | Нативный компонент Character. Настройки, `OwnedWeapons`, функции и делегаты остались на Character | ✅ R3.4 |
| `UAeliteCameraFeedbackComponent` | UActorComponent | `Player/Components/AeliteCameraFeedbackComponent.h/.cpp`. Импульс выстрела для камеры и рук, автокомпенсация и визуальный shake через `CameraShakeBase` (если задан `FireCameraShakeClass` на Character) либо резервную синусоиду. Принимает вертикальный ввод мыши и правого стика | Нативный компонент Character. Настройки, `FireCameraShakeClass`, публичные вызовы и `CalcCamera` остаются на Character | ✅ R3.2 |

### Combat/ — [Урон и здоровье](Health.md)

| Класс | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|
| `UAeliteHealthComponent` | UActorComponent | Стартовые значения, пределы и текущее состояние HP и брони, порядок событий и защита от повторной смерти. См. [Health.md](Health.md) | Любой актор, получающий урон | ✅ |
| `AAeliteDamageZone` | AActor | Зона периодического урона | `BP_DamageZone` → ZoneMesh / Materials | ✅ |
| `AAeliteDamageTarget` | AActor | Тестовая мишень с HealthComponent | `BP_DamageTarget` → TargetMesh / Materials | 🧪 |
| `UAeliteDamageType` | UDamageType | Тип урона: огонь, взрыв, ближний; для стаггера и сопротивлений. Передаётся стандартным `ApplyDamage`; `UAeliteHealthComponent` уже получает `DamageType` в `HandleAnyDamage`, но пока его не использует | Параметр `DamageTypeClass` при нанесении урона | 🆕 |
| `UAeliteExplosionLibrary` | `Combat/AeliteExplosionLibrary.h/.cpp` | Радиальный взрыв (`ApplyRadialExplosion`): falloff-урон, `SelfDamageScale`, `LaunchCharacter` отбрасывание, falter/stagger, VFX/SFX | Вызывается из BP ракет, гранат, бочек | ✅ |
| ~~`IAeliteDamageable`~~ | — | **Не нужен:** единой точкой уже служит стандартный `OnTakeAnyDamage` + `UAeliteHealthComponent` | — | ✖ отменено |

### Weapons/ — [Оружие](Weapons.md)

| Класс | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|
| `AAeliteWeaponBase` | AActor | `Weapons/AeliteWeaponBase.h/.cpp`. Подтверждение выстрела, прямой расход Vesper и пополнение магазина DB-666 из Shells, `GetAmmoReadout` для HUD, `GetPrimaryShotCount` и `GetPrimarySpreadHalfAngle` для досье. Определяет назначение LT/L2 по полям второго режима | BP оружия, `PrimaryFireMode` и `AlternateFireMode` | ✅ R13 |
| `UAeliteWeaponFireMode` | UObject | `Weapons/FireModes/AeliteWeaponFireModeBase.h/.cpp`. Контракт выстрела, базовый полуугол разброса, настройки режима и выбор источника отдачи | База назначаемых классов режима | ✅ R13 |
| `UAeliteProjectileFireMode` | UObject | `Weapons/FireModes/AeliteProjectileFireMode.h/.cpp`. Создание снарядов, разброс, скорость, время жизни и один эффект на залп | Primary или Alternate Fire Mode | ✅ R13 |
| `UAeliteHitscanFireMode` | UObject | `Weapons/FireModes/AeliteHitscanFireMode.h/.cpp`. Луч, точечный урон и эффект попадания | Primary или Alternate Fire Mode | ✅ R13 |
| `UAeliteAmmoPoolComponent` | UActorComponent | `Player/Components/AeliteAmmoPoolComponent.h/.cpp`. Единый запас игрока, включая Custom. Бонус вместимости через ApplyCapacityBonuses | Компонент игрока | ✅ |
| `AAeliteShotBurst` | AActor | `Weapons/AeliteShotBurst.h/.cpp`. Вспышки (опционально `BurstNiagaraSystem` через Niagara вместо процедурных мешей/ISM), свет (с подавлением дублирующего `MuzzleFlashLight` на оружии) и импульс камеры без изменения ControlRotation. Tick работает только во время вспышки | `ShotBurstClass` в режиме Projectile | ✅ |
| `AAeliteProjectile` | AActor | Движение с взаимным игнорированием стрелка и снаряда, попадание, звук и декаль | `BP_ShotgunPellet` в Projectile Class режима | ✅ |
| `UAeliteWeaponDefinition` | UDataAsset | Параметры оружия. **Необязательно:** сейчас их роль выполняют Class Defaults BP оружия. Делать, только если понадобится менять параметры без открытия BP | Ссылка в BP оружия | 🆕 (позже) |
| `EAeliteAmmoType` | enum class | `Weapons/AeliteAmmoType.h`. На выбор `Shells` (по умолчанию), `Bullets`, `Rockets`, `Cells`, `Custom` с непустым именем. Скрытый ноль недопустим | Оружие, пикапы, волны, улучшения | ✅ |
| `UAeliteFinisherComponent` | `Player/Components/AeliteFinisherComponent.h/.cpp` | Добивание (DOOM Glory Kill при `< 0` урона или RE4-пинок при `> 0`), заморозка токенов и i-frames | Нативный компонент Character | ✅ |
| `EAeliteCameraPerspective` | `Player/AeliteCameraPerspective.h` | Режим камеры `FirstPerson` (DOOM) / `ThirdPerson` (OTS / RE) с `SpringArm` и ADS | `BP_AeliteCharacter` → `Aelite\|Camera\|Perspective` | ✅ |
| `AAeliteExplosiveProjectile` | AAeliteProjectile | Ракета/BFG с взрывом | Оружие | 🆕 |

### Pickups/ — подбираемые предметы · Док: `Pickups.md` ✔

Файлы находятся в `Pickups/` и `Pickups/Effects/`.

| Класс / тип | Файл (относительно `Source/Aelite/`) | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|---|
| `AAeliteDroppedPickup` | `Pickups/AeliteDroppedPickup.h/.cpp` | AAelitePickupBase | Полёт и отскок от мира до остановки, отдельная сфера подбора | `Pickups/Drops/BP_Loot_*` | ✅ |
| `AAelitePickupBase` | `Pickups/AelitePickupBase.h/.cpp` | AActor | Меш, радиус, доступность, респавн, события, 0 Tick | BP-наследники в `/Game/Aelite/Pickups/` | ✅ |
| `AelitePickupVisuals` | `Pickups/AelitePickupVisuals.h/.cpp` | C++ namespace | Общая настройка меша и визуальных параметров обоих видов пикапа | Используется из обоих акторов пикапа | ✅ R8 |
| `FAelitePickupPayload` | `Pickups/AelitePickupPayload.h` | USTRUCT | Количество эффекта и необязательный класс оружия | `Payload` | ✅ |
| `UAelitePickupEffect` | `Pickups/Effects/AelitePickupEffect.h/.cpp` | UObject | Контракт `CanApply` / `ApplyEffect` / `GetDisplayName` | `PickupEffectClass` | ✅ |
| `UAeliteHealthPickupEffect` | `Pickups/Effects/AeliteHealthPickupEffect.h/.cpp` | UAelitePickupEffect | +HP, не тратится при полном HP | `PickupEffectClass` | ✅ |
| `UAeliteCustomPickupEffect` | `Pickups/Effects/AeliteCustomPickupEffect.h/.cpp` | UAelitePickupEffect | Мульти-эффект без кода (`FAelitePickupRewards`: полное/частичное HP, броня, патроны, валюта, ядра, ярость) | `PickupEffectClass` или `bUseCustomRewards` на `AAelitePickupBase` | ✅ R26 |
| `UAeliteArmorPickupEffect` | `Pickups/Effects/AeliteArmorPickupEffect.h/.cpp` | UAelitePickupEffect | +броня, не тратится при полной/нулевой MaxArmor | `PickupEffectClass` | ✅ |
| `UAeliteAmmoPickupEffect` | `Pickups/Effects/AeliteAmmoPickupEffect.h/.cpp` | UAelitePickupEffect | Пополняет пул `Payload.AmmoType` ещё до получения оружия. Полный пул сохраняет предмет | `PickupEffectClass` | ✅ |
| `UAeliteWeaponPickupEffect` | — | UAelitePickupEffect | Выдать оружие в слот | `PickupEffectClass` | 🆕 |
| `AAeliteWeaponPickup` | `Pickups/AeliteWeaponPickup.h/.cpp` | AActor | Подбор оружия (`WeaponClass`, `WeaponSlotIndex` 0..9, `OnPickedUp`). Tick включается по требованию | `BP_WeaponPickup_Base` | ✅ (самостоятельный действующий класс; объединение — будущий этап) |

### Enemies/ — враги и ИИ · Док: `Enemies.md` ✔

| Класс | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|
| `AAeliteEnemy` | ACharacter | Жизненный цикл, босс и фаза, выбор атаки, проверка компонентов Blueprint, отключение слабых точек и плавный переход к физике при смерти | BP врагов. Для токенов используй TestKit | ✅ |
| `UAeliteDismemberComponent` | UActorComponent | `Enemies/Components/AeliteDismemberComponent.h/.cpp`. Проверяет кость, тело и сустав. Вызывает `OnPartDetached` после успешного отделения | TestKit. `Tools/ConfigureTestKitRagdoll.py` по умолчанию показывает план. Флаг `--reset-testkit-ragdoll` перезапишет физику и настройки пяти BP | ✅ |
| `UAeliteEnemyAttackComponent` | UActorComponent | `Enemies/Attacks/AeliteEnemyAttackComponent.h/.cpp`. Замах, кулдаун, выбор доступности, Montage и события атаки | Blueprint API конкретного компонента | ✅ R11 |
| `UAeliteEnemyMeleeAttackComponent` | UActorComponent | `Enemies/Attacks/AeliteEnemyMeleeAttackComponent.h/.cpp`. Урон одной цели | Aelite Melee Attack | ✅ R11 |
| `UAeliteEnemyRangedAttackComponent` | UActorComponent | `Enemies/Attacks/AeliteEnemyRangedAttackComponent.h/.cpp`. Болты, сокеты, локальные точки и разброс | Aelite Ranged Attack | ✅ R11 |
| `UAeliteEnemyStompAttackComponent` | UActorComponent | `Enemies/Attacks/AeliteEnemyStompAttackComponent.h/.cpp`. Плоский радиус, телеграф и отбрасывание | Aelite Stomp Attack | ✅ R11 |
| `AAeliteEnemySprinter` | AAeliteEnemy | `Enemies/AeliteEnemySprinter.h/.cpp`. Быстрый дальний вариант с одним снарядом | `BP_Enemy_Sprinter` на VerticalTest | ✅ E2 |
| `AAeliteEnemyDualCaster` | AAeliteEnemy | `Enemies/AeliteEnemyDualCaster.h/.cpp`. Два снаряда, компоненты `LeftHand` и `RightHand` | `BP_Enemy_DualCaster` на VerticalTest | ✅ E2 |
| `AAeliteEnemyColossus` | AAeliteEnemy | `Enemies/AeliteEnemyColossus.h/.cpp`. Удар по земле с телеграфом и отбрасыванием | `BP_Enemy_Colossus` на VerticalTest | ✅ E2 |
| `AAeliteEnemyBolt` | AActor | Снаряд дальней атаки; использует объектный канал `EnemyBolt` (`ECC_GameTraceChannel1`) для игнорирования врагов (включая новых) без цикла по `CombatTokenSubsystem` | `BP_EnemyBolt` в Projectile Class у Ranged Attack | ✅ |
| `AAeliteEnemyController` | AAIController | `Enemies/AI/AeliteEnemyController.h/.cpp`. AI Perception (зрение), Behavior Tree, проверка Blackboard, установка и очистка `TargetActor`, команды атаки и приближения для BT. Боковое движение задаёт `AAeliteEnemy → Mobile Fire`. `BP_AeliteEnemyController` использует общие `BT_AeliteCombat` и `BB_AeliteCombat` | AI Controller Class у врага; у новых вариантов TestKit используется `BP_TestKitEnemyController`, Auto Possess AI = Placed in World or Spawned | ✅ |
| `UBTTask_AeliteCombat` | UBTTaskNode | `Enemies/AI/BTTask_AeliteCombat.h/.cpp`. Режимы `Auto` (`CombatStep`), `TryAttack` (возвращает `Failed`, если атака недоступна — для `Selector`) и `Approach` с передачей движения стрелка контроллеру | Узел `Aelite Combat Decision` в дереве (`Details → Mode`) | ✅ A4 |
| `UBTService_AeliteCombatState` | UBTService | `Enemies/AI/BTService_AeliteCombatState.h/.cpp`. Обновляет `RefreshSingleNodePose` для TestKit. Во время добивания `BlocksCombat` блокирует команды атаки и сближения. Каждые 0,15 с пишет `bIsStaggered`, `bIsAttacking`, `bCanAttack`, `bHasLineOfSight`, `DistanceToTarget` в Blackboard | Корневой Selector `BT_TestKitCombat` (`BP_TestKitEnemyController`) | ✅ Second Pass |
| `UAeliteEnemyDefinition` | UDataAsset | HP, скорость, набор атак, дроп. **Необязательно** (см. строку выше) | Ссылка в BP врага | 🆕 (позже) |
| `UAeliteStaggerComponent` | `Enemies/Components/AeliteStaggerComponent.h/.cpp` | Falter (прерывание замаха) и Stagger (DOOM low-HP или RE4 headshot-meter) | Добавляется на BP врага | ✅ |
| `UAeliteWeakPointComponent` | `Enemies/Components/AeliteWeakPointComponent.h/.cpp` | Слабые места по костям и коллизии, отключение атаки после разрушения, скрытие маркеров и выключение коллайдеров при смерти | Добавляется на BP врага | ✅ |
| `UAeliteDropTable` | `Pickups/AeliteDropTable.h/.cpp` (`UDataAsset`) | Таблица дропа (обычная и отдельная для Finisher/Glory Kill) | Ссылка в `UAeliteDropComponent` | ✅ |
| `UAeliteDropComponent` | `Enemies/Components/AeliteDropComponent.h/.cpp` | Предзагрузка, дроп при смерти или добивании и передача начальной скорости | Добавляется на BP врага | ✅ |
| `EAeliteEnemyRole` | `Enemies/AeliteEnemyRole.h` | Роли `Default`, `Fodder`, `Heavy`, `SuperHeavy`, `Boss` | `BP_Enemy_*` → `Aelite\|Enemy` | ✅ |
| `AAeliteEnemySpawner` | AActor | `Enemies/AeliteEnemySpawner.h/.cpp`: размещаемая точка, создаёт переданный класс врага по своему Transform и правилу коллизии | SpawnPoints директора | ✅ A2.2 |

### Encounters/ — волны · Док: `Encounters.md` ✔

Исходники находятся в `Source/Aelite/Encounters/`. В Foundry проверь ссылки ворот, выхода, целей и точек появления на конкретного директора. [Сборка арены](Encounters.md).

| Класс | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|
| `UAeliteEncounterData` | UDataAsset | `Encounters/AeliteEncounterData.h/.cpp`: описание волн, задержка, однократная награда в `WaveAmmoType` за каждую волну, валидация (`DA_TrainingWaves`, `DA_FoundryWaves`) | Поле `EncounterData` директора | ✅ A2.1 |
| `FAeliteWave` | USTRUCT | Основной состав, `SpawnIntervalSeconds`, `MaxConcurrentEnemies`, `StartNextWaveWhenRemaining` и `ReinforcementGroups` | `Encounter Data → Waves` | ✅ |
| `FAeliteReinforcementGroup` | USTRUCT | Индексы конкретных лидеров, классы подкреплений, интервал и предел живых бойцов | `Waves → Reinforcement Groups` | ✅ |
| `AAeliteDesignerDirector` | AAeliteEncounterDirector | Исполняет запечённые волны, точки и предметы. Девять боёв Training связаны с авторскими акторами по GUID | [Настройки Training](designer.md#как-изменить-стычку-training-в-combat-designer) | ✅ |
| `UACDEncounterAsset` | UDataAsset | Шаблон плагина с привязками к записям. При применении редактор создаёт отдельный `UAeliteEncounterData` | `Window → Aelite` | ✅ |
| `AAeliteEncounterDirector` | AActor | `Encounters/AeliteEncounterDirector.h/.cpp`: переходы по порогу, учёт участников и наград по волнам, спавнеры, события и RespawnPoint. Подкрепления в `AeliteEncounterReinforcements.cpp`. Замеры запуска волны и спавна в CSV `AeliteEncounters` | Один или несколько на уровне; настройки в Details | ✅ A2.2 |
| `EAeliteEncounterState` | UENUM | Состояние конкретного столкновения (`Encounters/AeliteEncounterDirector.h`) | `GetState()` | ✅ A2.2 |
| `AAeliteSkirmishTotem` | AActor | `Encounters/AeliteSkirmishTotem.h/.cpp`. По ЛКМ запускает добровольный бой. Смерть или уход за `Combat Radius` сбрасывает попытку. Победа один раз пополняет `UpgradeCores` | `Encounters/BP_SkirmishTotem` → `Encounter` | ✅ |
| `BP_EncounterGate` | AStaticMeshActor | Открывает проход по событию завершения столкновения | `/Game/Aelite/Encounters`; `Encounter`, меш и материалы экземпляра | ✅ A2.3 |
| `BP_EncounterExit` | ATriggerBox | Активирует выход, сообщает о входе игрока и при заданной карте выполняет переход | `/Game/Aelite/Encounters`; `Encounter`, `NextMap` | ✅ A2.3 |
| `BP_EncounterObjective` | AActor | Отображает состояние волн, босса и эвакуацию через существующий GameMode и HUD | `/Game/Aelite/Encounters`; `Encounter`, `Exit` и тексты экземпляра | ✅ A2.3 |

### World/ — интерактивный уровень

`AAeliteHookAnchor` (`World/AeliteHookAnchor.h/.cpp`) — статическая точка MeatHook без здоровья и Tick. Пример `/Game/Aelite/World/Hook/BP_HookAnchor` установлен на VerticalTest. [Player.md](Player.md#сферы-крюка)

`AAeliteExplosiveBarrel` (`World/AeliteExplosiveBarrel.h/.cpp`) — физическая взрывная бочка без постоянного Tick: урон через `UAeliteHealthComponent`, пульсирующий запал при низком HP, цепная реакция (`ChainReactionDelay`), взрыв через `UAeliteExplosionLibrary`, декаль гари и 5 остаточных засыпающих осколков. Пример `/Game/Aelite/World/Props/ExplosiveBarrel/BP_ExplosiveBarrel` установлен на `L_Arena_VerticalTest` (5 шт.). [ExplosiveBarrels.md](ExplosiveBarrels.md)

### UI/ — интерфейс · Док: [UI.md](UI.md) ✔ (миграция в UMG)

| Класс | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|
| `AAeliteWeaponTestHUD` | AHUD | Озвучивает переходы Tab и главного меню через Menu Open Sound и Menu Close Sound. Открывает в досье только подобранные модели. Передаёт досье параметры залпа, базовый разброс и показания магазина или общего пула. Делегирует карту и превью отдельным объектам. Передаёт ограничения камеры и непрозрачность стен из UI → Map. При выборе стиком сохраняет сектор контроллера | `BP_AeliteHUD` в `BP_AeliteGameMode` | ✅ |
| `UAeliteGameplayHUDWidget` | UUserWidget | Боевой HUD Dark Materia | `WBP_DarkMateriaHUD` | ✅ |
| `UAeliteDarkMateriaMenuWidget` | UUserWidget | Character с выносками и карточкой улучшения, витрина с замками, осмотром собранного оружия и шкалами, интерактивная карта с подписями уровней, настройками детализации и маркерами, журнал, испытания и ввод стиков | WBP_DarkMateriaMenu → DossierHeader, DossierGlass, CharacterFooter, CharacterLayout, WeaponsLayout, MapLayout и LogsLayout, Dossier → Shots, Armory и Map | ✅ |
| `AAeliteDossierStudio` | AActor | Опциональная съёмка модели и привязка указателя к кости | Use Portrait Studio, PortraitMesh, PortraitPose, Shots | ✅ |
| `UAeliteDossierChallenges` | UWorldSubsystem | Регистрирует находки и победы один раз за мир | ChallengeIds, CompleteChallenge | ✅ |
| `UAeliteDossierBuilder` | UBlueprintFunctionLibrary | Разовая миграция в модуле AeliteEditor | Дальше менять готовые WBP в Designer | ✅ |
| `UAeliteMainMenuWidget` | UUserWidget | Пауза, достижения, настройки и главное меню | WBP_MainMenu | ✅ |
| `UAeliteLogDatabase` | UDataAsset | Таблица журнала, подписи категорий и слот сохранения | `UI/Data/DA_DarkMateriaLogs` → `DT_DarkMateriaLogs` (`FAeliteLogRow`, `ELogCategory`) | ✅ |
| `UAeliteLogSaveGame` | USaveGame | Найденные и прочитанные записи по имени строки | AeliteLogs, Set Log Found на WBP_DarkMateriaMenu | ✅ |
| `UAeliteLogListItem` | UUserWidget | Строка или сворачиваемый заголовок в LogEntries | `UI/Widgets/WBP_LogListItem` → Kind | ✅ |
| `FAeliteWeaponMenuEntry` | USTRUCT | `UI/Menus/AeliteWeaponMenuEntry.h`. Номер слота, тип, описание, видимость, подпись, поза и мягкие ссылки на превью | `WBP_DarkMateriaMenu.ArmoryCatalog`, `BP_AeliteHUD.WeaponMenuEntries` | ✅ A6 |
| `UAeliteScreenFeedbackWidget` | UUserWidget | `UI/HUD/AeliteScreenFeedbackWidget.h/.cpp`. Маркер попадания, направленный эффект урона здоровью и броне с усилением для снарядов, общая вспышка и рамка визора | `BP_AeliteHUD.ScreenFeedbackWidgetClass` → `WBP_ScreenFeedback` | ✅ R14 |
| `UAeliteWeaponWheelWidget`, `UAeliteWheelGuidesWidget` | UUserWidget / UWidget | Карточки десяти слотов, подписи с общей подсказкой для мыши и геймпада, кольца и направление в `WBP_WeaponWheel` | `BP_AeliteHUD.WeaponWheelWidgetClass` | ✅ R4.2 |
| `UAeliteDeathScreenWidget` | UUserWidget | Выбор возрождения и главного меню, фокус и подсказка внутри активной кнопки в `WBP_DeathScreen` | `BP_AeliteHUD.DeathScreenWidgetClass` | ✅ R4.2 |
| `UAeliteArenaMapSurface` | UWidget | Грани, контуры и резервный маркер игрока при отсутствии стрелки UMG | WBP_DarkMateriaMenu → MapSurface → Face Material | ✅ |
| `UAeliteInputPromptWidget` | UUserWidget | `UI/Input/AeliteInputPromptWidget.h/.cpp`. Размер, фон и выбор между текстом клавиши и значком устройства | `WBP_InputPrompt` и `DA_InputGlyphs` | ✅ |
| `AAeliteHoloMapActor` | AActor | `UI/Menus/AeliteHoloMapActor.h/.cpp`. Настоящая 3D-голокарта на одном `UInstancedStaticMeshComponent` с лёгким материалом, авто-сборкой (`bAutoBuildOnBeginPlay`) и авто-отслеживанием игрока (`bAutoTrackLocalPlayer`, таймер без Tick) | Пример `/Game/Aelite/Development/Enemies/TestKit/BP_HoloMap` на `L_Arena_VerticalTest` | ✅ R23.1/R30 |
| `FAeliteArenaMapProjection` | Структура C++ | `UI/Menus/AeliteArenaMapProjection.h`. Кэш проекции в координатах MapPlot, центр орбиты, плоскость сетки и выход | HUD обновляет, UMG читает | ✅ R4.4 |

### Animation/ — анимации рук и sway · Док: `Animation.md` ✔

| Класс | Родитель | Роль | Где подключается | Ст. |
|---|---|---|---|---|
| `UAeliteMantleHandsComponent` | USkeletalMeshComponent | `Animation/AeliteMantleHandsComponent.h/.cpp`. Две пробы поверхности, обновление цели относительно опоры и возврат вида | `BP_AeliteCharacter → MantleHands → Mantle Anim Class` | ✅ |
| `UAeliteMantleAnimInstance` | UAnimInstance | `Animation/AeliteMantleAnimInstance.h/.cpp`. Время клипа, отдельные окна, веса, цели и довороты кистей, ограничение досягаемости. Структура `FAeliteMantleHandSettings` задаёт одну руку | `ABP_Mantle → Class Defaults` | ✅ |
| `UAeliteBoxerAnimInstance` | UAnimInstance | `Animation/AeliteBoxerAnimInstance.h/.cpp`. Передаёт движение и запросы ударов в состояния Idle, Move, PunchLeft и PunchRight. Слот DefaultSlot принимает совместимый монтаж | `BP_AeliteCharacter → Boxer Anim Class → ABP_Boxer` | ✅ |
| `UWeaponSwayComponent` | UActorComponent | `Animation/WeaponSwayComponent.h/.cpp`. Применяет `ViewFOV` и `ViewHeightOffset` к ригу рук и оружия, управляет слоями WeaponPivot, сменой скелета и реакцией на импульс камеры. Покачивает кулаки по пройденному пути и переключает вид при загрузке и подъёме | На персонаже | ✅ A5 |
| `FWeaponSwaySettings` | USTRUCT | `Animation/WeaponSwaySettings.h`. Настройки слоёв и границ sway | Профиль и резервные настройки компонента | ✅ A5 |
| `UWeaponSwayDataAsset` | UDataAsset | `Animation/WeaponSwayDataAsset.h`. Профиль sway (`DA_Sway_*`) | `SwayProfile` оружия или `Sway` FP-профиля | ✅ A5 |
| `UFPAnimationSet` | UDataAsset | `Animation/FPAnimationSet.h/.cpp`. Меши, клипы, монтажи, `bBakedWeaponActions`, сокеты, темп, `ViewFOV` в градусах и `ViewHeightOffset` в см. `StepContactPhase` задаёт первый контакт в долях цикла, отрицательное значение оставляет настройку персонажа | `DA_FP_Bastion`, `DA_FP_VesperD12` | ✅ |
| `UAeliteMontageAction` | UObject | `Animation/AeliteMontageAction.h/.cpp`. Сопоставляет игровой маркер с конкретным экземпляром Montage и закрывает ожидание при отмене или окончании | Враги, кулаки и оружие в анимационном режиме | ✅ R12 |
| `UAeliteAnimNotify_Action`, `UAeliteAnimNotifyState_ActionWindow` | AnimNotify / AnimNotifyState | **Удалены в Second Pass.** Ноль ссылок по всему `/Game`; полностью заменены на штатные `UAnimNotify_PlayMontageNotify[Window]` | Штатные Montage Notify / Notify Window | 🗑️ Удалены |
| `UFPAnimInstance` | UAnimInstance | `Animation/FPAnimInstance.h/.cpp`. Запросы к WeaponActions, направление и темп WeaponMotion, список состояний для предпросмотра, монтажи и Notify. TryGetWalkPhase читает фазу актуального Sequence Player | `ABP_FirstPerson` и `ABP_VesperD12` | ✅ |

### Progression и расширения

`Progression/AeliteProgressionComponent.h/.cpp` содержит `UAeliteProgressionComponent` и `FAeliteSuitUpgradeDef` с типом `AmmoCapacity`. Игровой тотем вызывает `TryGrantUpgrade`. Устаревший путь `TryPurchaseUpgrade` сохранён для совместимости. Для изменения существующей карточки см. [Player](Player.md). Снимок для передачи между Pawn хранит `AAelitePlayerState`.

`AAeliteUpgradeTotem` в `Progression/AeliteUpgradeTotem.h/.cpp` обрабатывает один выбор за победу. `FAeliteTotemOption.UpgradeId` предлагает список улучшений персонажа карты через `GetAvailableUpgradeIds`. Без переопределения GameMode используется настройка проекта. Для настройки открой `/Game/Aelite/Progression/BP_UpgradeTotem` и §2.7 справочника.

### Варианты дальнейшего развития статов и перков

Классы следующей таблицы относятся к раннему проекту системы и пока не созданы.

| Класс | Родитель | Роль |
|---|---|---|
| `UAeliteStatsComponent` | UActorComponent | Значения статов + модификаторы; `GetStat(Name, Base)` |
| `UAeliteAbilityComponent` | UActorComponent | База способностей: кулдаун, заряды, `TryActivate` |
| `UAelitePerkData` | UDataAsset | Перк как данные: модификаторы + выдаваемые способности |
| `UAelitePerkComponent` | UActorComponent | Добавляет и убирает перки у персонажа |

### Subsystems/

| Класс | Роль | Ст. |
|---|---|---|
| `UAeliteDecalSubsystem` | Кольцевой буфер декалей попаданий, лимит 128, без Tick | ✅ |
| `UAeliteSettingsSubsystem` | `Settings/AeliteSettingsSubsystem.h/.cpp` — координатор настроек (`Graphics`, `Audio`, `Accessibility`, `Controls` + ремаппинг и SaveGame для билдов), без Tick. См. [Settings.md](Settings.md) | ✅ R37 |
| `UAeliteCombatTokenSubsystem` | `Subsystems/AeliteCombatTokenSubsystem.h/.cpp` — по-слотовый бюджет атак (`Melee`/`Ranged`/`Heavy`), воровство с отменой замаха, счётчик заморозок (`PushFreeze`/`PopFreeze`), `CanAcquireToken` и лёгкий реестр врагов (`GetRegisteredEnemies`) | ✅ |
| `AAeliteLevelMusic` | `Subsystems/AeliteLevelMusic.h/.cpp`. Один актор на уровень регистрирует три трека и слушает события размещённых директоров. При нескольких боях приоритет у самого напряжённого. См. [Audio.md](Audio.md) | ✅ |
| `UAeliteMusicSubsystem` | `Subsystems/AeliteMusicSubsystem.h/.cpp`. Асинхронно загружает музыку и плавно переключает треки. `GetMusicState()` возвращает запрошенное состояние, `IsMusicPlaying()` проверяет воспроизведение выбранного трека | ✅ |

### AeliteEditor/ (отдельный модуль) — только для редактора

> Модуль `AeliteEditor` подключён только к Editor target. Игровой модуль Aelite не зависит от него. Пути помощников ниже относятся к `Source/AeliteEditor/`.

| Класс | Сейчас лежит | Роль | Ст. |
|---|---|---|---|
| `UAeliteAIAssetBuilder` | `AI/AeliteAIAssetBuilder.h/.cpp` | Инициализация пустого Behavior Tree и ключа цели в Blackboard под `WITH_EDITOR` | ✅ B2 |
| `UAeliteParticleAssetBuilder` | `VFX/AeliteParticleAssetBuilder.h/.cpp` | Создание Cascade-эффектов | ✅ B2 |
| `UAeliteScreenFeedbackAssetBuilder`, `UAelitePlayerPanelsAssetBuilder` | `UI/AeliteScreenFeedbackAssetBuilder.h/.cpp`, `UI/AelitePlayerPanelsAssetBuilder.h/.cpp` | Подготовка вспышек, колеса оружия, экрана смерти и шрифта заголовков | ✅ |
| `UAeliteBoxerGraphBuilder` | `Animation/AeliteBoxerGraphBuilder.h/.cpp` | Создаёт автомат Boxer и DefaultSlot в пустом AnimBP. Действующий граф редактируй вручную в [Animation](Animation.md#boxer) | ✅ |
| `UAeliteWeaponGraphBuilder` | `Animation/AeliteWeaponGraphBuilder.h/.cpp` | Создаёт WeaponMotion, BaseMotion и WeaponActions с учётом типа клипа. Также содержит `InspectMontageNotifies` и `MigrateMontageActionNotifies` для миграции на `PlayMontageNotify[Window]` | ✅ |
| `UAeliteMantleGraphBuilder` | `Animation/AeliteMantleGraphBuilder.h/.cpp` | Создаёт Sequence Evaluator, две цепочки Two Bone IK и два узла поворота кисти на пустом графе | ✅ |
| `UFPGraphBuilder` | `Animation/FPGraphBuilder.h/.cpp` | Сборка графа Anim Blueprint с IK при наличии grip_l, клипы и эффект дыма | ✅ B2 |
| `UAeliteR39MigrationLibrary` | `Migration/AeliteR39MigrationLibrary.h/.cpp` | Миграция ассетов R39 | ✅ |
| `UAeliteTestKitBuilder` | `Enemies/AeliteTestKitBuilder.h/.cpp` | Примеры врагов TestKit и создание клипов через `AuthorReaction` | ✅ |
| `UAeliteDarkMateriaAssetBuilder` и `UAeliteSettingsAssetBuilder` | `UI/AeliteDarkMateriaAssetBuilder.h/.cpp`, `UI/AeliteSettingsAssetBuilder.h/.cpp` | Подготовка пустых шаблонов виджетов. Существующие непустые деревья и встроенный `EmbeddedSettingsHost` по умолчанию пропускаются без изменений (`bForceRebuild` / `bForceReplace` = `false`) | ✅ |
| `UAeliteUnrealFirstAssetBuilder` | `VFX/AeliteUnrealFirstAssetBuilder.h/.cpp` | Создание и настройка реальных Niagara System (`NS_VesperD12_*`), `WaveOscillator` `CameraShakeBase` (`CS_*`), `BT_TestKitCombat`/`BB_TestKitCombat` и шаблонов UMG (`WBP_SettingsCategoryHeader`, `WBP_SettingsLegendRow`) без перезаписи существующих ассетов | ✅ Second Pass |
| `UAeliteSettingsRowWidget` | `UI/Menus/Settings/AeliteSettingsRowWidget.h/.cpp` | Переиспользуемый UMG-шаблон заголовка категории / строки легенды настроек | ✅ Second Pass |

### Tests/ — dev-файлы без игровых классов 🧪 

 Карты, команды, условия запуска и критерии результата перечислены в [BUILD_AND_TEST.md](BUILD_AND_TEST.md).

Сценарии автоматической проверки находятся в `Tests/`. Проверку первого слота и общего запаса запускает `Aelite.VesperSmoke` из `AeliteVesperSmoke.cpp`. Другие основные сценарии описаны в `AeliteInventorySmoke.cpp`, `AeliteEncounterSmoke.cpp`, `AeliteRegressionSmoke.cpp` и `AeliteSliceSmoke.cpp`. Дополнительные проверки и профилирование находятся в `AeliteExplosiveBarrelSmoke.cpp`, `AeliteStage2Smoke.cpp`, `AeliteStage3Smoke.cpp`, `AeliteOptimizationProfile.cpp`, `FPAnimationSmoke.cpp` и `WeaponSwaySmoke.cpp`.

---

## 4. Выполненная миграция и оставшиеся пункты

- [x] **1. Уборка**
  - [x] Удалены `AeliteShotEffect.h/.cpp`.
  - [x] Удалены подключения щита в `Player/AeliteCharacter.h/.cpp` и `Tests/AeliteSliceSmoke.cpp`, файлы `AeliteShieldComponent.h/.cpp`.
  - [x] Переведён `Tests/AeliteInventorySmoke.cpp` на `AAelitePickupBase`, эффекты HP/брони/патронов и `AAeliteWeaponPickup`. Удалены `AeliteItemPickup.h/.cpp`.
- [x] **2. Файлы:** разделение A, перемещение B1, редакторский модуль B2 по записи 5 в `report_gpt.md`.
  - [x] A1: разделены актор пикапа, структура параметров, базовый эффект и три конкретных эффекта.
  - [x] A2: миграция от исторического директора к независимым столкновениям.
    - [x] A2.1: `UAeliteEncounterData` и `FAeliteWave` выделены в собственные заголовки.
    - [x] A2.2: универсальный директор и спавнер, smoke двух независимых столкновений.
    - [x] A2.3: миграция Training и Foundry, независимые ворота, переходы и отображение целей.
    - [x] A2.4: актуализация инструментов и тестов. `Aelite.SliceProgressSmoke` проверяет Training и Foundry.
    - [x] A2.5: удалены исторический директор и его Blueprint. Масштаб 17 спавнеров исправлен.
  - [x] A3: Sprinter, DualCaster и Colossus разделены по файлам. Настройки и Blueprint совместимы.
  - [x] A4: контроллер, задача дерева и редакторский помощник в отдельных файлах. Blueprint, Behavior Tree и Blackboard сохранены.
  - [x] A5: разделены FP-анимации и данные sway, реализация FP-вида объединена с компонентом. Настройки ассетов и совместимость сохранены.
  - [x] A6: структуры слота и записи меню выделены в собственные заголовки. Сохранены десять настроек слотов и десять записей HUD.
  - [x] B1: игровые исходники распределены по системам.
  - [x] B2: редакторские помощники выделены в AeliteEditor.
  - [x] C: ссылки на игровые ресурсы вынесены из нативных конструкторов и HUD в Blueprint и Details.
  - [x] D: игровые и тестовые пакеты организованы под `/Game/Aelite/`, имена Blueprint и настройки сохранены.
- [x] **E и R48.** Мягкие ссылки на оружие, волны, превью и резервный sway. Асинхронная подготовка сохраняет отдельные синхронные пути.
- [x] **R3.1.** Дэш вынесен в компонент.
- [x] **R3.2.** Камерная отдача и shake вынесены в компонент.
- [x] **R3.3.** MeatHook и Mantle вынесены по очереди с отдельными сборками.
- [x] **R3.4.** Инвентарь оружия вынесен в компонент.
- [x] **R4–R8.** UMG, режимы огня, атаки, Montage, здоровье, пикапы и диагностика арен. Текущие владельцы перечислены выше.
- [x] Стандартные и пользовательские пулы игрока, прямой расход или перезарядка магазина.
- [x] [Взрывающиеся бочки](ExplosiveBarrels.md) и [расчёт наград за урон](Health.md).
- [x] Оглушение, слабые зоны и дроп у врагов. Отдельные определения контента можно добавить по мере необходимости.
- [ ] Сохранение прохождения и контрольные точки. Сейчас есть снимок сессии и отдельное сохранение настроек.
- [ ] **8. Переименования** (`WeaponTestHUD` → `HUD`, префиксы `FP*`/`WeaponSway*`) — **в самом конце**, вместе с `ClassRedirects`

> Выносить параметры из Character в компонент — значит, они переедут в Details: BP придётся перенастроить.
> Делай по одному компоненту и проверяй игру перед следующим.

## Дополнение R38–R52 по подсистемам и проверкам

| Класс | Путь (относительно `Source/Aelite/`) | Роль |
|---|---|---|
| `UAeliteCombatRewardConfig` | `Combat/AeliteCombatRewardConfig.h/.cpp` | DataAsset баланса `Rage`/`Currency`, фильтров источников и ролей (`/Game/Aelite/Combat/DA_CombatRewards`) |
| `UAeliteCombatRewardSubsystem` | `Combat/AeliteCombatRewardSubsystem.h/.cpp` | WorldSubsystem (0 Tick): единая выдача `Rage`/`Currency`, защита от двойной награды |
| `FAeliteCombatDamageLibrary` | `Combat/AeliteCombatDamageLibrary.h/.cpp` | Структура с общими операциями нанесения урона. Учитывает фактическое снятие HP/брони (без утечки устаревшего `LastDamageContext`), различает отсутствие `Health` (возврат `ApplyPointDamage`) и уничтожение компонента смертельным ударом. Порядок событий описан в [Health](Health.md) |
| `AAelitePlayerState` | `Core/AelitePlayerState.h/.cpp` | Снимок прогрессии, оружия, общих пулов и заряженных патронов по слотам до очистки при смерти (политика на `AAeliteGameModeBase`) |
| `UAeliteArenaMapController` | `UI/HUD/AeliteArenaMapController.h/.cpp` | Снимок геометрии для радара, фильтр мелких объектов для досье, орбита вокруг текущего центра, панорамирование, ограничение зума, сброс к игроку и проекция выхода |
| `UAeliteWeaponPreviewStudio` | `UI/HUD/AeliteWeaponPreviewStudio.h/.cpp` | Студия `SceneCaptureComponent2D` для превью оружия. При нулевом Weapon Preview Pitch Limit сохраняет заданный наклон и допускает только горизонтальный поворот |
| `UAeliteSettingsSubsystem` + appliers | `Settings/*.h/.cpp` | Модульные настройки (Graphics/Audio/Accessibility/InputRemap), `SchemaVersion`, откат графики |
| `UAeliteInputRemapManager` | `Settings/AeliteInputRemapManager.h/.cpp` | Синхронизирует Primary и Secondary с UInputSettings, учитывает направление оси, конфликты и устройство |
| `UAeliteSettingsConfig`, `FAeliteRemappableInputEntry` | `Settings/AeliteSettingsConfig.h/.cpp`, `Settings/AeliteSettingsTypes.h` | Данные DA_SettingsConfig и обе исходные клавиши одной строки |
| `UAeliteSettingsHostWidget` | `UI/Menus/Settings/AeliteSettingsHostWidget.h/.cpp` | Общий экран меню и паузы, вертикальный список категорий, подтверждение и отмена |
| `UAeliteSettingsPanelBase` | `UI/Menus/Settings/AeliteSettingsPanelBase.h/.cpp` | Подсветка по материалу, подсказки, фокус колонок и заполнение ползунков по событиям |
| `UAeliteControlsSettingsPanelWidget` | `UI/Menus/Settings/AeliteControlsSettingsPanelWidget.h/.cpp` | Группирует строки по категории ввода, учитывает обе клавиши при обновлении |
| `UAeliteKeyBindRowWidget` | `UI/Menus/Settings/AeliteKeyBindRowWidget.h/.cpp` | Захват ввода выбранной колонки, отмена и очистка Secondary |
| `AeliteUISmoke` | `Tests/AeliteUISmoke.cpp` | Режимы SettingsCheck и VerifySecondary проверяют [оба входа и сохранение клавиш](Settings.md) |
| `AeliteHandsSmoke` | `Tests/AeliteHandsSmoke.cpp` | `Aelite.HandsSmoke` проверяет Boxer, два подъёма и подбор Vesper в Training. Для игры с имитацией ввода добавь `-CheckPad` |
| `AeliteRegressionSmoke` | `Tests/AeliteRegressionSmoke.cpp` | `Aelite.RegressionSmoke` (27/27, только вне Shipping/Test) |

> **Удалённые legacy-классы (R39):** `AAeliteCarbine`, `UAeliteCarbineAssetMigration`, `EAeliteWeaponFireMode`, `EAeliteEnemyAttackMode`.
