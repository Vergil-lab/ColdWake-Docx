# Враги

В Training настройка **Single Node** управляет остановкой шага по скорости и двумя клипами реакции. См. [замену клипов](designer.md#как-заменить-реакции-врага-на-добивание).

**Синий Fan** выпускает три снаряда. Если ему мешает колонна, контроллер пробует обе стороны, затем более короткие шаги и смещение вдоль линии огня. При потере видимости стрелок продолжает сближение, даже когда игрок уже в радиусе атаки. Если свободного пути нет, он может стрелять стоя. Чтобы проверить проблемный угол, нажми **P** в редакторе и посмотри, хватает ли связной области NavMesh для капсулы врага.

**R52.** Настраивай каждую атаку в её компоненте. Выбор атаки и ограничение числа одновременно атакующих работают независимо. Примеры с токенами, разрушаемой турелью, дропом и второй фазой приведены в [руководстве дизайнера](manual/guide-01.md).

`AAeliteEnemy` владеет здоровьем, фазой ярости и текущей атакой. Компоненты из `Source/Aelite/Enemies/Attacks/` задают независимые параметры, замах, восстановление и исполнение. У врага одновременно активна одна атака. Враги без добавленных компонентов продолжают читать Attack Mode и собственные сериализованные поля. Оба пути используют одни и те же исполнители урона и снарядов. Игровые пути в таблицах указаны относительно `Source/Aelite/`.

| Класс | Файлы | Поведение и параметры |
|---|---|---|
| `AAeliteEnemySprinter` | `Enemies/AeliteEnemySprinter.h/.cpp` | Скорость в CharacterMovement. Дальность, урон, кулдаун и параметры снаряда в компоненте дальней атаки |
| `AAeliteEnemyDualCaster` | `Enemies/AeliteEnemyDualCaster.h/.cpp` | Для двух точек выстрела настрой Muzzle Sockets либо Origin Offsets в Ranged Attack. За визуал отвечают LeftHand и RightHand |
| `AAeliteEnemyColossus` | `Enemies/AeliteEnemyColossus.h/.cpp` | Удар по земле. В Stomp Attack проверь Radius, Knockback, Upward Boost и Telegraph Color |

Blueprint врагов находятся в `/Game/Aelite/Enemies/<Тип>/`, общие Behavior Tree и Blackboard — в `/Game/Aelite/Enemies/Shared/AI/`, снаряд — в `/Game/Aelite/Enemies/Shared/`.

## Настройка в Unreal Editor

### Эталонный Blueprint для нового врага

Открой `/Game/Aelite/Development/Enemies/Example/BP_Enemy_Example`. Это отдельный пример прямого наследника AeliteEnemy, с компонентом **Mesh**, назначенным **ABP_Enemy_Example** и штатным контроллером. В качестве временного Skeletal Mesh использован SkeletalCube движка. AnimBP содержит DefaultSlot для демонстрационного Attack Montage, поскольку в проекте пока нет полноценного рига и набора анимаций тела врага. Пример не включён в существующие карты или волны.

1. Дублируй пример в собственную папку врага. В **Components → Mesh** назначь свой Skeletal Mesh и совместимый Anim Class. C++ врага (`AAeliteEnemy`, наследники, `AI/` и `Attacks/`) не назначает и не перезаписывает `AnimClass` или `AnimationMode` — единственным источником AnimBP является компонент **Mesh**. Выставь Transform под CapsuleComponent. При необходимости используй Body/Core для blockout или телеграфа. В образце они скрыты.
2. **Class Defaults → Aelite / Enemy**: задавай **`EnemyRole`**, **`bIsBoss`**, **`bHasSecondPhase`**, параметры смерти (`bHideActorOnDeath`, `DeathMontage`, Ragdoll). HP и скорость настраиваются **напрямую** в **`Components → Health Component → Max Health`** и **`Components → CharacterMovement → Max Walk Speed`** (legacy-флаги `bUseLegacyMaxHealth` / `bUseLegacyMoveSpeed` удалены в R39).
3. В **Components** проверь унаследованные атаки. Для дополнительного действия выбери **Add Component → Aelite Melee Attack**, **Aelite Ranged Attack** или **Aelite Stomp Attack**. Настрой дистанцию и приоритет каждой включённой атаки.
4. Для AI оставь назначение общего контроллера и Auto Possess AI. Добавь свой Blueprint в волну через EncounterData или размести на карте. После подключения своего рига и клипов авторинг анимаций выполняется в AnimBP.

### Настройка набора атак

1. Выбери компонент и задай **Attack Enabled** (`bAttackEnabled = true` по умолчанию; используй этот флаг вместо скрытой категории `Activation`), **Range**, **Damage**, **Windup Duration**, **Cooldown** и **Priority**. **Range Tolerance** добавляет дистанцию при повторной проверке Melee и Ranged после замаха. Кулдаун считается после окончания замаха или отмены. Отключённые атаки пропускаются. Коэффициент ярости задаётся на враге.
2. У **Ranged Attack** назначь **Projectile Class** и **Projectile Speed**. **Muzzle Sockets** даёт по одному снаряду на сокет. Без сокетов используются **Origin Offsets** или одиночный **Origin Offset**. Для отсутствующего сокета берётся смещение с тем же индексом или одиночное смещение. Множественные снаряды сохраняют настройку **Spread Degrees**. У **Stomp Attack** настраиваются плоский **Radius**, цвет телеграфа, горизонтальное отбрасывание и подъём.
3. В **Presentation** можно назначить Montage замаха, звук и эффект исполнения. По умолчанию **Scale Montage To Windup** включён (`PlayLength / WindupDuration`). Выключи его и задай **Montage Play Rate** (например, `1.0`), чтобы проигрывать анимацию в авторском темпе (удобно для `AnimNotify` / `AnimNotifyState`). **Effect Socket** размещает эффект на сокете Skeletal Mesh. Пустое или отсутствующее имя использует позицию врага. Игровой момент определяет **Timing**. По умолчанию используется таймер. Для анимационного режима установи **Action Marker** на компоненте и одноимённый точечный Notify или окно в Montage. `ValidateAttackSetup` дополнительно проверяет **Attack Enabled**, режим `Use Animation Blueprint` и совпадение скелета Montage. [Игровые маркеры](Animation.md#игровые-маркеры-и-окна-montage)
4. В графе врага вызови `TryAttack` для автоматического выбора или `TryStartAttack` на конкретном компоненте. `CanStartAttack` учитывает цель, дистанцию, видимость, кулдаун и занятого владельца. `CancelAttack` отменяет замах. Подписки компонента `OnStarted`, `OnExecuted`, `OnFinished` и `OnInterrupted` передают цель. `OnExecuted` означает вызов исполнителя. При отмене, смерти или завершении боя незавершённый замах очищается, повторный сигнал от старого таймера не применяется.

ИИ выбирает среди доступных атак по убыванию приоритета. При равном приоритете используется имя компонента в алфавитном порядке. Враг может ждать кулдаун в пределах дистанции пригодной атаки. `GetCombatApproachRange` показывает наибольшую стартовую дальность пригодных компонентов. Для диагностики выбранного действия проверь события компонента и изменение здоровья цели. Завершение замаха само по себе не подтверждает попадание.

### Состояния (Idle → Death), время жизни тела, Death Montage и Ragdoll

- **Состояния без Tick:** `EAeliteEnemyState` (`Source/Aelite/Enemies/AeliteEnemyState.h`) возвращает `Idle`, `Alert` (есть цель, стоит на месте — например, ждёт кулдаун), `Chase` (горизонтальная скорость выше **Movement State Speed Threshold** в `Aelite|Enemy|State`, по умолчанию `15 см/с`), `Attacking` и `Dead` через BlueprintPure `GetEnemyState()`. Вызывай его из `AnimBP` State Machine. Фаза ярости по-прежнему читается через `IsEnraged()`.
- Для анимации выбери **компонент атаки → Presentation → Montage**. При `Timing = AnimNotify` проверь имя `Action Marker` в клипе. [Тайминг удара](Animation.md#montage-атаки-врага).
- **Смерть (`Class Defaults → Aelite / Enemy / Death`):**
  - **Hide Actor On Death** (`true` по умолчанию) — сохраняет прежнее поведение: при смерти враг сразу скрывается, коллизия отключается, актор удаляется через **Death Life Span** (`0.2 с`).
  - **Keep Body Indefinitely** (`false` по умолчанию) — отменяет автоматическое удаление (`SetLifeSpan(0)`).
  - При **Hide Actor On Death = false** становятся доступны **Death Montage**, **Death Montage Play Rate**, **Extend Life Span For Death Montage** (`true`), **Enable Ragdoll On Death** (`false`), **Ragdoll After Death Montage** (`false`), **Death Ragdoll Impulse** (`0 см/с`, в TestKit настроено `160 см/с`), **Ragdoll Collision Profile** (`Ragdoll`), а также параметры стабильного рэгдолла и инерции по попаданию:
    - **Use Hit Point For Ragdoll Impulse** (`true`) — использует точную кость, точку и направление последнего выстрела (`OnTakePointDamage` / `RecordLastImpact`).
    - **Ragdoll Blend In Time** (0,16 с) задаёт длительность смешивания последней позы с физикой. Ноль включает мгновенный переход.
    - **Ragdoll Movement Retention** (0,75) переносит долю скорости персонажа до остановки AI при немедленной смерти. После завершения Death Montage исходная скорость не переносится.
    - **Max Ragdoll Downward Ratio** (0,1) ограничивает вертикальную часть толчка вниз. [Пример настройки TestKit](designer.md#как-сделать-падение-врага-плавнее).
    - **Max Ragdoll Upward Ratio** (`0.2`) — ограничивает подъём вверх, чтобы тела не взлетали в воздух.
    - **Ragdoll Body Transfer Fraction** (`0.25`) — доля инерции, передаваемая на корпус при попадании в конечность.
    - **Ragdoll Max Depenetration Velocity** (`80 см/с`) — гасит выталкивание PhysX при пересечении капсул тела и пола.
    - **Ragdoll Linear Damping** (`1.6`) и **Ragdoll Angular Damping** (`2.5`) — убирают невесомое скольжение и кручение.
  - **Отрыв конечностей при смерти без кода (`UAeliteDismemberComponent`):**
    1. Открой Blueprint врага (например, `BP_TestEnemy_Melee`) и нажми **Add Component → Aelite Dismember**.
    2. В панели **Details → Aelite → Dismemberment** оставь включённым **Enable Dismemberment**.
    3. Нажми **`+`** у массива **Rules** и для каждой части тела укажи:
       - **Part Name** — понятное имя (`Head`, `LeftForearm`, `LeftArm`, `RightLeg` и т.д.).
       - **Match Bones** — имена костей скелета, попадание в которые запускает правило (ставь дальние кости типа `forearm_l` **выше** `arm_l`).
       - **Detach Bone** — кость, которая отрывается или скрывается вместе с дочерними костями.
       - **Mode** — `Auto` (если задан **Detached Static Mesh**, скрывает кость без растягивания вершин и спавнит физический меш; иначе вызывает `BreakConstraint`), `BreakConstraint` (отрыв сустава Physics Asset без доп. мешей) или `HideBoneAndSpawnMesh`.
       - **Detach Impulse** (`140–320 см/с`), **Upward Bias** (`0.08–0.15`), **Spin Speed Deg** (`160–260`), а также необязательные **Detach Effect** и **Detach Sound**.
    4. Если делаешь новый `PhysicsAsset`, открой его в PHAT (или вызови `UAeliteTestKitBuilder::TunePhysicsAssetForRagdoll`), выставь `LinearDamping = 1.6`, `AngularDamping = 2.5`, `MaxDepenetrationVelocity = 80` и включи **Disable Collision** у суставов, чтобы рэгдоллы не взлетали при пересечении капсул.
    5. В **Break Physics Constraint** и в **Auto** без отдельного меша проверь в PHAT, что у **Detach Bone** есть физическое тело и одноимённый сустав. Когда доступен скелет врага, валидация компонента проверяет **Match Bones**, **Detach Bone**, наличие тела и сустава. При отсутствии активного сустава или повторном разрыве компонент вернёт `false` без звука, эффекта и `OnPartDetached`. Для **Hide Bone & Spawn Static Mesh** сустав не требуется.
    6. Обычный запуск `Tools/ConfigureTestKitRagdoll.py` показывает список целей без сохранения. В Output Log появится `AELITE_TESTKIT_RAGDOLL_PREVIEW`. Ручные правки остаются на месте.
    7. **Только для полного сброса на шаблон** запусти в консоли Unreal `py Tools/ConfigureTestKitRagdoll.py --reset-testkit-ragdoll`. Команда перезаписывает настройки физики `PA_TestEnemy`, параметры рэгдолла и весь массив **Rules** у `BP_TestEnemy_Melee`, `BP_TestEnemy_Ranged`, `BP_TestEnemy_Heavy`, `BP_Training_Fan` и `BP_Training_Lance`. Сначала сохрани копию ручных настроек. Файлы сохраняются последовательно. Подтверждение завершения — `AELITE_TESTKIT_RAGDOLL_READY`.
  - Для **Death Montage** компоненту `Mesh` нужен режим `Use Animation Blueprint` и совместимый скелет. Для **Ragdoll** нужен **Physics Asset** на Skeletal Mesh; при активации Ragdoll отключается коллизия капсулы, `Body`, `Core` и `StompIndicator`, а `Mesh` переводится в `QueryAndPhysics` с симуляцией физики. Если Physics Asset отсутствует, отключается коллизия актора целиком.

### Существующие варианты

1. Создай Blueprint от нужного класса и настрой параметры в **Class Defaults**. Выбирай меши и материалы в **Components**.
2. Для общего ИИ выбери `BP_AeliteEnemyController` в **AI Controller Class** и **Placed in World or Spawned** в **Auto Possess AI**. Контроллер использует `BT_AeliteCombat` и `BB_AeliteCombat` с ключом `TargetActor`.
3. Размести Blueprint на карте или выбери его как класс врага в элементе `Waves` нужного `AeliteEncounterData`. Настройка волн описана в [Encounters.md](Encounters.md).

`BP_Enemy_Sprinter`, `BP_Enemy_DualCaster` и `BP_Enemy_Colossus` наследуются от соответствующих нативных вариантов и задают общий Blueprint-контроллер, владение AI, снаряд и материалы компонентов. На `L_Arena_VerticalTest` четыре экземпляра этих вариантов переведены на новые Blueprint с сохранением настроек уровня. Runner, Gunner, Heavy и Warden используют собственные Blueprint.

Меши и материалы Body, Core, StompIndicator, LeftHand и RightHand редактируй в Components. Для болта выбери **Ranged Attack → Projectile Class**. В размещённом экземпляре проверь локальные переопределения.

Development-команда `Aelite.RangedSmoke` принимает необязательный путь класса дальнего врага. Например, `Aelite.RangedSmoke /Game/Aelite/Enemies/Gunner/BP_Enemy_Gunner.BP_Enemy_Gunner_C`. При отсутствии аргумента используется Gunner как тестовая конфигурация.

## Боевой ИИ

| Класс | Файлы | Ответственность |
|---|---|---|
| `AAeliteEnemyController` | `Enemies/AI/AeliteEnemyController.h/.cpp` | Владение Pawn, восприятие, запуск Behavior Tree, установка и очистка `TargetActor` |
| `UBTTask_AeliteCombat` | `Enemies/AI/BTTask_AeliteCombat.h/.cpp` | Узел `Aelite Combat Decision` вызывает один боевой шаг контроллера |
| `UAeliteAIAssetBuilder` | `Source/AeliteEditor/AI/AeliteAIAssetBuilder.h/.cpp` | Редакторская инициализация дерева и Blackboard, используется в `Tools/ConfigureAeliteAI.py` |

### Кто расходует токены

В `BP_AeliteGameMode` включён `bEnableAttackTokens`. Пулы Melee и Heavy допускают по одному токену, Ranged — два. Возврат занимает 0,45 с. При `bAllowTokenStealing` более близкий противник может получить право атаковать. Для проверки конкретного лимита используй атаку с `bRequireToken`, подходящим `TokenPool` и `TokenCost = 1`.

| Пример | Что проверять |
|---|---|
| Runner, Gunner, Heavy, Colossus | Этих врагов не переводили на токены. С `TokenPool = None` их атаки идут независимо от лимита |
| `BP_TestEnemy_Melee` | Пул Melee |
| `BP_TestEnemy_Ranged` | У `RangedTurret` пул Ranged и приоритет 5. Проверь трёх стрелков на дистанции атаки при двух доступных токенах |
| `BP_TestEnemy_Heavy` | `StompAttack` использует Heavy с приоритетом 10. У `RangedTurret` пул Ranged и приоритет 2. У `PrimaryMeleeAttack` пул None |

### Слабые зоны и Warden

В `/Game/Aelite/Development/Enemies/TestKit/` на копии режима Vesper задай один снаряд, нулевой разброс и урон 36. Сравни попадания по корпусу и `WeakPoint_Head`. При базовом уроне 36 без брони и других модификаторов голова получит 90. Множители урона и оглушения равны 2,5. При попадании в голову урон обходит броню благодаря `bPierceArmor`.

У `WeakPoint_Turret` на тяжёлом тестовом враге задай `PartHealth = 50`, `DamageMultiplier = 1.8`, `StaggerMultiplier = 2` и `BonusBreakDamage = 35`. Имя связанной атаки должно совпасть с `RangedTurret`. При выключенном `bScalePartDamageByMultiplier` два попадания по 36 ломают турель. Проверь, что остальные доступные атаки сохранились.

У `BP_Enemy_Warden` отдельно проверь `EnemyRole`, `bIsBoss` и `bHasSecondPhase`. При максимуме 1300 HP и `EnrageHealthFraction = 0.5` оставь босса живым с 650 HP. Ожидается однократное `OnEnraged`. Интервал 1,4 с при множителе 0,60 станет 0,84 с. Скорость болта 1200 см/с при множителе 1,35 станет 1620 см/с.

### Контроллер и Blackboard

В Class Defaults `BP_AeliteEnemyController` поле **Behavior Tree Asset** указывает на `BT_AeliteCombat`. В дереве общая последовательность запускает `Aelite Combat Decision`, затем `Wait` с базовым интервалом 0,35 с и отклонением 0,05 с. Меняй этот интервал в узле **Wait**. **Decision Interval** и **Decision Deviation** в Class Defaults контроллера относятся к резервному дереву, создаваемому при пустом **Behavior Tree Asset**.

`BB_AeliteCombat` содержит `SelfActor` и объектный ключ `TargetActor` с базовым классом `AeliteCharacter`. В контроллере **Target Actor Key** хранит имя этого ключа. `Engage` проверяет тип ключа, подготавливает Blackboard с целью и запускает дерево. Для назначенного BT без корня или совместимого Object-ключа выводится диагностика и запуск прекращается. Проверка доступна в Blueprint как Validate Combat Configuration. Для своих BTTask Blueprint доступны Get Combat Target, Try Attack Current Target (true означает, что цель в пределах атаки и движение остановлено, даже если оружие врага на cooldown) и Approach Current Target. `StopCombat` останавливает дерево и очищает цель. Редакторский помощник создаёт узлы в пустом дереве. Для готового дерева он сверяет назначенный Blackboard и тип ключа TargetActor без перестройки дерева.

Пошаговые назначения для врага с нуля приведены в [AUTHORING.md](AUTHORING.md#враг-с-нуля-и-боевой-ии).

## Группа Training

В `/Game/Aelite/Development/Enemies/TestKit/Training/` лежат только варианты TestKit. Melee, Ranged и Heavy наследуют исходные Blueprint. Fan, Lance и Salvo используют копии стрелка с собственными настройками RangedTurret. Fan выпускает три болта со Spread Degrees 12. У Lance один болт со скоростью 1 920 см/с и подготовкой 1,15 с. Regent наследует Heavy. У него 1 650 HP, 150 брони и переход во вторую фазу при 50% HP. Время жизни тела после смерти — 9 с, у Regent 13 с.

`BP_Training_Salvo` выпускает пять болтов с разбросом ±18° примерно раз в 4 с. Параметры находятся на RangedTurret. [Как настроить движение и залп](designer.md#как-настроить-стрельбу-на-ходу-и-залп-salvo). В режиме Mobile Fire контроллер использует штатный MoveTo по NavMesh с фокусом на игроке. У обычных врагов режим по умолчанию выключен.

При компиляции Blueprint проверка атак учитывает шаблоны компонентов и наследование. В игре HandleDeath перед падением тела вызывает DisableOnDeath на WeakPointComponent. Для каждой зоны с ComponentName отключается отдельный коллайдер формы и скрываются его дочерние визуальные маркеры. Привязывай маркер к соответствующей сфере. Корень и скелет тела эта операция не скрывает.

## Коллизии снарядов и режимы задач Behavior Tree (Unreal-First)

- **`AAeliteEnemyBolt`:** добавлен пользовательский объектный канал **`EnemyBolt`** (`ECC_GameTraceChannel1`, `DefaultResponse = ECR_Block`) в `Config/DefaultEngine.ini`. Капсула и скелетный меш `AAeliteEnemy` (включая `ActivateRagdoll`) игнорируют `EnemyBolt`. При `bIgnoreOtherEnemies = true` снаряд использует канал `EnemyBolt` и свободно проходит сквозь любых врагов (включая появившихся после выстрела) без цикла по `CombatTokenSubsystem` и ручного сдвига. При `bIgnoreOtherEnemies = false` используется `ECC_WorldDynamic` (дружественный огонь с игнорированием владельца).
- **`BT_TestKitCombat` / `BB_TestKitCombat` / `BP_TestKitEnemyController`** (`/Game/Aelite/Development/Enemies/TestKit/AI/`): полноценное редактируемое дерево с `UBTService_AeliteCombatState` (интервал 0,15 с) и ветками `Selector`: `Staggered (Wait)` → `Attack Target (TryAttack + Wait)` → `Approach Target (Approach + Wait)` → `Idle Wait`. Задача `UBTTask_AeliteCombat` в режиме `Approach` использует реальный `EPathFollowingRequestResult` (`AlreadyAtGoal` → `Succeeded`, `Failed` → `Failed`, `RequestSuccessful` → `InProgress` с `TickTask`/`AbortTask` и `MaxApproachTime`). Назначено всем 9 противникам TestKit и Training (`BP_TestEnemy_Melee/Ranged/Heavy`, `BP_Training_Melee/Ranged/Heavy/Fan/Lance/Regent`). Старые враги остаются на `BP_AeliteEnemyController` + `BT_AeliteCombat`.
- **`AAeliteEnemyStompAttackComponent`:** `LaunchCharacter` теперь выполняется только при `Victim.CanBeDamaged()`, что защищает неуязвимого персонажа (например во время i-frames добивания) от отбрасывания и устраняет сбой `VesperSmoke` на 120/144 FPS.
