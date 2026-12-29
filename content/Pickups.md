# Pickups — система подбираемых предметов

Классы пикапов находятся в `Source/Aelite/Pickups/`, эффекты в подкаталоге `Effects/`. Примеры отдельных предметов, набора наград и таблиц добычи приведены в [руководстве R52](manual/guide-01.md).

## 1. Назначение

Единая система предметов, которые игрок подбирает: здоровье, броня и патроны. Выдачу оружия обслуживает действующий самостоятельный `AAeliteWeaponPickup`.
Пикап отвечает за **визуал, радиус, респавн и события**. Что именно происходит при подборе —
решает отдельный объект-эффект. Так новый тип пикапа делается без правки самого пикапа.

Система не занимается: хранением патронов/HP (это `UAeliteHealthComponent`, инвентарь персонажа)
и выбором оружия.

### Патроны двух дробовиков

Открой `/Game/Aelite/Pickups/BP_ShotGunAmmo_Pickup` и выбери **Class Defaults → Aelite → Pickup**. Отключи `bUseCustomRewards`, назначь `AeliteAmmoPickupEffect` в **Pickup Effect Class**. В **Payload** поставь `AmmoType = Shells`, `Amount = 35`. Сверь значения у экземпляров, если на карте переопределён Payload.

Подбор работает до выбора оружия. Из 24/48 получится 48/48. Полный пул оставляет предмет на месте. Для точной проверки начни новую сессию с 24 патронами, потрать 18 двумя залпами Vesper, подними предмет и переключись на DB-666. Vesper покажет 41/48, DB-666 с двумя заряженными стволами — 2/41.

## 2. Карта классов

| Класс | Файл | Роль |
|---|---|---|
| `AAelitePickupBase` | `Pickups/AelitePickupBase.h/.cpp` | Актор-пикап: меш, радиус, респавн. `Blueprintable`, 0 Tick |
| `UAelitePickupEffect` | `Pickups/Effects/AelitePickupEffect.h/.cpp` | Абстрактный эффект: `CanApply` / `ApplyEffect` |
| `UAeliteHealthPickupEffect` | `Pickups/Effects/AeliteHealthPickupEffect.h/.cpp` | +HP на `Payload.Amount` (по умолч. 35) |
| `UAeliteArmorPickupEffect` | `Pickups/Effects/AeliteArmorPickupEffect.h/.cpp` | +броня на `Payload.Amount` |
| `UAeliteAmmoPickupEffect` | `Pickups/Effects/AeliteAmmoPickupEffect.h/.cpp` | Выдаёт патроны сразу в выбранный пул игрока, включая подбор до получения оружия |
| `UAeliteCustomPickupEffect` | `Pickups/Effects/AeliteCustomPickupEffect.h/.cpp` | Комбинированный мульти-эффект без кода (`FAelitePickupRewards`: полное/частичное HP, броня, патроны, валюта, ядра, ярость) |
| `FAelitePickupPayload` | `Pickups/AelitePickupPayload.h` | Структура параметров: `Amount`, `AmmoType`, `CustomAmmoType` |
| `AAeliteWeaponPickup` | `Pickups/AeliteWeaponPickup.h/.cpp` | Самостоятельный подбор оружия; дальнейшее объединение запланировано отдельно |

## 3. Как это работает

1. Для одного эффекта назначь `PickupEffectClass` и `Payload`. Для набора включи `bUseCustomRewards` и заполни `CustomRewards`. Этот вариант заменяет одиночный эффект.
2. Актор входит в `PickupSphere` → вызывается `TryConsume(Picker)`. Он проверяет `bAvailable` и что `Picker` — это `AllowedPickerClass` (по умолч. `AAeliteCharacter`).
3. Для расхода нужны успешные `CanApply` и `ApplyEffect`. Если единственный эффект пополняет уже полное здоровье, предмет остаётся доступным.
4. Играет `PickupSound` (если задан).
5. Срабатывает `OnPickupCollected(Picker, EffectClass)` (и BP-событие `OnPickedUpBP`).
6. Дальше по настройке:
   - `bDestroyOnPickup = true` → предмет уничтожается;
   - `bDestroyOnPickup = false` и `RespawnDelay > 0` → прячется и возвращается по таймеру (`FTimerHandle`), срабатывает `OnPickupRespawned`.

