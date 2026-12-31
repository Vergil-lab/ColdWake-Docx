# Анимации от первого лица и sway

После загрузки FP-профиля `UWeaponSwayComponent::RefreshView` обновляет вид активного оружия. `UFPAnimationSet` и `UWeaponSwayDataAsset` имеют проверки данных. В [руководстве R52](manual/guide-01.md) описаны подключение рига и проверка маркеров.

Игровые пути в таблице указаны относительно `Source/Aelite/`.

| Тип | Исходники | Назначение |
|---|---|---|
| `UFPAnimationSet` | `Animation/FPAnimationSet.h/.cpp` | DataAsset с мешем, Anim Blueprint, клипами, сокетами, эффектами и параметрами FP-вида |
| `UAeliteMontageAction` | `Animation/AeliteMontageAction.h/.cpp` | Подписка на штатные `UAnimNotify_PlayMontageNotify` / `UAnimNotify_PlayMontageNotifyWindow` конкретного экземпляра Montage |
| `UFPAnimInstance` | `Animation/FPAnimInstance.h/.cpp` | Сигналы для WeaponActions и WeaponMotion, темп, предпросмотр и уведомления |
| `UAeliteFootstepComponent` | `Player/Components/AeliteFootstepComponent.h/.cpp` | По событию движения сверяет шаги с фазой ходьбы из `UFPAnimInstance::TryGetWalkPhase` |
| `FWeaponSwaySettings`, `UWeaponSwayDataAsset` | `Animation/WeaponSwaySettings.h`, `Animation/WeaponSwayDataAsset.h` | Параметры движения, инерции, приземления, рывка, отдачи, перезарядки и другие слои sway |
| `UWeaponSwayComponent` | `Animation/WeaponSwayComponent.h/.cpp` | Обновляет процедурную позу и FP-меш, обрабатывает экипировку и приближение к стенам |
| `UAeliteBoxerAnimInstance` | `Source/Aelite/Animation/AeliteBoxerAnimInstance.h/.cpp` | Движение и запросы ударов для [автомата Boxer](#boxer) |
| `UAeliteBoxerGraphBuilder` | `Source/AeliteEditor/Animation/AeliteBoxerGraphBuilder.h/.cpp` | Начальная сборка пустого графа. Существующий автомат редактируй в AnimBP |
| `UFPGraphBuilder` | `Source/AeliteEditor/Animation/FPGraphBuilder.h/.cpp` | Редакторская подготовка AnimGraph, клипов и эффектов под `WITH_EDITOR` |
| `UAeliteWeaponGraphBuilder` | `Source/AeliteEditor/Animation/AeliteWeaponGraphBuilder.h/.cpp` | Первичная сборка двух автоматов и BaseMotion |
| `UAeliteMantleGraphBuilder` | `Source/AeliteEditor/Animation/AeliteMantleGraphBuilder.h/.cpp` | Первичная сборка ABP на скелете Boxer |
| `UAeliteMantleHandsComponent`, `UAeliteMantleAnimInstance` | `Animation/AeliteMantleHandsComponent.h/.cpp`, `Animation/AeliteMantleAnimInstance.h/.cpp` | Две опоры и отдельные цепочки IK |

## Vesper D12 в первом слоте

Папка `/Game/Aelite/Weapons/VesperD12/FirstPerson/` содержит профиль `DA_FP_VesperD12`, настройки движения `DA_Sway_VesperD12` и Anim Blueprint `ABP_VesperD12`. В профиле **Mesh** указывает на руки `SK_S7_VesperD12_Arms`, **Weapon View Mesh** — на `SK_VD12` с четырьмя LOD. Оба используют один 56-костный `SK_VD12_Skeleton`. При смене оружия компонент отсоединяет старый риг до установки новой анимации.

- В `Animations/` хранится 44 клипа. Основные действия находятся в WeaponActions. Для запечённых поз включи `bBakedWeaponActions`. Оставь на первом и повторном выборе обычный `Equip`. Клавиша I запускает `A_VD_Inspect` без передёргивания затвора. Не назначай клипы прицеливания или ручной перезарядки.
- `FireL` и `FireR` чередуют верхний и нижний ствол при одиночном огне. Вспышки привязаны к `muzzle_upper` и `muzzle_lower`. За одновременный выстрел отвечает `FirePair`. Звуки выстрела запускают уведомления клипов, басовый слой запускает `AAeliteShotBurst`.
- Камера и руки используют один импульс выстрела. При проверке исключи дублирующую процедурную отдачу. Попадание не смещает камеру. См. [режимы огня и общий запас](Weapons.md).
- У DB-666 при пустом магазине и доступном резерве запускается автоматическая перезарядка с переломом. За одно пополнение из Shells в стволы переходит до двух патронов.

## Дробовики в AnimBP

Открой `Weapons/VesperD12/FirstPerson/ABP_VesperD12` или `Weapons/Shotgun/FirstPerson/ABP_FirstPerson` в `/Game/Aelite`. Чтобы изменить только копию оружия, сначала дублируй профиль и ABP, назначь новый **Anim Class** в копии профиля и укажи её в **Animation Set** копии оружия.

| Узел в AnimGraph | Что меняет дизайнер | Что проверять |
|---|---|---|
| **WeaponMotion** → **Idle**, **Forward**, **Back**, **Left**, **Right**, **Air** | Открой состояние и выбери **Sequence** в Sequence Player. Для цикла сохрани Loop Animation и вход Motion Rate | Для отдельных стрейфов отключи **Use Forward Walk for Strafe** в профиле. У Vesper по умолчанию направления используют один A_VD_Walk. |
| **WeaponActions** → **Ready** | Получает базовую позу через Use Cached Pose **BaseMotion** | При бездействии и после возврата видна поза из WeaponMotion. |
| **WeaponActions** → **Equip**, **Holster**, **Inspect**, **Empty**, **FireL**, **FireR** | Замени Sequence своего скелета. Сохрани вход Action Rate и дорожки Notify | У Vesper используются полные позы. У DB-666 клипы **Local Space / Ref Pose** накладываются на BaseMotion через **Apply Additive**. Прямое подключение такого клипа к выходу обнуляет масштаб костей. |
| Vesper → **FirePair** | Парный залп | ПКМ забирает 9 Shells. Нет ручной перезарядки и передёргивания затвора. |
| DB-666 → **Reload**, **ReloadOne** | Перелом с пустыми стволами или при одном оставшемся патроне | При автоматическом переломе **Class Defaults → Shot Lead Fraction** оставляет начало интервала для отдачи. Например, 0,2 оставляет 20 % интервала под выстрел. Остаток занимает клип перелома. Срок и количество пополнения задаёт само оружие. |

1. В Persona открой **Preview** у AnimBP. В **Preview Motion** выбери движение, в **Preview Action** — действие. Списки читают скомпилированные состояния своего ABP. Для повторного запуска выбери **None**, затем прежнее действие. Выбор предпросмотра в игре игнорируется.
2. Выбери стрелку для изменения **Duration**. У действий есть два выхода в Ready. Автоматический выход зависит от остатка клипа. Отдельная стрелка с **Interrupt Action** нужна при новом запросе, например стрельбе во время осмотра. Сохрани **Max Transitions Per Frame = 2** в WeaponActions. Имена обоих автоматов и состояний связывают их с игровыми событиями.
3. Нажми **Compile → Save**, открой PIE и выбери активный экземпляр через **Debug Filter**. Проверь оба ствола, залп, сухой спуск, осмотр, первый показ и смену оружия. В DB-666 проследи FireR → Reload → Ready и убедись, что оружие остаётся в кадре. Проверь переход Idle → Forward → Air → Idle.
4. Для замены звука используй Notify клипа. **Action Montages** в профиле — явное переопределение. Пример `AM_FP_Inspect` остаётся доступен, штатный осмотр проигрывает состояние Inspect. **Clips** хранит дополнительные клипы слотов, включая Jump, Land и направления Dash на совместимом риге. Повторять ключи автомата в Clips нельзя. Проверка **Validate Assets** укажет на дубликаты.

Редакторские функции **Build Weapon Graph** и **Build Mantle Graph** предназначены для первичного создания. Первая требует шаблон с Local Ref Pose перед Locomotion и совместимые исходные клипы. После переноса поз сохрани и AnimBP, и профиль. Вторая требует пустой граф. Действующие ABP правь в Persona.

<a id="boxer"></a>
## Кулаки Arden в ABP_Boxer

1. В `BP_AeliteCharacter → Class Defaults → Melee` проверь **Boxer Arms Mesh** = `SK_S7_BoxerArms` и **Boxer Anim Class** = `ABP_Boxer`. Меш, граф и клипы должны использовать один скелет из `/Game/Aelite/Player/Arden/Boxer/`.
2. Открой `ABP_Boxer → AnimGraph → Boxer`. В **Idle** проигрывается `FP_BoxIdle`. **Move** пока использует тот же клип с покачиванием по пройденному расстоянию. Чтобы задать отдельную походку, замени Sequence Player только внутри **Move**. При двойном покачивании уменьши **Boxer Bob Amplitude** на WeaponSwayComponent.
3. Для замены ударов открой **PunchLeft** или **PunchRight**. Штатные клипы — `FP_BoxPunchL` и `FP_BoxPunchR`. Оставь их без зацикливания. Стрелки между состояниями задают условия и время смешивания. Проверь возврат после окончания клипа и переход в противоположный удар. Сигналы `bMoving`, `bPunchLeft` и `bPunchRight` приходят из `UAeliteBoxerAnimInstance`.
4. Сохрани `DefaultSlot` между автоматом и Output Pose для совместимых монтажей. Момент нанесения урона и интервал между ударами настраиваются отдельно в **MeleeComponent**. Нажми Compile и Save.
5. В Training до подбора Vesper выбери живого персонажа в Debug Filter. Стой, пройдись, чередуй удары, остановись, затем подбери Vesper. Проверь, как подсвечиваются переходы, и убедись, что руки возвращаются в стойку до подбора.

## Шаги и кулаки в Training

В `BP_AeliteCharacter → FootstepComponent → Footstep Cue` назначен SC_ArmorFootsteps_Clean. В нём пять звуков `S_ArmorStep_01_Clean…S_ArmorStep_05_Clean` из `/Game/Aelite/Audio/Player/Footsteps/`. У каждого выключи Looping и выбери `SC_Effects`. Узлы Random и Modulator управляют выбором и высотой тона. Массив Sounds и Pitch Variation используются только при пустом Cue. Для дэша и второго прыжка используй Movement Audio на том же компоненте. См. [Audio.md](Audio.md). Громкость шага задаёт **Volume** (0,62). Не дублируй звук через Notify.

- При смене клипа найди момент первой опоры и раздели его время на длину цикла. Запиши результат в **Animation Set → Timing → Step Contact Phase**. Вторая опора наступает через полцикла. У Vesper это 0,09375 и 0,59375. При отрицательном значении профиль берёт **First Contact Phase** персонажа, у DB-666 получаются 0,375 и 0,875.
- С кулаками или без активной анимации ходьбы шаг звучит через **Step Distance** (278 см по горизонтали). Минимальная скорость составляет 40 см/с, интервал между звуками — 0,16 с. В воздухе, при рывке, на крюке и при подъёме на уступ шаги отключены.
- Для правки сжатия пальцев используй `ArtSource/Player/Arden/Boxer/FP_BoxIdle.fbx`, `FP_BoxPunchL.fbx` и `FP_BoxPunchR.fbx`. Переимпортируй в существующие клипы `/Game/Aelite/Player/Arden/Boxer/`, сохраняя длительность и траектории запястий. Проверь обе руки в стойке, во время удара и при возврате. Кончики пальцев должны оставаться снаружи ладони.

Для проверки шагов запусти `Aelite.StrideSmoke` на свежем старте Training. Персонаж дойдёт до Vesper с кулаками и вернётся с оружием. Признак успеха — `AELITE_STRIDE_PASS`. На слух отдельно проверь совпадение звука с движением оружия вперёд, назад и в стороны.

## Настройка в Unreal Editor

Риг DB-666, скелет, Anim Blueprint и профили находятся в `/Game/Aelite/Weapons/Shotgun/FirstPerson/`, клипы — в его `Animations/`. У `BP_AeliteCharacter` риг кулаков и клипы находятся в `/Game/Aelite/Player/Arden/Boxer/`, резервные руки — в `/Game/Aelite/Player/Arms/`.

- В Class Defaults оружия поле **Animation Set** принимает DataAsset с FP-ригом. У DB-666 оно указывает на `DA_FP_Bastion`. В этом профиле используются `ABP_FirstPerson` с родителем `FPAnimInstance`, разделённые меши `SK_S7_FP_Arms` (**Mesh**, `/Game/Aelite/Player/Arden/S7/FP/`, 4K PBR бронеруки модели Arden) и `SK_FP_DB666` (**Weapon View Mesh**) на общем скелете `SK_FP_Bastion_Skeleton`, 20 клипов и профиль `DA_Sway_Bastion`. Для кулаков проверь **Boxer Arms Mesh** и **Boxer Anim Class** в персонаже. `SK_S7_BoxerArms` и клипы стойки, ударов и подъёма должны использовать `SK_Arden_BoxerArms_Skeleton`. Одноимённые клипы из `/Game/Aelite/Player/Boxer/` используют другой скелет.
- Основные позы находятся в WeaponMotion и WeaponActions. Профиль хранит настройки темпа, звуков, FX, слотов и сокетов.
- `OnVisualCue` сообщает о событиях анимации. Расход патронов и пополнение магазина выполняет оружие. При смене оружия общий пул остаётся у игрока. Заряд магазина сохраняется у соответствующего оружия.

## Первый кадр и руки на уступе

`UFPAnimInstance::StartView` подаёт Equip. `UWeaponSwayComponent` вычисляет позу и обновляет кости до показа оружия и подключения Master Pose. Длительность показа задаёт **Draw Seconds**.

Клип `/Game/Aelite/Player/Arden/Boxer/FP_BoxMantle` использует `SK_Arden_BoxerArms_Skeleton`. Исходник `ArtSource/Player/Arden/S7/Polish/FP_BoxMantle.fbx` содержит 37 кадров при 60 Гц. Длительность клипа 0,6 с. Кадры в игре выбирает `UAeliteMantleComponent` по доле завершённого подъёма. При `Mantle Duration` 0,28 с весь клип укладывается в эти 0,28 с.

В `BP_AeliteCharacter` выбери **MantleHands → Mantle Anim Class = ABP_Mantle**. Основной персонаж, Test, LoadoutTest и R19 используют один граф из `/Game/Aelite/Player/Arden/Boxer/`. Перед индивидуальной правкой сделай копию ABP и назначь её только нужному персонажу.

В `ABP_Mantle → Class Defaults → Aelite → Mantle` выбери **Mantle Animation** на скелете Boxer без аддитивного режима. Граф читает время подъёма через **Sequence Evaluator**, затем независимо решает **Two Bone IK** и применяет доворот запястья к `hand_l` и `hand_r`. В **Preview** установи **Preview Progress** около 0,35, сдвинь **Preview Ledge**, затем поверни **Preview Rotation** по Yaw. В игре используются результаты трассировок.

| Настройка | Как отрегулировать |
|---|---|
| **Enable Hand IK**, **Left Hand / Right Hand → Weight** | Отключи одну руку, затем другую. Ноль оставляет позу соответствующей стороны из клипа. Отключение всего IK сохраняет проигрывание клипа. |
| **Contact Offset** | X — глубина за кромкой, Y — вправо поперёк неё, Z — высота запястья над опорой в см. Стартовые значения по Y составляют −22 и +22 см, по X и Z — 6 и 5 см. |
| **Wrist Offset**, **Elbow Target** | Поверни запястье относительно поверхности в градусах. Направление сгиба локтя задаёт точка в пространстве меша в см. |
| **Contact Start / End**, **Blend** | Полный вес по умолчанию от 0,22 до 0,58 подъёма. Плавный вход и выход занимают по 0,16. Для раннего касания слева уменьши Contact Start только у левой руки. |
| **Probe Height**, **Max Correction**, **Max Wrist Angle** | Поиск поверхности вверх и вниз от кромки, ограничение смещения от исходного кадра по осям меша и предел угловой поправки. Сначала проверь, что проба попадает на верхнюю грань. |

На старте подъёма компонент ищет опору отдельно для каждой ладони. При движении опоры точка следует за её компонентом. При отсутствии опоры с одной стороны соответствующая рука продолжает клип. В **Debug Filter** проверь **Left Contact / Right Contact**, затем **Left Alpha / Right Alpha**. Для каждого локтя и запястья используется пространство компонента. Цель ограничена длиной руки и Max Correction. За пределами досягаемости возможен зазор между кистью и поверхностью.

Компонент рук на камере работает без собственного Tick и коллизии. При несовпадении скелетов или пустом классе сохраняется обычный вид. Проверь возврат после завершения и прерывания с кулаками и с оружием. Настройки длительности подъёма, канала проверки и капсулы остаются у персонажа.

## Приоритеты меша и анимации

| Состояние | Источник |
|---|---|
| Старт с кулаками | `AnimatedView` показывает руки Arden с классом `ABP_Boxer`. Позу, переходы и клипы меняй в [автомате Boxer](#boxer). |
| Оружие с загруженным FP-профилем | **Animation Set → Rig → Mesh / Anim Class** назначаются на `AnimatedView`. Опциональный **Weapon View Mesh** (отдельный SkeletalMesh оружия на том же скелете) автоматически назначается на дочерний `AnimatedWeaponView` и синхронизируется через `SetMasterPoseComponent(AnimatedView)` — без дублирования AnimBP и с автоматическим наследованием `DepthScale` и sway. В режиме TPS, кулаков (`Boxer`) и смерти `AnimatedWeaponView` очищается и скрывается. Для этого рига нужен `FPAnimInstance` и состояния `WeaponMotion → Idle` и `WeaponActions → Ready`. Класс из DataAsset задаёт режим **Use Animation Blueprint**. |
| Загрузка активного профиля | До завершения асинхронного запроса видны кулаки, базовый меш оружия скрыт. Инвентарь проверяет активный экземпляр при завершении запроса. |
| Оружие без пригодного FP-профиля или ошибка загрузки | После завершения перехода показываются `FirstPersonArms` и обычный меш оружия. |
| Подъём с совместимым клипом Arden | В режиме первого лица `MantleHands` временно заменяет обычный вид. После окончания или отмены возвращается текущее оружие или стойка. |
| Переход от FP-рига к обычным рукам | Если у старого профиля есть `Holster`, переход заканчивается по Montage/Notify либо по таймеру **Stow Seconds**. Стрельба, сухой спуск и начало перезарядки могут закончить переход раньше. |

`WeaponSwayComponent` назначает AnimBP при применении FP-профиля. Инвентарь выбирает оружие и загружает профиль. AnimGraph определяет состояния, слоты и смешивание. Режим показа FP-меша, FOV и отступ от стен относятся к визуальному ригу.

## Слои Sway и клипы

Активный `Animation Set → Sway` имеет приоритет перед **Sway Profile** оружия. Во время `Holster` профиль смещений берётся у входящего оружия. Если его нет, используется **Default Profile Asset**. Когда выбранный резерв отсутствует или не загружается, применяются **Fallback Settings**. Компонент копирует настройки при экипировке, поэтому после правок профиля переэкипируй оружие.

| Что настроить | Где |
|---|---|
| Движение, качание при шагах, задержка от поворота, прыжок, дэш и отдача оружия | Секции **Movement**, **Bob**, **Look**, **Jump and Landing**, **Dash**, **Recoil** в Sway-профиле. Каждый переключатель управляет соответствующим смещением `WeaponPivot`. **Reload Bob Multiplier** и затухание покачивания при дэше по-прежнему входят в расчёт Bob. |
| Общий масштаб процедурной позы | **Motion Scale** на компоненте, `SetMotionScale` для изменения во время игры. Масштаб сохраняется при смене оружия и умножается на **Intensity** активного профиля. |
| Клипы прыжка, приземления и дэша | **Play Skeletal Jump Clips** и **Play Skeletal Dash Clips** в **Animation Set → Timing**. **Link Travel Clips to Sway** включён по умолчанию для старых профилей. Отключи его, чтобы клипы продолжали играть при выключенном соответствующем слое Sway или **Motion Scale = 0**. |
| Темп скелетной ходьбы и приземления | **Animation Set → Motion** задаёт порог шага, дистанцию цикла, лимит скорости для темпа, сглаживание и выбор направления. **Timing** задаёт темп Jump/Land и множители мягкого и сильного приземления. Настройки темпа применяются к клипам и сохраняют прежние значения по умолчанию. |
| Отдача камеры | **Aelite / Recoil** на персонаже и параметры оружия. **Recoil** в Sway-профиле управляет процедурным смещением оружия. |

У профиля **DA_FP_Bastion** есть ключи Dash по направлениям. Нативный **Play Skeletal Dash Clips** выключен, чтобы сохранить привычный процедурный дэш. Для проверки независимого режима можно продублировать Animation Set и Sway-профиль и назначить их тестовому Blueprint оружия.

## Настройка Montage через Editor (R7)

Для явного переопределения открой **Rig → Action Montages** в `DA_FP_Bastion`. Добавь ключ нужного действия и назначь Anim Montage того же скелета. Для пробы используй `Animations/AM_FP_Inspect` с ключом Inspect и слотом UpperBody. Убери ключ для возврата к состоянию. Если включены Fire On Notify или Reload On Notify, смотри отдельную схему игровых маркеров ниже. Функция Blueprint `Validate Animation Profile` сообщает о проблемах рига, ключей, слотов и сокетов.

| Действия | Slot | Slot Group | Именованные Notify |
|---|---|---|---|
| Базовая поза из WeaponMotion | Locomotion | FP_Locomotion | Слот сохранён после WeaponActions. Зацикленные Sequence Player лежат в автомате |
| Fire, FireL, FireR, FirePair, FireLast, Empty, Pump | Weapon | FP_Weapon | FPShot, FPSmoke, FPChamber, FPPump, FPEject, FPEmpty, FPLatch |
| Equip, Holster, Reload, ReloadOne, Start, Shell, End, Inspect | UpperBody | FP_UpperBody | FPEquip, FPHolster, FPShell, FPRelease, FPEject, FPLatch, FPInspect |
| Jump, Land | Travel | FP_Travel | Визуальные |
| DashForward, DashBack, DashLeft, DashRight | Additive | FP_Additive | Визуальные (включаются отдельно в профиле) |

Маппинг Sounds использует имена событий без префикса FP, например Shot, Smoke, Equip, Eject, Shell, Release, Pump, Latch, Inspect. Сокеты профиля: MuzzleSocket, MuzzleSocketLeft, MuzzleSocketRight, EjectionSocket. Для стандартного рига это FX_Muzzle, FX_Muzzle_L, FX_Muzzle_R и FX_Eject.

Разделяй игровые маркеры и косметические эффекты. Для обычного выстрела решение о расходе принимает оружие после исполнения режима. Для `Fire On Notify` и `Reload On Notify` момент выполнения определяет маркер активного Montage.

## Игровые маркеры и окна Montage

1. Создай **Anim Montage** для скелета меша, на котором будет выполняться действие. Подключи его Slot в AnimGraph и убедись, что меш обновляет анимацию.
2. Для точного кадра выбери **Add Notify → Montage Notify** (`UAnimNotify_PlayMontageNotify`) и задай **Notify Name**. Для активного окна выбери **Add Notify State → Montage Notify Window** (`UAnimNotify_PlayMontageNotifyWindow`), задай то же **Notify Name** и растяни полосу до границы действия. Имена в таблице относятся к игровым маркерам. Простые звуки на конкретных кадрах назначаются через **Play Sound**; существующие FP Notify для дыма и выброса гильзы сохраняют свои функции.
3. Назначь Montage и режим соответствующей механике. **Timer** сохраняет прежний момент действия. **AnimNotify** обрабатывает один совпавший маркер. **AnimNotifyState** проверяет попадания только между началом и концом первого подходящего окна.
4. Используй незакольцованные Montage. Если Montage отсутствует или не запускается на подходящем меше, действует таймерный путь. Если Montage запустился без нужного маркера, в журнале появляется предупреждение, а ожидавшее действие завершается без позднего удара, выстрела или изменения боезапаса.

| Механика | Где настроить | Игровой маркер |
|---|---|---|
| Melee, Ranged и Stomp врага | Details компонента атаки → **Timing**, **Action Marker**, **Presentation → Montage**. Используется Skeletal Mesh врага | `Hit` по умолчанию. Для дальнего выстрела можно задать `ReleaseProjectile` и то же имя в Montage |
| Кулаки | **BP_AeliteCharacter → Components → MeleeComponent → Timing, Hit Montage**. Для совместимого скелета и режима Animation Blueprint используется `AnimatedView`, в остальных случаях — основной `Mesh` | `Hit` |
| Выстрел | Включи **Fire On Notify** на оружии. Приоритет у **Shot Montage** выбранного режима, затем **Fire Action Montage** на оружии. Проверь Slot в AnimBP активного `AnimatedView` | `Fire` |
| Перезарядка | **Blueprint оружия → Animation → Action Timing → Reload On Notify, Reload Action Montage**. Один Montage на магазин или одну вставку | `InsertRound` |

Окно кулаков допускает одно попадание по каждой цели за удар. Компонент атаки проверяет выбранную цель до первого успешного исполнения. Оружие использует разовые маркеры. Для перезарядки проверь одну вставку при поштучном режиме и один перенос всего доступного боезапаса при магазинном.

Для оружия с **Fire On Notify** ставь визуальные `FPShot` и `FPSmoke` после игрового маркера `Fire`. Пока выстрел не исполнен и патроны не списаны, эти два уведомления подавляются. Явные **Shot Sound** и **Shot Effect** режима по-прежнему заменяют соответствующие эффекты FP-профиля.

## Montage атаки врага

В `/Game/Aelite/Development/Enemies/Example/BP_Enemy_Example` выбери **Components → PrimaryMeleeAttack → Presentation → Montage**. Для проверки используй `AM_Enemy_ExampleAttack` и DefaultSlot в `ABP_Enemy_Example`. При `Timer` момент определяет таймер. При `AnimNotify` поставь разовый маркер `Hit`, при `AnimNotifyState` задай окно. Сверь `Action Marker` с именем в клипе и скелет с Mesh.

## Разделённый риг DB-666 и референсные клипы (R29)

- **Разделение рук и оружия:** исходный объединённый FP-риг DB-666 разделён в `ArtSource/FPAnimation/RefAnim/Bastion_RefAnim.blend` на два отдельных `SkeletalMesh`, делящих один 50-костный `SK_FP_Bastion_Skeleton`: `SK_FP_Arms` (8 слотов материалов рук, 17 936 вершин) и `SK_FP_DB666` (3 слота материалов дробовика, 43 148 вершин). В `DA_FP_Bastion` назначены `Mesh = SK_FP_Arms` и `WeaponViewMesh = SK_FP_DB666`; при смене оружия/оснастки второй меш автоматически подтягивается на `AnimatedWeaponView` через `SetMasterPoseComponent`.
- **Анимация по видеореференсу (`shotgun_ref.mp4`, стиль Doom: The Dark Ages):** пересобраны и импортированы в `/Game/Aelite/Weapons/Shotgun/FirstPerson/Animations/` через `UFPGraphBuilder::prepare_clip` (с сохранением Notify) клипы: `FP_Fire` (0.533 с), `FP_FireL` (0.533 с), `FP_FireR` (0.533 с), `FP_Reload` (1.133 с) и `FP_ReloadOne` (0.933 с).
- **Учёт `DepthScale` на перезарядке (R29.1):** в `WeaponSwayComponent::UpdateView` глубина (`X`) сжимается коэффициентом `DepthScale ≈ 0.625` при 90° FOV / 64° `ViewFOV`, поэтому перезарядка и отдача сдвинуты вперёд и выше (`carry X: -6.2 → +12.5`, `Z: -10.5 → -2.2`, `sweep X: 29.5 → 44.0`, `Fire X: -8.4 → -3.8`), чтобы руки, раскрытый патронник и гильзы оставались полностью в кадре.
- **Важно для правок в Blender:** в `ABP_FirstPerson` работает узел `TwoBoneIK`, привязывающий `hand_l` к кости `grip_l`. Поэтому при отводе левой руки от цевья (например, на перезарядке) необходимо анимировать `grip_l` синхронно с `hand_l`.
- Превью-листы референсной анимации: `ArtSource/FPAnimation/RefAnim/Previews/preview_ref_reload_ue90.png` (имитация UE4 90° FOV / `DepthScale=0.625`), `preview_ref_reload.png` и `preview_ref_fire.png`.

## Замена рук на Arden (R34)

> **Архивная версия.** Ниже описаны прежние наборы R34–R36. Для текущих назначений используй [таблицу Arden S7](arden-s7.md#как-выбрать-нужный-меш).

- **Источник и аудит:** модель переименована в `Arden` (`ArtSource/Player/Arden/Arden.blend` и `Arden_Arms_Library.blend`, оригинал в `Downloads` не затронут). Из 82 мешей отобраны 16 чистых мешей рук (11 234 вершины, 2 материала: `M_Arden_Armor` и `M_Arden_Gear`, 7 текстур 4K PBR `T_Arden_*`).
- **MotionSymphony (`v1.09`):** плагин присутствует в форке (`Engine/Plugins/Runtime/VitePlugins/MotionSymphony`), но **не включён** намеренно — в исходном `arden.blend` нет анимаций (0 клипов), а Motion Matching предназначен для полнотельных баз локомоции (ходьба/бег/стрейф). Для FP-рук оптимальна текущая связка `FPAnimInstance` + `ABP_FirstPerson` + `TwoBoneIK`.
- **Посадка без скручивания локтя и масштаб 1:1 см:** в `fit_arden_fp_arms_v3.py` оси локтя выровнены по точной плоскости сгиба (`elbow_hinge_dot = 1.0000` на обеих руках), ориентация кистей задана ортонормированным базисом (`dorsal dot = 0.9919 / 0.9783`), 36 групп весов перенормированы без невесомых вершин (`unweighted = 0`).
- **Набор R34 в `/Game/Aelite/Player/Arden/`** `SK_Arden_FP_Arms` (`SK_FP_Bastion_Skeleton`, `origin=(38.1,13.7,-27.5)`, `ext=(49.1,48.1,17.4)` — 1:1 см с `SK_FP_Arms`) и `SK_Arden_BoxerArms` (`SK_FP_BoxerArms_Skeleton`). В R34 их назначали в `DA_FP_Bastion` (`Mesh`), `BP_AeliteCharacter`, `BP_AeliteCharacter_Test` и `BP_R19_Player` (`FirstPersonArms` + `BoxerArmsMesh`).

## Бокс в стиле Doom Eternal Berserk и Glory Kills (R35–R36)

- **Симметричные руки без скручивания (`/Game/Aelite/Player/Arden/Boxer/`):** отдельный чистый `SK_Arden_BoxerArms` + `SK_Arden_BoxerArms_Skeleton` (собран напрямую из `Arden_Arms_Library.blend`, `origin=(1.5,0.0,-23.4)`, `ext=(16.6,70.3,33.4)`, 1:1 см, точная симметрия плеч `28.7 / 28.3 см` без скручивания кисти из DB-666).
- **60 fps клипы (`build_arden_sym_boxer_and_glorykills.py`):**
  - `FP_BoxIdle` (`3.200 с`, 192 кадра @ 60 fps) — асимметричная агрессивная стойка Berserk с глубоким дыханием и сжатием кулаков (`adrenaline flex`).
  - `FP_BoxPunchL` (`0.400 с`, 24 кадра @ 60 fps) — резкий левый прямой/хук с пронацией.
  - `FP_BoxPunchR` (`0.467 с`, 28 кадров @ 60 fps) — тяжёлый правый кросс-хук с широким замахом.
  - `FP_GloryKill_UppercutSmash` (`0.950 с`, 57 кадров @ 60 fps) — захват левой рукой + сокрушительный правый апперкот.
  - `FP_GloryKill_DoubleCrush` (`1.050 с`, 63 кадра @ 60 fps) — двухручный захват головы + сдавливание + удар вниз.
- **Камерный импакт и тряска:** параметры в **`BP_AeliteCharacter → MeleeComponent → Aelite|Melee|Impact`** и **`FinisherComponent → Aelite|Finisher|Animations`** (`GloryKillAnimations`, `PlayTestGloryKillByIndex`, направленный view-space kick + `Roll`, локальный `GlobalAnimRateScale` hit-stop, импульс врага/рэгдолла, **0 Tick**). См. [Player.md](Player.md#кулаки-и-игровое-прицеливание).

### Момент урона при добивании

В `GloryKillAnimations` для Sequence-записей и таймерного режима умножь длительность на `ImpactNormalizedTime`. Для UppercutSmash это 0,95 × 0,42 ≈ 0,40 с. Для DoubleCrush это 1,05 × 0,52 ≈ 0,55 с. Для **Montage с маркером `Hit`** (`UAnimNotify_PlayMontageNotify`) урон наносится **только** при фактическом получении маркера; пропуск маркера, прерывание, обычное окончание без контакта и страховочный таймер **не наносят урон и не выдают награду**. `OnFinisherFinished` вызывается и при отмене. Для подсчёта убийств используй подтверждённую смерть цели. Проверь обычное завершение, прерывание до контакта, пропущенный маркер и отсутствие второй награды после удара.

## Проверки

Актуальные сценарии — [Aelite.VesperSmoke и Aelite.HandsSmoke](BUILD_AND_TEST.md). Первый проверяет реальные состояния и масштаб костей в обоих графах. Второй поочерёдно отключает каждую кисть и измеряет положение другой. `Aelite.StrideSmoke` проверяет синхронизацию шага при возвращении с оружием.

`Aelite.FPCheck` и `Aelite.WeaponSwaySmoke` используют шестизарядную тестовую настройку DB-666 и тестовый вариант Vesper с мгновенным попаданием. Для проверки DB-666 в историческом прогоне A5 отдельно прогнаны штатный FP-риг, выстрел из двух стволов, автоматическая перезарядка и смена оружия. Проверка HUD-превью — `Aelite.HudPreviewSmoke`. Для исторических сценариев используй отдельные копии проекта. Режимы запуска и известные ограничения приведены в [BUILD_AND_TEST.md](BUILD_AND_TEST.md#исторические-smoke).

## Штатные Montage Notify и простые звуки (Unreal-First)

- **`AM_R19_FireNotify`** (`/Game/Aelite/Development/Tests/R19/AM_R19_FireNotify`) мигрирован с `UAeliteAnimNotify_Action` на штатный **`UAnimNotify_PlayMontageNotify`** (`Notify Name = Fire`, `t = 0.2933`, `Track = 0`, `BranchingPoint`). Оставшихся ссылок на старый класс в `AnimMontage` под `/Game/Aelite` — 0.
- **`UAeliteAnimNotify_Action` и `UAeliteAnimNotifyState_ActionWindow` удалены** после подтверждения нулевых ссылок по всему `/Game` (`[]`).
- **Добивания (`UAeliteFinisherComponent`):** `HasMontageImpactMarker` читает реальное поле `NotifyName` внутри `UAnimNotify_PlayMontageNotify[Window]` через `FindFProperty` (работает для маркеров, поставленных аниматором вручную в Persona, где `FAnimNotifyEvent::NotifyName` равно `"PlayMontageNotify"`). Страховочный таймер (`FinishFinisherFromSafetyTimeout`) **никогда** не наносит пропущенный урон при отсутствии маркера.
- **Простые звуки:** все активные клипы Vesper D12 (`A_VD_*`) уже используют штатный `Play Sound` AnimNotify. В `DA_FP_Bastion` (DB-666) события `Cue` сохраняются для `CueCounts` тестов и переопределений двустволки (`OverridesShotSound` / `OverridesShotEffect` / `CanPlayShotNotify`); чтобы перенести простой звук на сам клип без дублирования, добавь `Play Sound` на кадр клипа и очисти соответствующий ключ в `DA_FP_Bastion → Sounds`. Шаги (`UAeliteFootstepComponent`) сохраняют фазовую синхронизацию с `TryGetWalkPhase` и запрет повтора на границе циклов.
