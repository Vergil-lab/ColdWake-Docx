# Player — игрок (`AAeliteCharacter`)

> **R52.** Настройки героя ищи в `BP_AeliteCharacter` и его компонентах. Для пошаговой проверки движения, инвентаря, прогрессии и камеры открой [руководство](manual/guide-01.md).

## 1. Назначение

`AAeliteCharacter` связывает ввод, движение, камеру и события героя. Дэш, крюк, подъём, удары, добивания, инвентарь, боезапас и прогрессия имеют собственные компоненты. За паузу, замедление и курсор отвечает `AAelitePlayerController`.

## 2. Карта классов

| Класс | Роль |
|---|---|
| `AAeliteCharacter` | Игрок (этот документ) |
| `UAeliteHealthComponent` | HP и броня. В `BP_AeliteCharacter` старт и максимумы 100 и 50 соответственно |
| `UAeliteFootstepComponent` | На земле синхронизирует звук шага с циклом ходьбы оружия. Без клипа ходьбы измеряет пройденный путь. В Movement Audio назначь Dash Sound и Double Jump Sound. Они звучат только при успешном рывке и втором прыжке локального игрока. См. [Audio.md](Audio.md) и [Animation.md](Animation.md) |
| `UWeaponSwayComponent` | Движение оружия и кулаков. Задерживает показ меша до готовности первого кадра |
| `UAeliteMantleHandsComponent` | Отдельный вид рук Arden при подъёме. У `MantleHands` выбери **Mantle Anim Class**. Клип и цели кистей задаёт [ABP_Mantle](Animation.md#первый-кадр-и-руки-на-уступе) |
| `AAeliteWeaponBase` | Оружие, которое игрок держит (`EquippedWeapon`, `OwnedWeapons`) |
| `AAeliteWeaponTestHUD` | Подписывается на делегаты игрока |
| `AAeliteGameModeBase` | Вызывает респавн. Нативный Pawn используется как резервный, `BP_AeliteGameMode` задаёт игровой Pawn |
| `FAeliteWeaponSlotStub` | Структура в `Player/AeliteWeaponSlotStub.h/.cpp` для настройки слота оружия (`SlotName`, `WeaponAsset`, `PreviewMeshAsset`, `bAvailableAtStart`) |

## 3. Как это работает

- **Подключение:** `BP_AeliteCharacter` (наследник). Параметры — в его Class Defaults.
- **Actor Tick выключен в покое** (`bStartWithTickEnabled = false`) и включается на время MeatHook, активного Mantle, компенсации отдачи и тряски камеры. Зондирование уступов в воздухе при движении вперёд работает по таймеру `MantleProbeTimer`. `CharacterMovement` продолжает собственное обновление независимо от Actor Tick.
- **Ввод:** привязывается в `SetupPlayerInputComponent` (действия из `Config/DefaultInput.ini`).
- **Урон игроку:** стандартный `OnTakeAnyDamage` доставляет урон в компонент, броня поглощает его первой. См. [Health.md](Health.md).
- **Оружие:** Character передаёт выстрел экземпляру из `GetEquippedWeapon()`. Инвентарь создаёт и экипирует оружие. Настройки слотов доступны в `WeaponSlots`, созданные экземпляры — в `OwnedWeapons`.
- **MeatHook:** `CanUseMeatHook()` = экипировано оружие с `bSupportsMeatHook = true`. `TryStartMeatHook` не запускается, если игрок мёртв, лезет на уступ, крюк уже активен или идёт перезарядка крюка. Цель ищется конусом (`MeatHookConeDegrees`), дальностью (`MeatHookRange`), с проверкой видимости и необязательным тегом `MeatHookTargetTag`.
- **Пауза и замедление:** команды Character делегируют управление Tab и Q в `AAelitePlayerController`. Скорость колеса по-прежнему задаёт `BP_AeliteCharacter.WeaponWheelTimeDilation`.

## 4. Параметры и где их менять

Настройки актёра в таблице находятся в `BP_AeliteCharacter` → Class Defaults. Настройки движения компонента доступны при выборе CharacterMovement в Components. Для размещённого экземпляра проверь его переопределения в Details.

| Категория в Details | Что внутри |
|---|---|
| Движение персонажа | `AirJumpZVelocity` для прыжка в воздухе |
| CharacterMovement | `Max Walk Speed`, `Max Acceleration`, `Braking Deceleration Walking`, `Air Control`, `Jump Z Velocity` |
| Character | `Jump Max Count` |
| `Aelite\|Dash` | `MaxDashCharges`, `DashSpeed`, `DashDuration`, `DashRechargeTime`, `bAllowAirDash` |
| `Aelite\|MeatHook` | дальность, конус, скорости, кулдаун, длительность, сокет и цепь (меш, толщина) |
| `Aelite\|Parkour` | `bEnableMantle`, дистанции/высоты, ~15 тонких параметров зондирования |
| `Aelite\|Weapon` | `StartingWeaponAsset`, `StartingWeaponSlot`, `bStartUnarmed`, `WeaponSlots`, `WeaponWheelTimeDilation`, `DuplicatePickupAmmo` |
| `Aelite\|Melee` | урон, дальность, кулдаун, меш и анимации рук боксёра |
| `Aelite\|Recoil` | автокомпенсация отдачи |
| `Aelite\|CameraShake` | 6-осевая тряска при стрельбе |
| `Aelite\|Camera` | `MouseSensitivity`, `Use First Person Camera for Combat Aim` |

### Стартовые значения и временная скорость

В `BP_AeliteCharacter` выбери **Components → CharacterMovement**. На земле **Max Walk Speed** равен 800 см/с, в нативном классе — 900 см/с. **Jump Z Velocity** равен 500 см/с. В **Class Defaults** проверь **Jump Max Count** 2 и **Air Jump Z Velocity** 560 см/с.

Для временного эффекта сохрани действующий `MaxWalkSpeed`, примени новое значение через **Set Max Walk Speed** и после эффекта восстанови скорость с учётом активных улучшений.

## 5. Распределение механик

| Этап | Владелец | Реализация и совместимость |
|---|---|---|
| 1 — выполнен R3.1 | `UAeliteDashComponent` | Рывок, состояние, заряды и таймеры. Настройки и Blueprint API остаются на Character |
| 2 — выполнен R3.2 | `UAeliteCameraFeedbackComponent` | Камерная отдача, автокомпенсация и shake. Параметры, вызовы и `CalcCamera` остаются на Character |
| 3 — выполнен R10.1 | `UAeliteMeleeComponent` | Кулдаун, попадание кулаком и урон. Настройки, анимация рук, `PerformMeleePunch` и `OnMeleeHit` остаются на Character |
| 4 — выполнен R3.3 | `UAeliteMeatHookComponent` | Поиск цели, притяжение, управление цепью, подписка на смерть цели и кулдаун. Настройки, меш цепи и Blueprint API остаются на Character |
| 5 — выполнен R3.3 | `UAeliteMantleComponent` | Зондирование уступа, таймер в воздухе, интерполяция подъёма и выход на уступ. Настройки и Blueprint API остаются на Character |
| 6 — выполнен R3.4 | `UAeliteWeaponInventoryComponent` | Доступность десяти слотов, подбор, создание, экипировка и уничтожение оружия, пополнение патронов. Параметры, события и `OwnedWeapons` доступны на Character |
| 7 — выполнен R2 | `AAelitePlayerController` | Меню Tab, колесо Q, пауза, замедление и захват ввода. Character сохраняет Blueprint-команды и делегаты |
| — | Удалено (шаг 1) | `ShieldComponent`, `ShieldEmitter`, `HandleShieldChanged`, `GuardPressed/Released`, `PulsePressed`, `SecondaryWeaponClass`, `GetShieldComponent`. Удалён `UAeliteShieldComponent` |

Character хранит камеру, руки, `WeaponPivot`, компоненты sway и здоровья и публичное состояние игрока. Смерть обрабатывается через событие HealthComponent, респавн выполняет GameMode.

### Дэш после R3.1

`AAeliteCharacter` создаёт `DashComponent` автоматически. Компонент выполняет рывок через `CharacterMovement`, хранит заряды и обслуживает два таймера. Actor Tick для него не требуется.

Скорость, длительность, число зарядов, восстановление и разрешение дэша в воздухе по-прежнему редактируются в **BP_AeliteCharacter → Class Defaults → Aelite / Dash** или в **Details** экземпляра. Компонент читает действующие значения владельца. Существующие Blueprint-переопределения сохраняются в тех же свойствах. Дополнительный компонент или копирование параметров вручную не требуются.

Blueprint и HUD продолжают вызывать `TryDash`, `GetDashCharges`, `GetMaxDashCharges` и `IsDashing` на персонаже и подписываться на `OnDashChargesChanged`. Событие sway вызывается при запуске рывка. Успешный зацеп MeatHook или старт Mantle отменяет таймер активного рывка и его отложенный импульс, если CharacterMovement ещё не применил его. Уже набранная скорость при зацепе остаётся начальной скоростью для расчёта притяжения. Потраченный заряд восстанавливается по прежнему таймеру. Смерть и завершение игры останавливают оба таймера.

### Камерная отдача и shake после R3.2

`AAeliteCharacter` создаёт `CameraFeedbackComponent` автоматически. Компонент хранит состояние отдачи и shake. При выстреле он применяет отдачу к углу прицеливания. Ручное движение мыши вниз уменьшает ожидаемую компенсацию, как раньше. Компонент рассчитывает shake и компенсацию перед обработкой Mantle и MeatHook в существующем Actor Tick. Своего Tick у него нет.

`AAeliteCharacter::CalcCamera` вызывает `Super::CalcCamera`, затем добавляет локальное смещение и поворот shake к результату вида. Сам shake не двигает актор и не меняет ControlRotation. У оружия сохраняется вызов `ApplyWeaponCameraKick`, в Blueprint — `TriggerFireCameraShake`.

Существующие параметры и переопределения остаются в **BP_AeliteCharacter → Class Defaults → Aelite / Recoil** и **Aelite / Camera Shake**. Для размещённого экземпляра используй его Details. Компонент читает текущие значения Character. Свет вспышки и настройки силы отдачи конкретного оружия остаются на оружии.

### MeatHook и Mantle после R3.3

**MeatHook.** `MeatHookComponent` выбирает живую цель, проверяет прямую видимость и рассчитывает притяжение и отцепление. Поиск выполняется при запуске. При смерти цели компонент отписывается от её события, скрывает цепь и завершает крюк. Кулдаун уже действует к моменту события отцепления. Настройки остаются в **Aelite / MeatHook**, а исходный `MeatHookChain` остаётся в **Components** персонажа, включая меш и материалы. Разрешение крюка по-прежнему задаёт экипированное оружие.

**Mantle.** `MantleComponent` проверяет уступ и свободное место для капсулы, управляет подъёмом и завершает его переходом в Walking. Автопроверка запускается по таймеру при падении и достаточном вводе вперёд. Смена режима движения, успешный зацеп крюка и смерть пересчитывают или останавливают таймер. Настройки остаются в **Aelite / Parkour**. На старте подъёма `MantleHands` отдельно проверяет опору под каждой рукой. Изменение **Left Hand** и **Right Hand** в `ABP_Mantle` влияет только на позу.

Character сохраняет публичные команды, чтение состояния и Blueprint-события обеих механик. Общий Actor Tick обновляет камерные эффекты, затем активный Mantle или MeatHook. У новых компонентов нет собственного Tick. При освобождении крюка или завершении подъёма Character пересчитывает необходимость общего Tick.

### Кулаки и игровое прицеливание

`UAeliteMeleeComponent` создаётся персонажем автоматически и работает без Tick. Сфера попадания, кулдаун и урон принадлежат компоненту. В **Boxer Anim Class** персонажа укажи `ABP_Boxer`. В [автомате Boxer](Animation.md#boxer) редактируй стойку, движение, клипы обоих ударов и переходы обратно.

Оружие, кулаки и поиск цели MeatHook читают позицию через `TryGetCombatAimOrigin`, а направление через `GetCombatAimDirection`. **Use First Person Camera for Combat Aim** включён по умолчанию. В этом режиме луч начинается в позиции FP-камеры; если камера отсутствует или флаг выключен, берётся `GetPawnViewLocation` (высота глаз Pawn, поле **Base Eye Height**). У управляемого Pawn направление всегда задаёт **Control Rotation** с учётом отдачи. Без контроллера используются направление FP-камеры в совместимом режиме, затем направление актёра.

`CalcCamera`, FOV, смещения камеры, Spring Arm и вид рук и тела настраиваются для представления. При независимом прицеле они не задают игровой луч. Визуальная цепь крепится к сокету FP-меша или FP-камере, а без этих точек скрывается. Оружие сохраняет выравнивание по рукам, если они есть. Без рук оно крепится к `WeaponPivot` или корню Pawn. Дульный срез по-прежнему задаёт начальную позицию физического снаряда с поправкой на препятствия.

### Инвентарь и загрузка профиля

Инвентарь отменяет незавершённый запрос при очистке. После загрузки FP-профиля он сверяет активное оружие и обновляет вид через `RefreshView`. Повторного `OnWeaponChanged` при этом ждать не следует.

`AAeliteCharacter` создаёт `WeaponInventoryComponent` автоматически. Компонент определяет доступность слотов, находит слот подбираемого оружия, создаёт экземпляр по первому выбору, управляет экипировкой и очищает инвентарь при смерти или завершении игры. Убранное оружие сохраняет заряженные патроны. При повторном подборе компонент направляет `DuplicatePickupAmmo` в пул этого оружия.

Настройки десяти слотов, стартового оружия, бокса и дубликатов остаются в **BP_AeliteCharacter → Class Defaults → Aelite / Weapon**. `OwnedWeapons` остаётся доступным в Blueprint свойством только для чтения. Это исходный массив экземпляров, которым управляет компонент. `OnInventoryChanged`, `OnWeaponChanged` и существующие функции Character доступны по прежним именам. Бокс, ручной ввод, колесо и запросы FP-анимаций сохраняют своих владельцев и прежний порядок вызовов. Мягкие ссылки разрешаются по действующим правилам E.

У кулаков по умолчанию удар выполняется сразу. Для привязки попадания к анимации открой **Components → MeleeComponent**, выбери режим и назначь **Hit Montage** для совместимого скелета. В режиме Animation Blueprint монтаж с подходящим скелетом использует AnimatedView, иначе проверь основной Mesh персонажа. Смена оружия и смерть отменяют ожидающее действие и закрывают активное окно. [Игровые маркеры](Animation.md#игровые-маркеры-и-окна-montage)

Там же в **`Aelite|Melee|Impact`** (без `Tick` и без правки кода) настраиваются отдача и импакт кулаков:
- `bEnableMeleeCameraFeedback`, `bAlternateDirectionalKick` — включение направленной отдачи камеры (влево/вправо по руке, применяется только в `CalcCamera` view-space без сдвига `ControlRotation`).
- `MeleeSwingShakeMultiplier` (`0.45`), `MeleeHitShakeMultiplier` (`1.65`) — сила тряски на замах и попадание.
- `MeleeSwingKickPitch/Yaw/Roll` (`0.45 / 0.90 / 1.45`) и `MeleeHitKickPitch/Yaw/Roll` (`-1.65 / 1.90 / 2.85`), `MeleeRollDuration` (`0.18 с`) — импульсный наклон/поворот камеры.
- `MeleeHitStopDuration` (`0.045 с`) — безопасный локальный hit-stop только на `AnimatedView->GlobalAnimRateScale` (`0.08`), не затрагивает глобальный `TimeDilation`.
- `MeleeHitKnockback` (`420 см/с`) — физический импульс врагу / `PrimitiveComponent`.
- `MeleeSwingSound` звучит при замахе. `MeleeHitSound` и `MeleeHitEffect` относятся к контакту.

В **`Components → FinisherComponent → Aelite|Finisher|Animations`** настраивается массив **`GloryKillAnimations`** (`FAeliteFinisherAnimEntry`: `Montage` или `Sequence`, `Duration`, `ImpactNormalizedTime`, `CameraKickPYR`, `CameraShakeMultiplier`, `HitStopDuration`, `VictimLaunchImpulse`, `Sound`, `DebugName`). Поддерживаются цикл/случайный выбор (`bCycleGloryKills`) и безопасный предпросмотр без оглушённого врага (`PlayTestGloryKillByIndex`). После завершения, отмены или `EndPlay` компонент автоматически восстанавливает экипированное оружие (`OnWeaponChanged`) или стойку бокса (`EnterBoxingStance`).

## Управление вводом панелей

`AAeliteGameModeBase` назначает `AAelitePlayerController` как **Player Controller Class** по умолчанию. При создании собственного GameMode выбирай этот класс или его Blueprint-наследника. Клавиши настраиваются в `Project Settings > Input`, а `WeaponWheelTimeDilation` остаётся в Class Defaults персонажа. Pawn регистрирует прежние привязки и передаёт команды панелей контроллеру. Владение оружием, выбор слота, движение и боевые действия остаются у Pawn.

Контроллер хранит вкладку Tab и наведённый слот Q, задаёт режим курсора и восстанавливает своё замедление при закрытии колеса. При открытии Tab активное колесо закрывается без выбора. При смерти закрываются панели и курсор получает экран респавна. При освобождении Pawn или завершении контроллера очистка сбрасывает временное состояние ввода, паузы и замедления.

## 6. Гайды

### 6.1 Добавить оружие в слот
Для тестового старта в `BP_AeliteCharacter_LoadoutTest` выбери **Class Defaults → Weapon Slots**. В тестовой копии задай **Weapon Asset** классом оружия, **Slot Name** подписью и **Preview Mesh Asset** моделью превью. **Available At Start** разрешает выбрать слот сразу после появления.

Индексы 0–9 соответствуют клавишам 1–9 и 0. Клавиша 1 выбирает Vesper D12 (индекс 0), клавиша 5 — DB-666 (индекс 4). Vesper расходует Shells при выстреле, DB-666 пополняет из того же пула свой магазин на два патрона. Только в варианте LoadoutTest восемь записей с `bTestPlaceholder` служат для проверки отображения. Второй слот `SLOT 02` — визуальная заглушка. [Отображение в меню](UI.md).

`BP_AeliteCharacter` находится в `/Game/Aelite/Player/`, `BP_AeliteGameMode` — в `/Game/Aelite/Core/`.

### 6.2 Дать оружие в мире
У `BP_WeaponPickup_Base` задай `WeaponClass` и желаемый `WeaponSlotIndex` от 0 до 9. Если слот зарезервирован под другой класс, проверь итоговый выбор инвентаря. Дубликат пополняет только пул, указанный на оружии, на `DuplicatePickupAmmo` (по умолчанию 12) в пределах вместимости.

### 6.3 Реакция на события в Blueprint/UI
Подпишись на делегат персонажа: `OnWeaponChanged`, `OnDashChargesChanged`, `OnMeatHookStateChanged`, `OnMantleStarted`, `OnMantleFinished`, `OnMeleeHit`, `OnInventoryChanged`, `OnTacticalMenuChanged`, `OnWeaponWheelChanged`.

### 6.4 Разрешить MeatHook для другого оружия
В BP оружия: `Aelite|Weapon` → `bSupportsMeatHook = true`.

### 6.5 Старт без оружия (боксёр)
При `bStartUnarmed = true` игрок появляется с кулаками. Выбери доступный слот вручную или подбери оружие.

#### Шаг и уступ

В `BP_AeliteCharacter` выбери `WeaponSwayComponent → Boxer Bob Amplitude`. Оси X, Y, Z задают размах вперёд, вбок и вверх в сантиметрах. Значения по умолчанию 0,18 / 0,65 / 0,42. Нулевой вектор отключает движение. `Boxer Bob Response` задаёт скорость реакции и возврата в стойку. Покачивание учитывает скорость, `FootstepComponent.StepDistance` и Reduce Motion. Параметр `Motion Scale` оружия на него не влияет.

Для подъёма назначь `FP_BoxMantle` в `MantleHands → Mantle Animation`. На время подъёма с любым оружием или с кулаками видны те же руки Arden. См. [Animation.md](Animation.md) и раздел 3.8 руководства.

#### Геймпад

[Раскладка Xbox и PlayStation](Settings.md#gamepad). Персонаж принимает обычные действия и оси движения. `AAelitePlayerController` обрабатывает правый стик и запоминает, каким устройством открыто колесо.

## 7. Грабли

- **Визуал рук и цепи.** После C в `BP_AeliteCharacter` → Components → `FirstPersonArms` настрой Skeletal Mesh (`SK_Aelite_FP_Arms`), в `MeatHookChain` — Static Mesh и Materials (прежний `M_Aelite_Orange`). Нативный Character предоставляет цилиндр из `/Engine/BasicShapes` для цепи; собственные материалы и скелетные меши назначаются в редакторе. Параметры движения, слотов и анимаций сохранены.
- **Щит удалён.** Урон проходит через `UAeliteHealthComponent`, броня поглощает его первой. `BP_AeliteCharacter` скомпилирован и пересохранён после удаления компонента щита. Устаревшие сериализованные ссылки устранены, действующие параметры и компоненты проверены после повторной загрузки.
- **Tick не включай постоянно.** При тестировании проверь его выключение в покое и после окончания активных механик и камерных эффектов. Смерть цели освобождает MeatHook сразу, сохраняя Tick, пока он требуется другим активным механикам.
- **Перенос параметров в компонент сбрасывает значения в BP** (см. гайд выше).

## 8. Если что-то не работает

| Симптом | Проверь |
|---|---|
| Крюк не стреляет | У экипированного оружия `bSupportsMeatHook = true`; кулдаун `MeatHookCooldown`; игрок не на уступе; в конусе есть цель с `UAeliteHealthComponent` (и нужным тегом, если `MeatHookTargetTag` задан) |
| Нет дэша | `DashCharges > 0`; `bAllowAirDash` в воздухе |
| Не лезет на уступ | `bEnableMantle`; высота между `MantleMinHeight` и `MantleMaxHeight`; движение вперёд (`MantleForwardThreshold`) |
| Оружие не появляется | Проверь **Weapon Asset** и **Available At Start** или получи оружие через пикап. |
| Tab не ставит паузу | `ToggleTacticalMenu` вызывает `SetGamePaused`; проверь привязку действия `TacticalMenu` |

## 9. Ввод, улучшения и смерть

В `Config/DefaultInput.ini` ЛКМ отвечает за основную атаку, ПКМ и E назначены действию MeatHook, пробел за прыжок, Shift за рывок. F запускает добивание, I осмотр, X и прокрутка меняют оружие. Q открывает колесо, Tab — меню. Для ручной перезарядки R оружие должно разрешать `bManualReloadAllowed`. У Vesper инвентарь направляет ПКМ через `AlternateHookKey` в `TryAlternateFire`. При нехватке патронов крюк не запускается. Крюк доступен только у DB-666. Vesper не использует прицеливание. Обработчикам `Aim`, `SwapShoulder`, `TogglePerspective` и `LastWeapon` штатные клавиши не назначены.

В `UAeliteProgressionComponent` проверяй уникальный Id улучшения, предел уровня, цену и величину модификатора. Пример HEALTH начинается с уровня 1 при максимуме 5. Первая покупка за 500 даёт +25 к максимуму HP. Из 872 остаётся 372. Множитель цены следующих шагов равен 1,5. Четыре `UpgradeCores` в этом примере сохраняются.

В `AAeliteGameModeBase` политика `ResetToDefaults` сбрасывает прогресс. `KeepSessionProgression` передаёт новому Pawn через `AAelitePlayerState` валюту, ядра, ярость, уровни по Id и данные общих боеприпасов. В `BP_AeliteGameMode_Training` включены `bPreserveUnlockedWeaponsOnRespawn` и `bPreserveAmmoPoolsOnRespawn`. `PrepareRespawn` записывает снимок до `ClearInventory`. Первый флаг сохраняет доступ к оружию и активный слот. Второй восстанавливает пулы и число заряженных патронов по слотам, включая пустой магазин. Для убранного оружия данные могут примениться при первом выборе. В другой класс оружия заряд не переносится. Перезапуск Play создаёт новую сессию.

## 10. Выполненные работы

- [x] Удалить щит из Character и `Tests/AeliteSliceSmoke.cpp`, удалить `AeliteShieldComponent.h/.cpp`.
- [x] Выделить дэш, отдачу, MeatHook, Mantle, инвентарь и механику кулаков в компоненты (R3 и R10).
- [x] Устранить жёсткие пути игровых ассетов в конструкторе; ресурсы назначены в компонентах `BP_AeliteCharacter` (C).
- [x] Меню Tab и колесо Q → `AAelitePlayerController` (R2)

## Сферы крюка

`BP_HookAnchor` в `/Game/Aelite/World/Hook/` — неподвижная сфера без здоровья, Tick, физики и overlap-событий. Наследует `AAeliteHookAnchor`; размер, меш и материал меняются в Blueprint/Details. Крюк выбирает её по лучу либо в конусе с проверкой видимости и использует обычное притяжение, прыжок, отцепление и кулдаун. Тег целей врагов к сферам не применяется. Коллизия QueryOnly: WorldDynamic, блокирует Visibility; при смене MeatHookTraceChannel настрой ответ сферы на тот же канал. Сфера не мешает проходу. Один экземпляр HookAnchor_Test_01 расположен перед стартом VerticalTest: (-650, 0, 850). Для использования подбери дробовик с SupportsMeatHook.

В Training размещены 34 статических экземпляра `BP_HookAnchor`. Первый участок с якорями начинается за местом выдачи DB-666 после арены 02. На старте, в аренах Dock и Split и между ними сфер и скоб нет. Подбор оружия, смена слота и возрождение не меняют состав или расположение точек.

В World Outliner открой `Training/Mobility`. Для перемещения выбери сам `TR_HookAnchor_XX`. Шесть дочерних деталей `Inlay` двигаются вместе с ним и не блокируют трассировку. При копировании выделяй всю группу. В Play проверь видимость сферы с места отрыва и путь по платформам без крюка.

## Перемещение в Training

На входе в сектор директор с назначенным Respawn Point передаёт Target Point в StartSpot контроллера. Смерть возвращает к этому входу через штатный RestartPlayer. Исходная точка Player Start остаётся одна. Прогресс сессии по-прежнему определяется настройками GameMode.

После подбора за вторыми воротами для быстрого маршрута выбери DB-666 на 5 и зацепись за голубой BP_HookAnchor правой кнопкой мыши или E. Дальность 2 600 см. Прыжок отцепляет игрока с импульсом. При правке платформ проверяй альтернативный путь по рампам и выход с нижнего яруса. На Vesper правая кнопка стреляет залпом.

### Старт и одноразовый выбор

`BP_AeliteCharacter` начинает с кулаками. Все десять позиций Weapon Slots пусты, Starting Weapon Asset пуст, Start Unarmed включён. Для прежней раскладки на тестовой карте выбери `/Game/Aelite/Development/Core/BP_AeliteGameMode_LoadoutTest`. Основной режим Training использует обычного персонажа.

В `BP_AeliteCharacter` открой MeatHookComponent → Max Aim Offset Degrees (30°). Угол действует от оси к текущей цели только во время тяги. Конус поиска остаётся 14°. Цепь отпускает при перекрытии канала трассировки и при пролёте за цель.

В переходах между аренами наведи прицел на фиолетовый ромб `BP_SkirmishTotem` и нажми ЛКМ. Тотем принимает нажатие до обычной атаки. За победу начисляется одно ядро в `UpgradeCores`. Проверь сумму через Tab и после возрождения. В [инструкции по стычкам](Encounters.md#training--добровольные-стычки) описаны условия сброса и настройка награды.

У `Progression/BP_UpgradeTotem` за воротами Zenith проверь Required Encounter. Игрок подходит в зону Use Radius, наводится на модель и нажимает ЛКМ. В пределах цели нажатие забирает тотем. Один успешный выбор сохраняется за экземпляром до перезапуска уровня. Выдача не расходует валюту. Вариант на максимальном уровне оставляет право выбора.

В **Options → Upgrade Id** выбери значение из списка. Тотем получает варианты из **Default Pawn Class → Progression Component → Upgrades** через **GameMode Override** карты. Если переопределение отсутствует, используется **Project Settings → Maps & Modes → Default GameMode**. При пустом списке проверь эту цепочку и выполни Map Check. Значение меняй в Value Per Level и обновляй Label на тотеме. SHELLS использует Ammo Capacity, тип Shells, шаг 12. Предел растёт с 48 до 60, новые 12 мест заполняются один раз. ARMOR и HEALTH прибавляют по 25 к соответствующему пределу. Повторный расчёт бонусов не возвращает потраченные патроны.

## Подъём со sweep, CameraShakeBase и подписи улучшений (Unreal-First)

- **`UAeliteMantleComponent`:** подъём выполняется через `CharacterMovement->SafeMoveUpdatedComponent(..., /*bSweep=*/true, ...)`. При скольжении вдоль стартовой стены используется проекция перемещения по касательной; при движущейся помехе, низком потолке или потере опоры/зазора перед завершением подъём безопасно прерывается (`AbortClimb`, `MOVE_Falling`, `OnMantleFinished(false)`).
- **Тряска камеры (`Aelite | CameraShake` на `BP_AeliteCharacter`):** добавлено поле **`Fire Camera Shake Class`** (`TSubclassOf<UCameraShakeBase>`, поддерживает `WaveOscillatorCameraShakePattern` из `GameplayCameras`). Если ассет назначен, тряска запускается через `ClientStartCameraShake` (с учётом `FireShakeIntensity` и `GetEffectiveScreenShakeScale`) и останавливается при сбросе через `ClientStopCameraShake`, полностью заменяя встроенную синусоиду. Игровая отдача (`ApplyWeaponCameraKick`), автокомпенсация и `ShotBurst::SampleKick` сохранены.
- **Подписи улучшений:** `AeliteDarkMateriaMenuWidget` унифицирует статус максимального уровня (`MAX`) и автоматически форматирует `NextLevelLabel` через `FText::Format` из фактического `ValuePerLevel` / `StatType`, если ручное переопределение пустое. `AeliteExplosiveBarrel` больше не перезаписывает массу (85 кг) в `BeginPlay`, сохраняя ручные правки в Blueprint.