`AAelitePickupBase` использует таймер анимации только в пределах `AnimationRadius` или на любой дистанции при нулевом радиусе. У `AAeliteWeaponPickup` сохраняется ограниченный Tick для визуала, который отключается вне радиуса. Оба класса используют общий расчёт меша, центрирования bounds и материала слота 0. Обычный пикап поддерживает масштаб по трём осям и переключатель центрирования. Оружейный использует равномерный масштаб и центрирует меш.

## 4. Параметры и где их менять

Всё — в Class Defaults BP-наследника.

| Параметр | Категория | По умолчанию | За что отвечает |
|---|---|---|---|
| `PickupEffectClass` | `Aelite\|Pickup` | None | Какой эффект применять (выпадающий список) |
| `bUseCustomRewards` | `Aelite\|Pickup\|CustomRewards` | false | Включить встроенный мульти-эффект прямо на пикапе (без отдельного `PickupEffectClass`) |
| `CustomRewards` | `Aelite\|Pickup\|CustomRewards` | — | `FAelitePickupRewards`: `bRestoreFullHealth`/`HealthAmount`, `bRestoreFullArmor`/`ArmorAmount`, `bRefillAllAmmo`/`AmmoAmount`/`AmmoType`/`CustomAmmoType`, `CurrencyAmount`, `UpgradeCoresAmount`, `RageAmount`, `bRequireAllApplicable` |
| `Payload.Amount` | `Aelite\|Pickup` | 35 | Количество HP/брони/патронов |
| `Payload.AmmoType` | Pickup | Shells | Один пул игрока для пополнения |
| `Payload.CustomAmmoType` | Pickup | Пусто | Для Custom укажи имя, совпадающее с `CustomAmmoName` в `AmmoPoolComponent → Pools` |
| `AllowedPickerClass` | `Aelite\|Pickup` | `AAeliteCharacter` | Кто может подобрать |
| `PickupRadius` | `Aelite\|Pickup` | 110 | Радиус подбора, см (минимум 20) |
| `bDestroyOnPickup` | `Aelite\|Pickup` | true | Удалять ли предмет после подбора |
| `RespawnDelay` | `Aelite\|Pickup` | 0.0 | Сек до возрождения (работает при `bDestroyOnPickup = false`) |
| `PickupMesh` | `Aelite\|Pickup\|Visual` | None | Любой StaticMesh, авто-центрируется по bounds |
| `PickupMaterial` | `Aelite\|Pickup\|Visual` | None | Необязательный материал слота 0 |
| `MeshScale` / `MeshOffset` / `MeshRotation` | `Aelite\|Pickup\|Visual` | (1,1,1) / 0 / 0 | Масштаб и положение визуала |
| `HoverHeight` | `Aelite\|Pickup\|Visual` | 32 | Высота парения, см |
| `bAnimateIdle` | `Aelite\|Pickup\|Animation` | false | Вращение/покачивание (выключено = 0 нагрузки) |
| `AnimationRadius` | `Aelite\|Pickup\|Animation` | 1800 | Анимация только в этом радиусе от игрока, см |
| `bShowAnimationRadiusInEditor` | `Aelite\|Pickup\|Animation` | false | Показывать сферу `AnimationSphere` во вьюпорте редактора (только при выделении; по умолчанию скрыта, чтобы не захламлять уровень) |
| `IdleUpdateInterval` | `Aelite\|Pickup\|Animation` | 0.033 | Шаг таймера анимации, с |
| `BobAmplitude`, `BobSpeed`, `SpinSpeedDeg` | `Aelite\|Pickup\|Animation` | 8 / 2.2 / 55 | Покачивание (см, Гц-подобная скорость) и вращение (град/с) |
| `PickupSound` | `Aelite\|Pickup\|Audio` | None | Звук подбора |
| `bAutoCenterMeshBounds` | `Aelite\|Pickup\|Visual` | true | Центрировать меш по bounds |

