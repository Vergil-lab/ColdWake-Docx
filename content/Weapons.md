# Weapons — оружие и снаряды

Настраивай оружие в паре с Blueprint режима. У DB-666 это `FM_Shotgun_Primary`, у Vesper D12 — `BP_FM_VesperD12_Primary` и `BP_FM_VesperD12_Salvo`. [Руководство дизайнера](manual/guide-01.md).

## 1. Назначение

Система стрельбы: базовый актор оружия, его снаряды, патроны, перезарядка, вспышка, отдача.
Ввод поступает через персонажа. Проверку слотов, подбор и экипировку выполняет `UAeliteWeaponInventoryComponent`.

В `/Game/Aelite/Weapons/Shotgun/` находятся `BP_Weapon_Shotgun` и `BP_ShotgunPellet`, в `/Game/Aelite/Weapons/VesperD12/` — `BP_Weapon_VesperD12`. В Training основной Pawn начинает без оружия и получает Vesper D12 на входе (1), DB-666 за вторыми воротами (5). У `BP_AeliteCharacter_LoadoutTest` доступны оба оружия и восемь демонстрационных слотов.

### 1.1 Vesper D12 и DB-666

Клипы меняй в **ABP_VesperD12** или **ABP_FirstPerson**. В AnimGraph открой [WeaponActions или WeaponMotion](Animation.md#дробовики-в-animbp). При настройке DB-666 сохрани **Apply Additive** и базовую позу **BaseMotion**. При настройке Vesper выбери полные позы.

Открой `/Game/Aelite/Weapons/VesperD12/BP_Weapon_VesperD12` или `/Game/Aelite/Weapons/Shotgun/BP_Weapon_Shotgun`. В **Class Defaults → Aelite → Ammo** у обоих дробовиков выбран `AmmoType = Shells`. Стартовые 24 патрона и предел 48 задаются в `BP_AeliteCharacter → AmmoPoolComponent → Pools`. Выбор слота не пополняет запас. Клавиша R на этих двух оружиях отключена.

- **Vesper D12** использует `bDrawDirectlyFromPool = true`. При первом подборе без расхода и пополнения HUD показывает 24/48. Тотем SHELLS увеличивает предел до 60. Каждый успешный выстрел уменьшает общий запас сразу. Магазина и перезарядки нет.
- **DB-666** использует `bDrawDirectlyFromPool = false`, `MagazineCapacity = 2`, `bMagazineReload = true`, `bAutoReload = true`, `bManualReloadAllowed = false`. На старте в стволах отдельно заряжены два патрона. HUD показывает 2/24. Выстрел опустошает стволы. При автоматическом переломе из Shells в магазин переходит до двух патронов. После первого полного цикла без других затрат получим 2/22.

| Слот и команда | Режим | Расход и результат |
|---|---|---|
| 1 · ЛКМ | `FireModes/BP_FM_VesperD12_Primary` | 1 патрон, 1 снаряд. Верхний и нижний стволы чередуются |
| 1 · ПКМ | `FireModes/BP_FM_VesperD12_Salvo` | 9 патронов, 9 снарядов. При остатке меньше 9 залп не запускается. Оставшиеся патроны доступны ЛКМ |
| 5 · ЛКМ | `FM_Shotgun_Primary` | 2 патрона, 20 дробин. Если в стволах один патрон, вылетит 10 дробин |

У Vesper оба режима используют `FireInterval = 0,48 с`. Для залпа задай `RoundsPerShot = 9` и `ProjectilesPerShot = 9`, выключи `bFireAllAvailableRounds` и `bScaleProjectilesByRoundsFired`. Расход и число снарядов задаются независимо. DB-666 может выстрелить уже заряженными патронами, даже если общий резерв пуст.

**Как отключить перезарядку.** Включи `bDrawDirectlyFromPool`, чтобы каждый выстрел списывал патроны из пула. Поля магазина и перезарядки скроются. При выключенном флаге оружие расходует заряженные патроны и пополняет магазин из того же пула. В этом режиме `bAutoReload` управляет автоматическим запуском, а `bMagazineReload` выбирает полную или поштучную перезарядку. [Подбор патронов](Pickups.md) пополняет только общий запас.

**Размер и положение Vesper.** В `/Game/Aelite/Weapons/VesperD12/FirstPerson/DA_FP_VesperD12` открой **View**. Уменьшение **View FOV** увеличивает оружие в кадре. Текущее значение — 71,5°. **View Height Offset** поднимает руки и дробовик вместе на 3 см. Поле зрения игровой камеры и направление выстрела сохраняются. Проверь видимость цели при ходьбе, залпе и у стены. [Синхронизация шагов](Animation.md#шаги-и-кулаки-в-training).

**Импульс Vesper.** В режиме открой **Shot Burst Class** и соответствующий `FX/BP_Burst_VesperD12_Primary` или `FX/BP_Burst_VesperD12_Salvo`. Параметры `CameraKick`, `FovKick` и `KickDuration` управляют визуальной отдачей при выстреле. При столкновении нет второго импульса. Хитмаркер зависит от нанесённого урона.

### Геймпад и первое отображение

RT/R2 вызывает `Fire`. LT/L2 вызывает `MeatHook` через обычную обработку дополнительного действия. Если заданы `Alternate Fire Mode` и действительная `Alternate Hook Key`, геймпад использует этот режим, а для клавиатуры и мыши проверяется конкретная клавиша. В Training это залп Vesper за 9 Shells или крюк DB-666. Дополнительного прицеливания нет.

При первом подборе инвентарь проверяет, что после загрузки FP-профиля в руках осталось то же оружие. До перехода к анимации видны кулаки. Порядок показа описан в [Animation.md](Animation.md).

## 2. Карта классов

| Класс | Роль |
|---|---|
| `AAeliteWeaponBase` | Патроны, экипировка, общие таймеры, подтверждение выстрела и представление |
| `UAeliteWeaponFireMode` | Контракт выполнения выстрела и общие поля режимов. `Weapons/FireModes/AeliteWeaponFireModeBase.h/.cpp` |
| `UAeliteProjectileFireMode` | Создаёт физические снаряды. `Weapons/FireModes/AeliteProjectileFireMode.h/.cpp` |
| `UAeliteHitscanFireMode` | Трассировка, мгновенный урон, эффект и декаль. `Weapons/FireModes/AeliteHitscanFireMode.h/.cpp` |
| `AAeliteProjectile` | Физическая дробина: полёт, попадание, урон, звук/декаль/эффект (`CheckForErrors` в R49) |
| `BP_Weapon_VesperD12` | Два снарядных режима с прямым расходом Shells. Настраиваются в `VesperD12/FireModes/` |
| `AAeliteWeaponPickup` | Подбираемое оружие в мире |
| `UWeaponSwayDataAsset` | `SwayProfile` оружия (`DA_Sway_*`) |
| `UFPAnimationSet` | `AnimationSet` оружия (`DA_FP_*`), soft-ссылка |
| `AAeliteShotBurst` | Вспышки, свет, искры, басовый звук и импульс камеры на один выстрел |
| `UAeliteDecalSubsystem` | Пул следов попаданий (hitscan кладёт декали сюда) |

Настройки рига, клипов и sway описаны в [Animation.md](Animation.md).

## 3. Как это работает

**Выстрел** — `AAeliteWeaponBase::TryFire()` для основного режима или `TryAlternateFire()` для альтернативного. WeaponBase проверяет состояние оружия и вызывает `ExecuteShot` выбранного режима. При подтверждении WeaponBase расходует патроны, обновляет кулдаун и отправляет прежние события.

1. Проверь экипировку, живого владельца, `bTestPlaceholder`, время следующего выстрела и наличие выбранного режима. Для Projectile нужен `ProjectileClass`.
2. `RoundsPerShot` задаёт расход. При `bFireAllAvailableRounds` достаточно одного патрона, расход ограничен значением `RoundsPerShot`. При нехватке срабатывает `OnDryFire`. Для автоперезарядки нужен резерв.
3. Луч прицела определяет направление. Старт снаряда зависит от `bUseAimOriginForProjectiles`. Для визуальных эффектов используется дуло.
4. Projectile создаёт снаряды, число которых задаёт `ProjectilesPerShot`. Флаг `bScaleProjectilesByRoundsFired` умножает его на фактический расход до предела 64. Для подтверждения достаточно одного созданного снаряда.
5. Hitscan проводит заданное число лучей по `ECC_Visibility` и засчитывает выстрел даже при промахе. Для физических дробин проверь ответы на Pawn, WorldStatic и PhysicsBody.
6. После подтверждения WeaponBase списывает патроны один раз и рассчитывает `NextFireTime`.
7. Режим с `ShotBurstClass` запускает один эффект на весь залп. Иначе используется `Character->ApplyWeaponCameraKick(CameraKickPitch, ±CameraKickYaw)`.
8. Звук, эффект дула, динамический свет, `OnAmmoChanged`, `OnFired`.
9. В режиме магазина оружие начинает перезарядку при нулевом остатке, наличии резерва и включённом `bAutoReload`.

**Перезарядка.** При `bMagazineReload` одна операция пополняет магазин на доступное число патронов. При поштучной перезарядке `ReloadStartDelay` задаёт начальную задержку, `ShellInsertTime` — интервал досылки. Ручная команда R зависит от `bManualReloadAllowed`. Для синхронизации с анимацией см. **Момент выстрела и пополнения магазина**.

**Урон** идёт по стандартному пайплайну Unreal (`ApplyDamage` / `ApplyPointDamage`) в `UAeliteHealthComponent` цели.

## 4. Параметры и где их менять

В Class Defaults оружия назначь обязательный **Primary Fire Mode** и при необходимости **Alternate Fire Mode**. Пустой основной режим оставляет оружие без основного выстрела. Баллистику, урон и стоимость меняй в Class Defaults самого режима.

| Категория | Параметры |
|---|---|
| `Aelite\|Fire Modes` | `PrimaryFireMode`, `AlternateFireMode` — классы исполнителей |
| Оружие | `WeaponName`, `bSupportsMeatHook`, `bTestPlaceholder`, `FireInterval`, `bUseAimOriginForProjectiles` |
| Оба режима | `RoundsPerShot`, `ProjectilesPerShot`, `bFireAllAvailableRounds`, `bScaleProjectilesByRoundsFired`, `Damage`, `AimRange`, `SpreadHalfAngle` |
| Projectile | `ProjectileClass`, `ProjectileSpeed`, `ProjectileLifetime`, `ShotBurstClass`, `bEvenSpread` |
| `Aelite\|Ammo` | `AmmoType`, `bDrawDirectlyFromPool`, `CustomAmmoType` для Custom, `MagazineCapacity` для магазинного оружия, `bMagazineReload`, `bAutoReload`, `bManualReloadAllowed`, `ReloadStartDelay`, `ShellInsertTime` |
| `Aelite\|Recoil` | `CameraKickPitch`, `CameraKickYaw`, `MultiBarrelKickMultiplier` |
| Эффекты | `MuzzleEffect` на оружии, `ShotEffect` на режиме, `ImpactEffect` и `ImpactDecal` у Hitscan |
| `Aelite\|Effects\|MuzzleLight` | вспышка: цвет, яркость, радиус, длительность, смещение |
| `Aelite\|Audio` | `FireSound`, `PumpSound`, `ReloadSound`, `DrySound` |
| `Aelite\|Sway` / `Aelite\|Animation` | `SwayProfile`, `AnimationSet` |

У Projectile скорость и срок жизни задаёт режим. **Use Projectile Movement Speed** оставляет Initial Speed и Max Speed компонента снаряда. **Use Projectile Life Span** берёт Initial Life Span его Blueprint, где 0 отключает таймер. Выбор этих двух источников независим.

Снаряд (`BP_ShotgunPellet`, родитель `AAeliteProjectile`, категория `Aelite|Impact`): `ImpactSound`, `ImpactSoundConcurrency`, `ImpactDecalMaterial`, громкость/питч, декаль (размер, глубина, смещение), эффект попадания. `PelletVisual` → Static Mesh и Materials настраиваются в Components. После C базовый снаряд предоставляет простую форму из Engine, а звуки и материалы находятся в BP.

`WeaponMesh` → Static Mesh и Materials настраиваются в BP оружия, четыре звука — в `Aelite|Audio`. Для Vesper проверь также звук в каждом режиме стрельбы. У девяти сохранённых `BP_WeaponPlaceholder_*` отсутствуют унаследованные звуки стрельбы и перезарядки; при превращении заглушки в оружие назначь собственные звуки.

### Момент выстрела и пополнения магазина

Выстрел и перезарядка по умолчанию сохраняют прежние тайминги. Для отдельного Blueprint можно включить **Fire On Notify** и назначить **Fire Action Montage** с маркером `Fire` или включить **Reload On Notify** и назначить **Reload Action Montage** с маркером `InsertRound`. Слот Montage должен быть подключён в AnimBP активного FP-меша.

Один маркер вызывает один выстрел либо одну операцию перезарядки. При магазинной перезарядке маркер заполняет магазин, при поштучной вставляет один патрон. Следующая поштучная вставка запускается после завершения предыдущего Montage. Если анимация отсутствует или не запускается, оружие использует обычный путь. Успешный запуск без маркера завершает ожидание без расхода или переноса патронов. Для анимационного выстрела по маркеру `FPShot` и `FPSmoke` срабатывают после подтверждённого выстрела, поэтому их нужно ставить после `Fire`. Смена оружия, смерть и команда Blueprint **Cancel Montage Action** отменяют ожидающее действие. [Игровые маркеры](Animation.md#игровые-маркеры-и-окна-montage)

## 5. Гайды: «Как сделать …»

### 5.1 Назначить Projectile и Hitscan

1. Создай Blueprint от `AeliteProjectileFireMode` или `AeliteHitscanFireMode` через **All Classes**. В Class Defaults настрой **Rounds Per Shot**, **Damage**, **Aim Range** и **Spread Half Angle**.
2. В Projectile назначь **Projectile Class** от `AeliteProjectile`, скорость и время жизни. В Hitscan назначь **Impact Effect** и **Impact Decal**. Для каждого режима укажи **Projectiles Per Shot**. Для последнего неполного залпа разреши **Fire All Available Rounds**.
3. В Blueprint оружия от `AeliteWeaponBase` назначь этот класс в **Primary Fire Mode**. Для второго режима назначь класс в **Alternate Fire Mode** и вызови **Try Alternate Fire** в своём Blueprint. Оба режима используют один источник боеприпасов и общий `FireInterval`. У Vesper ввод второго режима уже подключён через `AlternateHookKey`.
4. В **Aelite → Ammo** выбери общий `AmmoType` (по умолчанию Shells) и способ расхода. При прямом списании включи **Draw Directly From Pool**. Для магазинного оружия оставь флаг выключенным и настрой **Magazine Capacity** и перезарядку. Назначь `WeaponMesh`, `SwayProfile` или `AnimationSet`, затем подключи оружие в [слот](Player.md#61-добавить-оружие-в-слот) или пикап.

### 5.2 Представление режима

- **Muzzle Socket** ищется на `WeaponMesh`, затем на активном FP-меше. Резервная точка — `Muzzle`. С включённым **Use Aim Origin for Projectiles** снаряд стартует в 12 см перед началом игрового луча, при препятствии на этом отрезке — в начале луча. Вспышка остаётся у дула.
- **Shot Montage** в режиме переопределяет оружейный **Fire Action Montage** при включённом **Fire On Notify**. В этом случае нужен маркер `Fire`. Без **Fire On Notify** Montage режима используется для представления уже выполненного выстрела.
- **Shot Sound** и **Shot Effect** берут на себя звук выстрела и вспышку. При пустых полях действуют прежние назначения оружия и FP-профиля. Для Montage с выстрелом по Notify ставь косметические `FPShot` после игрового маркера.
- Для DB-666 в `FM_Shotgun_Primary` укажи `RoundsPerShot = 2`, `ProjectilesPerShot = 10`, включи оба флага для расхода остатка и масштабирования. Два патрона дают 20 дробин, один даёт 10. Урон дробины 16, оглушение 15, полуугол 4°, скорость 7000 см/с, срок жизни 1,5 с.

- **Use Muzzle Light Component Settings** использует яркость, цвет и радиусы из **Components → Muzzle Flash Light**. С выключенным переключателем используются прежние поля оружия. Длительность и смещение вспышки задаются на оружии в обоих режимах.

Для нового поведения в C++ наследуйся от `UAeliteWeaponFireMode` и реализуй `ExecuteShot`. При необходимости добавь проверку конфигурации в `CanExecute`. Исполнитель возвращает результат и число созданных снарядов. Расход патронов, кулдаун, перезарядка и события остаются в WeaponBase.

### 5.3 Разрешить MeatHook с этим оружием
`bSupportsMeatHook = true`.

### 5.4 Подписаться на патроны/выстрелы (HUD, звук, UI)
Делегаты оружия: `OnAmmoChanged(Magazine, Reserve, Reloading)`, `OnFired`, `OnImpact(Hit, Damaged, Killed)`.

### 5.5 Дополнительный эффект при попадании в Blueprint
Переопредели BP-событие `OnProjectileImpact(Hit)` (только косметика; урон считает снаряд).

## 6. Связи с другими системами

| Система | Как связана |
|---|---|
| `AAeliteCharacter` | `Equip`, `TryFire`, отдача (`ApplyWeaponCameraKick`), игровая позиция и направление прицеливания, подбор (`PickupWeapon`) |
| `UAeliteHealthComponent` | Получает урон от дробин и hitscan |
| `UAeliteAmmoPickupEffect` | Через `AddAmmo` пополняет ровно один пул по `Payload.AmmoType` и при необходимости `Payload.CustomAmmoType`. Подбор доступен до получения оружия |
| `UWeaponSwayComponent` | Читает `SwayProfile`; `OnPump` для анимации |
| `AAeliteShotBurst` | Запускает один экземпляр Niagara (`NS_VesperD12_Primary` / `NS_VesperD12_Salvo` с проектным `M_VD12_Pulse` через `MI_NS_VesperD12_*_Ring`, мешами вспышки `SM_Flash`/`SM_AltFlash` и направленными искрами). Старые процедурные компоненты создаются лениво только при пустом `BurstNiagaraSystem`. `SampleKick` владеет только гладкой огибающей отдачи рук/камеры и единым FOV-импульсом; высокочастотная тряска камеры задаётся исключительно в `CS_VesperD12_Primary` / `CS_VesperD12_Salvo` (`FOV.Amplitude = 0`). `ClearFeedback` останавливает только отслеживаемые экземпляры тряски оружия. |
| `UAeliteDecalSubsystem` | Принимает декали hitscan |

## 7. Грабли и наблюдения

Дробина и вражеский Bolt используют ProjectileMovement со sweep, проверку повторного попадания и собственный срок жизни. У дробины есть индивидуальные попадания по Pawn и PhysicsBody, фильтры владельца и стрелка, события оружия, декали, звук и эффект. Bolt блокируется об WorldStatic/Pawn, наносит урон только игроку и уничтожается при попадании. Эти классы сохраняют отдельные контракты. Общая механика движения уже предоставляется Unreal Engine.

- Единственный источник запаса — `AmmoPoolComponent → Pools` на персонаже. Для изменения стартового запаса и предела правь `CurrentAmmo` и `MaxAmmo` в нужной записи. Оружие хранит только патроны, уже заряженные в магазин.
- Для общего запаса выбери одинаковый `AmmoType` на оружии и пикапе. Старт и предел стандартных пулов составляют Shells 24/48, Bullets 120/240, Rockets 8/16 и Cells 60/120. При `bDrawDirectlyFromPool` выстрел расходует пул напрямую.
- Для Custom сверь `CustomAmmoType` оружия и пикапа с `CustomAmmoName` пула. При выключенном `bAutoCreateMissingPool` создай запись в пуле заранее. Если автосоздание включено, снимок сессии восстанавливает и динамические пулы, в том числе с нулевым остатком. [Подбор](Pickups.md).
- При восстановлении боезапаса в рамках сессии учитывается число заряженных патронов в каждом слоте. Смена слота или возрождение с пустой DB-666 не должны создавать дополнительные патроны. [Условия восстановления](Player.md).

## 8. Если что-то не работает

| Симптом | Проверь |
|---|---|
| Оружие не стреляет | Для Projectile назначен `ProjectileClass`, `bTestPlaceholder` выключен, хватает патронов на выбранный режим и прошёл `FireInterval`. Если включён **Fire On Notify**, проверь маркер `Fire` |
| Нет урона по цели | У цели есть `UAeliteHealthComponent`; коллизия дробины и цели |
| Не перезаряжается | Сверь `bAutoReload`, `bManualReloadAllowed`, запас выбранного типа и `bDrawDirectlyFromPool`. При `bReloadOnNotify` проверь `InsertRound` |
| Крюк не работает с этой пушкой | `bSupportsMeatHook` |
| Нет следов попаданий | Для Hitscan проверь `ImpactDecal`, поверхность и бюджет декалей. Для снаряда проверь `ImpactDecalMaterial` |
| Валидация жалуется на монтаж | Сверь `FireActionMontage` у оружия и `ShotMontage` режима. Map Check проверяет первое поле, исполняемый режим может переопределять его |

## 9. Проверка нового режима

Вызови `ValidateFireModeSetup` с `bAlternate = false` для основного режима. При отрицательном результате прочитай `Problem`. Повтори для назначенного второго режима с `bAlternate = true`. На пробной карте сравни полный магазин, последний патрон, пустой магазин, промах и выстрел у стены. Для Notify отдельно проверь прерывание до и после маркера.

## 10. Вспышка Niagara и единый свет выстрела (Unreal-First)

- Плагин `Niagara` включён в `Aelite.uproject` и подключён в `Aelite.Build.cs`.
- В `BP_Burst_VesperD12_Primary` / `BP_Burst_VesperD12_Salvo` (наследники `AAeliteShotBurst`, вкладка `Class Defaults → Aelite | Burst | Visual`) реально подключены созданные и скомпилированные ассеты **`NS_VesperD12_Primary`** (3 эмиттера) и **`NS_VesperD12_Salvo`** (4 эмиттера) в поле **`Burst Niagara System`**. Они запускаются через `UNiagaraFunctionLibrary::SpawnSystemAttached` (`ENCPoolMethod::AutoRelease`) на дульных сокетах (`FirstMuzzle` / `SecondMuzzle`), заменяя процедурные `Flash`, `Pair`, `Disc` и цикл `Sparks` ISM.
- **Штатный CameraShakeBase (`WaveOscillator`):** на `UAeliteWeaponFireMode` добавлены `FireCameraShakeClass` и `MultiBarrelCameraShakeClass`. Реально подключены:
  - `BP_FM_VesperD12_Primary` → `CS_VesperD12_Primary` (dur=0.16, rot=1.45, fov=0.90)
  - `BP_FM_VesperD12_Salvo` → `CS_VesperD12_Salvo` (dur=0.26, rot=2.80, fov=1.90)
  - `FM_Shotgun_Primary` → `CS_DB666_Fire` (single, dur=0.18) и `CS_DB666_DoubleFire` (multi, dur=0.24)
  При наличии ассета встроенная синусоида подавляется (`SetSuppressNextLegacyShake(true)`), исключая двойную тряску.
- **Один дульный свет:** `AAeliteWeaponBase::PlayShotPresentation` проверяет `PresentationMode->HasBurstFlashLight()` и отключает собственный `MuzzleFlashLight`, если `ShotBurst` уже управляет светом (`FlashLumens > 0`). На `BP_Burst_VesperD12_Primary` (14 lm) и `BP_Burst_VesperD12_Salvo` (22 lm) это устраняет двойную вспышку света.
- **Подтверждённый урон:** `FAeliteCombatDamageLibrary::ApplyPointHit` проверяет фактическое снятие HP и брони (исключает утечку старого `LastDamageContext` при отклонённом/нулевом уроне), различает отсутствие `UAeliteHealthComponent` (доверяет возврату `UGameplayStatics::ApplyPointDamage`) и уничтожение компонента смертельным ударом. Хитмаркер реагирует только на подтверждённый урон.
