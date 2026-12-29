# Враги, атаки и боссы

## 7.1 Как выбрать основу и подключить ИИ

*Для поиска — TestKit, BP_TestKitEnemyController, Behavior Tree, Blackboard, TargetActor, NavMesh*

Для варианта существующего врага создай дочерний Blueprint. Для нового набора атак можно начать с `AeliteEnemy`. Здоровье меняй на Health, скорость в Character Movement → Max Walk Speed. Дальность и время атаки принадлежат конкретному компоненту.

| Образец | HP / см/с | Дистанция и урон | Замах / пауза, с |
| --- | --- | --- | --- |
| Runner | 90 / 490 | Удар 175 см, 14 | 0,38 / 1,00 |
| Gunner | 110 / 310 | Болт 1 800 см, 13 | 0,65 / 1,65 |
| Heavy | 270 / 250 | Удар 220 см, 30 | 0,80 / 1,55 |
| Warden | 1 300 / 290 | Болт 2 200 см, 24 | 0,75 / 1,40 |

1. В Class Defaults задай Auto Possess AI → Placed in World or Spawned. Для Training в AI Controller Class выбери `Development/Enemies/TestKit/AI/BP_TestKitEnemyController`. В таблице ниже приведены прежние образцы для старых карт.
2. Для своего поведения дублируй контроллер, `BT_TestKitCombat` и `BB_TestKitCombat`. Назначь копию Blackboard дереву, дерево в `BehaviorTreeAsset` контроллера и сам контроллер врагу. В `TargetActorKey` укажи Object-ключ `TargetActor`, совместимый с AeliteCharacter.
3. В `BT_TestKitCombat` проверь ветки оглушения, атаки и сближения. В Aelite Combat Decision режим TryAttack возвращает Failed при недоступной атаке. Для Approach настрой Max Approach Time на узле. У старых противников оставь `BP_AeliteEnemyController` и `BT_AeliteCombat` с Mode = Auto. Токены добавляй только к нужным атакам ([§7.2](guide-07.md#72-как-собрать-стрелка-с-лимитом-атак)).
4. В контроллере проверь Sight Radius и Lose Sight Radius. Базовые значения 3 500 и 4 200 см. Для прекращения преследования после потери видимости проверь `bStopOnLostSight`. В PIE выбери конкретного врага в отладчике дерева и проследи за TargetActor.

### Как проверить решение о начале атаки

Поставь игрока в прямой видимости около границы Range. До начала замаха проверяются расстояние, готовность атаки и видимость. Во время обычного удара действует дополнительный допуск `RangeTolerance`. Отойди за границу до старта, затем во время замаха. Сравни `OnAttackStarted` и `OnAttackFinished`.

> **Враг застрял**
>
> Проверь зелёную область по P в окне редактора, ширину прохода и радиус капсулы. При сбое Move To флаг `bAllowDirectMoveFallback` разрешает прямое движение. За угол и через лестницу проведи отдельный тест с навигацией.

## 7.2 Как собрать стрелка с лимитом атак

*Для поиска — BP_TestEnemy_Ranged, RangedTurret, ProjectileClass, BP_EnemyBolt, Attack Tokens, приоритет*

1. Дублируй `Development/Enemies/TestKit/BP_TestEnemy_Ranged`. Оставь здоровье 110 и скорость 350 см/с. Для сборки с нуля добавь компонент `AeliteEnemyRangedAttackComponent` и назови его `RangedTurret`.
2. Назначь `Enemies/Shared/BP_EnemyBolt` в `ProjectileClass`. Укажи Range 1 800, Damage 13, Windup Duration 0,65 с, Cooldown 1,65 с, Priority 5. Проверь `ValidateAttackSetup` и текст Problem.
3. Для своего снаряда создай потомка `AeliteEnemyBolt`. Радиус коллизии и вид меняй в нём. Начальную скорость задай в атаке через `ProjectileSpeed`. Для нескольких стволов проверь `MuzzleSockets`, `OriginOffsets` и `SpreadDegrees`. Для одной точки достаточно `OriginOffset`.
4. На компоненте включи `bRequireToken`, укажи `TokenPool = Ranged` и `TokenCost = 1`. Добавь голову по [§7.3](guide-07.md#73-как-сделать-голову-и-разрушаемую-турель) и дроп по [§8.2](guide-08.md#82-как-различить-обычный-дроп-и-награду-за-добивание). Впиши класс копии в Enemy Assets короткой тестовой волны.

### На кого действует бюджет

В `BP_AeliteGameMode` включён `bEnableAttackTokens`. Лимиты Melee 1, Ranged 2, Heavy 1. Задержка возврата 0,45 с. При `bAllowTokenStealing` более близкий противник может забрать право на атаку.

| Пример | Как расходуются токены |
| --- | --- |
| `BP_TestEnemy_Melee` и `BP_TestEnemy_Ranged` | У новых образцов атаки используют соответственно Melee и Ranged. |
| `BP_TestEnemy_Heavy` | StompAttack использует Heavy с приоритетом 10. У RangedTurret пул Ranged и приоритет 2. У PrimaryMeleeAttack пул None. |
| Runner, Gunner, Heavy, Colossus | Этих врагов не переводили на токены. С `TokenPool = None` их атаки проходят независимо от общего бюджета. |

**Что наблюдать в Blueprint.** Подпишись на `OnStarted`, `OnExecuted`, `OnInterrupted` и `OnFinished` компонента, запиши время и имя владельца. Сравни с `GetAvailableTokens` у Aelite Combat Token Subsystem. Прерви замах оглушением и проверь возврат разрешения после паузы.

> **Контроль**
>
> Поставь трёх новых стрелков на равной дистанции. Для чистоты отключи перехват токенов в тестовом GameMode. При лимите 2 должно быть не больше двух одновременных атак. Ранее выпущенные болты могут оставаться в воздухе. Повтори при лимите 1.

## 7.3 Как сделать голову и разрушаемую турель

*Для поиска — WeakPointComponent, Zones, BoneNames, ComponentName, headshot, PartHealth, коллизия*

Открой `BP_TestEnemy_Heavy` в TestKit. В Components отдельно видны сферы попадания и их визуальные копии с суффиксом Visual. Настройку урона ищи в **Weak Point Component → Zones**.

1. Для стрелка из [§7.2](guide-07.md#72-как-собрать-стрелка-с-лимитом-атак) проверь сферу `WeakPoint_Head`. При необходимости привяжи её к сокету головы. В `ComponentName` запиши имя сферы. Вариант для Skeletal Mesh использует `BoneNames` и тела Physics Asset на нужных костях.
2. Укажи уникальное `ZoneName`. Сопоставление проходит по компоненту или кости. Если зоны пересекаются, срабатывает первая подходящая целая зона в списке.

| Поле | Голова | Турель Heavy |
| --- | --- | --- |
| `ZoneName` | Head | Turret |
| `ComponentName` | `WeakPoint_Head` | `WeakPoint_Turret` |
| `DamageMultiplier` | 2,5 | 1,8 |
| `StaggerMultiplier` | 2,5 | 2,0 |
| `bPierceArmor` | Включено | Выключено |
| `bDestructible` | Выключено | Включено |
| `PartHealth` и `BonusBreakDamage` | Не используются | 50 прочности и 35 дополнительного урона |
| `LinkedAttackComponentName` | None | RangedTurret |

3. Для поломки назначь `BreakEffect` и `BreakSound`. Скрыть кость можно через `HideBoneName`. На `OnWeakPointBroken` скрой отдельный визуальный компонент, если он остался видимым. Связанная атака отменяется и отключается.

### Как отличить ошибку коллизии от ошибки множителя

На копии режима Vesper задай урон 36, один снаряд и нулевой разброс. Попади по корпусу и голове. Без брони при множителе 2,5 ожидай 36 и 90. Проверь OnWeakPointHit и имя зоны. Для проверки турели отключи `bScalePartDamageByMultiplier`.

> **Нет попадания**
>
> Hitscan проверяет Visibility. Дробина типа WorldDynamic блокирует Pawn, WorldStatic и PhysicsBody. Проверь ответы с обеих сторон. Большая капсула или декоративный меш могут принять попадание раньше сферы. Сравни луч и снаряд по отдельности.

## 7.4 Как настроить оглушение и добивание

*Для поиска — Falter, Stagger, Glory Kill, Finisher, F, ImpactNormalizedTime, резервирование цели*

Враг управляет уязвимостью через **Stagger Component**. На игроке **Finisher Component** ищет цель и запускает действие. Для проверки поставь одного стрелка TestKit в открытом месте.

| Состояние | Как вызвать и что увидеть |
| --- | --- |
| Короткая реакция | `FalterThreshold = 40` проверяет вклад одного попадания в оглушение. Falter прерывает действие на короткое время. Возможность добивания проверяй отдельно. |
| Полное оглушение | У стрелка `MaxStaggerMeter = 75`, у тяжёлого TestKit 110. Учитывай `StaggerDamagePerHit` режима огня и множитель зоны. Следи за паузой и скоростью убывания шкалы. |
| Мало здоровья | При `LowHealthStaggerThreshold = 0.35` живой враг может перейти в Stagger на 35% здоровья и ниже. `bOnlyLowHealthStaggerOnce` ограничивает этот способ одним разом. |
| Окно добивания | `StaggerDuration = 5` с. Дождись конца и проверь восстановление. Базовый `HealthRestoreOnRecoverFraction` возвращает 15% от максимума. |

1. Проверь `bEnableStaggerVisual` и `bShowStaggerPrompt`. Подойди ближе 360 см, наведи центр камеры на цель и нажми **F**. Проверь угол `FinisherConeDegrees = 35`° и прямую видимость по Visibility.
2. В `GloryKillAnimations` задай Montage или Sequence, Duration и `ImpactNormalizedTime`. Для `FP_GloryKill_UppercutSmash` это 0,95 с × 0,42 ≈ 0,40 с. Для `FP_GloryKill_DoubleCrush` это 1,05 с × 0,52 ≈ 0,55 с от начала.
3. Подстрой `CameraKickPYR`, `HitStopDuration` и `VictimLaunchImpulse`. Вызов `PlayTestGloryKillByIndex` с 0 и 1 показывает анимации без убийства. Реальный урон проверяй на живом враге.

**События.** `OnFinisherStarted` помогает показать эффект начала. `OnFinisherFinished` вызывается и при отмене. Для подсчёта убийств используй подтверждённую смерть врага. Проверь `bFreezeTokensDuringFinisher` и `bGrantInvulnerability` отдельно.

> **Контроль**
>
> При старте цель резервируется. Урон проходит в момент удара или при завершении, если удар ещё не прошёл. При отмене до удара цель должна освободиться. После действия проверь ввод, вид рук, получение урона и возобновление атак с токенами. Лут и награда выдаются однократно при убийстве.

## 7.5 Как собрать босса с двумя фазами

*Для поиска — Regent, TestKit, EnemyRole, bIsBoss, bHasSecondPhase, EnrageHealthFraction, OnEnraged*

1. Скопируй `Development/Enemies/TestKit/Training/BP_Training_Regent`. В Health проверь 1 650 HP и 150 брони. На `RangedTurret` меняй параметры стрельбы. На StompAttack настрой топот отдельно.
2. Задай `EnemyRole = Boss` для роли и наград, `bIsBoss` для распознавания босса и `bHasSecondPhase` для перехода в ярость. Каждый параметр включается отдельно.
3. В финальной волне добавь класс копии в `EnemyAssets`. В `BP_EncounterObjective` задай `BossDisplayName`, `PhaseOneText` и `EnragedText`. Проверь ссылку на нужный Encounter.

| Поле | Что изменится во второй фазе |
| --- | --- |
| `EnrageHealthFraction = 0.5` | У живого Regent при снижении здоровья до 825 HP или ниже один раз сработает OnEnraged. Броня не входит в расчёт порога. |
| `EnragedAttackIntervalMultiplier` | Например, для паузы 1,4 с и множителя 0,60 получится 0,84 с. Длительность замаха меняется отдельно. |
| `EnragedBoltSpeedMultiplier` | При 1,35 болт со скоростью 1 200 см/с ускорится до 1 620 см/с. |
| `EnragedCoreScaleMultiplier` | При 1,35 масштаб Core увеличится в 1,35 раза. На своей модели покажи фазу через OnEnraged. |

## 7.6 Как добавить ещё одну атаку

Добавь **Melee**, **Ranged** или **Stomp** отдельным компонентом. Для топота проверь `Radius`, `MaxVerticalDelta`, `Knockback`, `UpwardBoost` и `bMultiTargetAoE`. Доступная атака с большим Priority выбирается первой. При равенстве решает имя компонента.

Для своего действия создай BP-наследника `AeliteEnemyAttackComponent`. Дополнительное условие задай в `OnCanExecuteAttack`, результат в `OnExecuteAttack`. У готового наследника свой удар уже выполняется до этого события. Избегай повторного Apply Damage.

> **Проверка фазы**
>
> Сними броню. Оставь 826 HP, затем 825. У старого Warden с 1 300 HP порог составит 650 HP. `SetAttackEnabled(false)` блокирует будущие запуски. Для остановки замаха нужен `CancelAttack`. Убей босса и проверь награду, цель и открытие выхода. Повтори с прямым смертельным ударом из первой фазы. При нуле HP переход в ярость не должен происходить.