## 5. Гайды: «Как сделать …»

### 5.1 Новая аптечка / броня / патроны (без кода)
1. Content Browser → `/Game/Aelite/Pickups/` → **Add New → Blueprint Class → AelitePickupBase**.
2. Назови: `BP_Pickup_Health` (или `_Armor`, `_Ammo_Shells`).
3. Class Defaults → `Aelite|Pickup`:
   - `PickupEffectClass` = `AeliteHealthPickupEffect` / `AeliteArmorPickupEffect` / `AeliteAmmoPickupEffect`;
   - `Payload.Amount` = нужное число;
   - для патронов выбери `Payload.AmmoType`. Для Custom заполни также `Payload.CustomAmmoType`.
4. `Aelite|Pickup|Visual` → выбери `PickupMesh` (например, `SM_DB666_Pellet` для патронов: `Amount = 12`, `MeshScale = 2.8`).
5. Перетащи BP на уровень.

### 5.2 Респавнящийся пикап
В BP: `bDestroyOnPickup = false`, `RespawnDelay = 30`.

### 5.3 Как самостоятельно создать новый тип эффекта подбора

**Через Blueprint**

1. В Content Browser создай Blueprint Class → All Classes → `AelitePickupEffect`. Назови, например, `BP_CustomPickupEffect`.
2. В My Blueprint → Functions → Override выбери `CanApply`. Входы — `Picker` (получатель) и `Payload` (Break AelitePickupPayload раскрывает Amount, AmmoType и CustomAmmoType). Верни true, если получатель подходит и эффект может быть применён. Не изменяй состояние в этой проверке.
3. Переопредели `ApplyEffect`. Используй `Picker`, `Payload` и публичные функции его компонентов. Верни true только после успешного применения. false сохраняет доступность пикапа. При необходимости переопредели `GetDisplayName` и верни название эффекта.
4. Compile и Save нового BP. Создай или открой BP-наследник `AelitePickupBase`. В Class Defaults назначь `PickupEffectClass = BP_CustomPickupEffect`, заполни `Payload`, визуал, радиус и респавн. Дополнительные параметры эффекта задаются в Class Defaults самого BP эффекта.
5. Поставь пикап на тестовую карту. В PIE проверь подходящего и неподходящего получателя, успешное применение, отсутствие повторного расхода и респавн, если он включён.

**Через новый C++ класс**

1. Создай пару `Aelite<Имя>PickupEffect.h/.cpp` в `Source/Aelite/Pickups/Effects/`.
2. В заголовке подключи `Pickups/Effects/AelitePickupEffect.h` и последним собственный `Aelite<Имя>PickupEffect.generated.h`. Объяви `UCLASS(Blueprintable, BlueprintType)` наследника `UAelitePickupEffect` с `GENERATED_BODY()` и API модуля `AELITE_API`.
3. Объяви и реализуй `bool CanApply_Implementation(const AActor* Picker, const FAelitePickupPayload& Payload) const override`, `bool ApplyEffect_Implementation(AActor* Picker, const FAelitePickupPayload& Payload) override` и по необходимости `FText GetDisplayName_Implementation() const override`. Используй существующие функции целевой системы, возвращай фактический успех. При работе со здоровьем доступен защищённый `ResolveHealthComponent`, сохраняющий проверку живого получателя.
4. Документируй назначение класса и редактируемые поля по AGENTS.md. Собери AeliteEditor, перезапусти редактор и выбери новый класс эффекта в `PickupEffectClass` (либо создай BP-наследник для дополнительных настроек). Повтори проверки из Blueprint-варианта.

Эффект создаётся и кэшируется актором пикапа. Сам актор отвечает за звук, события, доступность и респавн. Сохраняй `TSubclassOf` и существующий контракт двух булевых проверок. Не добавляй Tick и не используй `Instanced` в UE 4.27.

### 5.4 Реакция на подбор (звук, UI, счётчик)
В BP пикапа: событие `OnPickedUpBP`, либо подпишись на делегат `OnPickupCollected`. Tick не нужен.

### 5.5 Ограничить, кто подбирает
Поменяй `AllowedPickerClass` (например, на класс врага-подбирателя или отдельный BP игрока).

### 5.6 Комбинированный пикап (например, полное HP + броня + все патроны, без кода)

**Вариант A — прямо внутри пикапа (самый быстрый):**
1. Создай или открой любой BP-наследник `AelitePickupBase` (или выдели экземпляр на уровне).
2. В Details → `Aelite|Pickup|CustomRewards` включи **`bUseCustomRewards = true`**.
3. Раскрой **`CustomRewards`** и отметь нужное:
   - `bRestoreFullHealth = true` (или задай `HealthAmount`),
   - `bRestoreFullArmor = true` (или задай `ArmorAmount`),
   - включи `bRefillAllAmmo`, чтобы заполнить все пулы игрока до предела. Для выдачи в один пул оставь флаг выключенным и задай `AmmoAmount`, `AmmoType` и, для Custom, `CustomAmmoType`. Уже заряженные патроны сохраняются.
   - при необходимости `CurrencyAmount`, `UpgradeCoresAmount`, `RageAmount`.
4. `bRequireAllApplicable`: выключено — заберётся, если нужна хотя бы одна награда; включено — только если нужны все отмеченные.

**Вариант B — переиспользуемый BP-эффект:**
1. Content Browser → **Blueprint Class → All Classes → `AeliteCustomPickupEffect`**. Назови, например, `BP_Effect_FullSupply`.
2. В Class Defaults → `Aelite|Pickup|Custom` → `Rewards` отметь нужные награды и задай `DisplayName`.
3. В любом пикапе (при `bUseCustomRewards = false`) выбери `PickupEffectClass = BP_Effect_FullSupply`.

### 5.7 Отображение `AnimationSphere` в редакторе
По умолчанию огромная сфера радиуса анимации (`AnimationSphere`) скрыта в игре и во вьюпорте редактора (`bDrawOnlyIfSelected = true`, `HiddenInGame = true`, `Visibility = false`), чтобы не мешать расстановке пикапов. Коллизия `QueryOnly` для проксимити-анимации при включённом `bAnimateIdle` продолжает работать. Если нужно увидеть радиус у конкретного пикапа, включи `bAnimateIdle = true` и **`bShowAnimationRadiusInEditor = true`** — сфера покажется только у выделенного актора.

## 6. Связи с другими системами

| Система | Как связана |
|---|---|
| `UAeliteHealthComponent` | Health/Armor эффекты изменяют HP и броню; `AddArmor(Amount)` |
| `AAeliteWeaponPickup` и инвентарь | `WeaponClass` нужен предмету, выдающему само оружие. При повторном подборе `DuplicatePickupAmmo` пополняет только пул этого оружия |
| `UAeliteAmmoPoolComponent` | Общий запас меняется сразу, независимо от состава инвентаря. Для Custom проверь имя и существование пула |

## 7. Чего не делать

- Не включать Tick на пикапах (`bCanEverTick = false`).
- Не делать эффект через `Instanced`-свойство: в UE 4.27 это роняет PropertyEditor. Только `TSubclassOf<UAelitePickupEffect>`.
- Старый `AAeliteItemPickup` удалён. Для HP, брони и патронов выбирай класс эффекта в `AAelitePickupBase`.
- Не зашивать пути мешей в C++: меш выбирается в BP.

## 8. Если что-то не работает

| Симптом | Проверь |
|---|---|
| Пикап не подбирается | Пустой `PickupEffectClass`; `PickupRadius`; `AllowedPickerClass` совпадает с классом игрока |
| Хилка не исчезает | HP уже полное (`CanApply = false`), это нормально |
| Броня не подбирается | Сверь `MaxArmor` и текущий запас. У `BP_AeliteCharacter` базовый максимум 50. После выбора ARMOR он равен 75. При максимуме 0 броня отключена |
| Нет респавна | `bDestroyOnPickup` должен быть `false` и `RespawnDelay > 0` |
| Пикап мигает/лагает | Включён `bAnimateIdle`: уменьши `AnimationRadius` или увеличь `IdleUpdateInterval` |

## 9. Добыча после смерти и добивания

В `/Game/Aelite/Development/Enemies/TestKit/` открой `BP_TestEnemy_Ranged` и найди Drop Component. Включи `bAutoSpawnOnDeath`. Выбери `DropTable` для обычного убийства и `FinisherDropTable` для добивания. Если вторая таблица пуста, используется первая.

| Таблица | Ожидаемый результат |
|---|---|
| `DA_Drop_TestEnemyAmmo` | 1–2 пачки патронов и аптечка с вероятностью 45% |
| `DA_Drop_TestEnemyFinisher` | 2–3 пачки, 1–2 аптечки и броня с вероятностью 75% |

Для каждой строки проверь `PickupClass`, `Chance` от 0 до 1, `MinCount` и `MaxCount`. Учитывай общий предел `MaxTotalDrops`. Флаги `bOnlyOnFinisher` и `bOnlyOnNormalKill` взаимно исключаются. В тестовой копии задай шанс 1 и сравни два способа убийства. Проверь отсутствие повторного `SpawnDrops` для одной смерти. При пропавшем предмете проверь `SpawnHeightOffset` и поверхность.

### 9.1 Как различаются предметы Training

| Где задан предмет | Патроны Shells | Здоровье | Броня |
|---|---|---|---|
| Карта, `Pickups/Supplies/BP_Supply_*` | Ящик, 18 | Аптечка, 28 | Пластина, 22 |
| Таблицы TestKit, `Pickups/Drops/BP_Loot_*` | Жёлтый патрон, 6 | Синий плюс, 12 | Зелёный щит, 10 |

Классы Supply наследуют обычный PickupBase. Непрозрачные модели неподвижны, Animate Idle выключен, Initial Life Span равен нулю. Destroy On Pickup включён. Предмет остаётся до успешного подбора. Не размещай Loot в качестве стационарного запаса.

Классы Loot наследуют AAeliteDroppedPickup. В случае смерти и добивания Drop Component получает PickupClass из соответствующей таблицы. Scatter Impulse задаёт скорость разлёта, Scatter Lift — наклон вверх. При нулевой скорости остаётся падение под действием гравитации. В Flight настраиваются Projectile Gravity Scale, Bounciness и Friction. Симуляция полёта останавливается после отскоков. Малая FlightSphere обрабатывает только WorldStatic. Pawn, WorldDynamic и Visibility игнорируются. PickupSphere отдельно реагирует на пересечение игроком. Оставь Simulate Physics выключенным. У трёх BP_Loot время жизни 38 с с момента появления.

Измени Pickup Mesh и Pickup Material на нужном Blueprint, Amount в Payload. Для патронов сохрани Ammo Type = Shells. На проверке убей врага на расстоянии, выстрели через лежащий дроп и пройди по нему сначала с полным, затем с неполным запасом.

## 10. История и план

- [x] A1: выделить эффекты и `FAelitePickupPayload` в самостоятельные файлы в `Source/Aelite/`.
- [x] B1: переместить файлы пикапов в `Pickups/` и `Pickups/Effects/`.
- [ ] Добавить `UAeliteWeaponPickupEffect` и влить `AAeliteWeaponPickup` в `AAelitePickupBase`
- [x] Обычные и составные пикапы пополняют общие пулы до или после получения оружия.
- [x] Удалён `AAeliteItemPickup`, `Tests/AeliteInventorySmoke.cpp` переведён на новую систему пикапов.

## Оружие в Training

В папке уровня Training/Rewards пикап `Weapons/VesperD12/BP_WeaponPickup_VesperD12` выдаёт первый слот на старте, `Weapons/Shotgun/BP_WeaponPickup_DB666` — пятый после арены 02. Укажи Weapon Class, Weapon Slot Index (0 или 4) и Pickup Mesh. Оба предмета подбираются при подходе. У [тотема](Player.md) за пятыми воротами модель выбирается ЛКМ.
