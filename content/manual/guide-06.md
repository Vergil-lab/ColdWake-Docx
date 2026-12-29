# Модели и анимация

## 6.1 Как подключить руки и оружие от первого лица

*Для поиска — WeaponActions, WeaponMotion, Preview Action, ABP_FirstPerson, ABP_VesperD12*

1. В `Weapons/Shotgun/FirstPerson` скопируй `DA_FP_Bastion` и `ABP_FirstPerson`. Назначь копию ABP в Anim Class профиля, а профиль в Animation Set оружия. Так можно менять клипы только у копии.
2. Для DB-666 задай Mesh = `SK_Arden_FP_Arms`, Weapon View Mesh = `SK_FP_DB666`. Оба используют `SK_FP_Bastion_Skeleton`. Проверь скелет нового клипа. Отдельная модель повторяет позу рук.
3. Открой AnimGraph → WeaponActions. У DB-666 открой FireR. Замени Sequence перед Apply Additive на клип Local Space с базой Ref Pose. Сохрани BaseMotion. Выбери стрелку и измени Duration в Details. Нажми Compile и Save.

| Куда войти | Что выбрать | Как проверить |
| --- | --- | --- |
| WeaponMotion | Idle, Forward, Back, Left, Right, Air | В Preview Motion смени направление. Для отдельных стрейфов выключи Use Forward Walk for Strafe в профиле. |
| WeaponActions | FireL, FireR, Empty. FirePair у Vesper | Выбери Preview Action. Для повтора выбери None и то же действие. |
| WeaponActions | Equip, Holster, Inspect. Reload и ReloadOne у DB-666 | Shot Lead Fraction в Class Defaults задаёт долю времени перелома под отдачу. |
| Профиль → Clips | Jump, Land, Dash по направлениям у DB-666 | Проверь Play Skeletal Jump Clips и Play Skeletal Dash Clips. |

## 6.2 В какой кадр произойдёт выстрел

**Визуальный слой.** Совместимый Action Montage перекрывает состояние. У Vesper в состояниях используй полные позы. В Blender при отводе руки DB-666 веди `grip_l` вместе с `hand_l`, иначе Two Bone IK вернёт ладонь к цевью.

Игровой слой. При `bFireOnNotify` режим с ShotMontage имеет приоритет над FireActionMontage оружия. Вставь штатный PlayMontageNotify (Montage Notify) с полем Notify Name = Fire, за ним FPShot и FPSmoke. Для `bReloadOnNotify` задай ReloadActionMontage с InsertRound.

> **Предупреждение Map Check**
>
> Проверка может попросить Fire Action Montage даже при назначенном Shot Montage режима. Сверь совместимость скелета и наличие Fire в реально выбранном монтаже.

> **Контроль**
>
> Замедли воспроизведение. На выстрел должен приходиться один расход патронов. Прерви перезарядку до InsertRound и после него. Сверь остаток с моментом вставки.

## 6.3 Как заменить модель врага и связать AnimBP

*Для поиска — FBX, Skeletal Mesh, Physics Asset, Capsule Component, ABP_Enemy_Example, DefaultSlot*

1. Импортируй FBX как Skeletal Mesh в папку своего врага. Для совместимых клипов выбери тот же Skeleton. Проверь масштаб в сантиметрах, корневую кость, позу покоя и Physics Asset. Отдельный клип импортируй с выбранным Skeleton. Экспортируй пробный кадр и сравни с эталонной капсулой. При ошибке масштаба в 100 раз проверь единицы сцены и преобразование масштаба FBX до подгонки коллизии.
2. В копии врага назначь модель компоненту **Mesh**. Если остались примитивы Body и Core, проверь их видимость и коллизию. Подгони Capsule Radius и Half Height. Выровняй стопы по низу капсулы, направление взгляда по оси X. Начни с Z = −Half Height и Yaw = −90°, затем проверь конкретный риг.
3. Создай Animation Blueprint. В Event Graph получи Try Get Pawn Owner, проверь тип AeliteEnemy и считывай `GetEnemyState` и `IsAttacking`. В AnimGraph соедини локомоцию → Slot `DefaultSlot` → Output Pose. В Mesh выбери Use Animation Blueprint и свой Anim Class.
4. На компоненте атаки укажи `Montage` для этого скелета и того же слота. Сравни с `Development/Enemies/Example/BP_Enemy_Example` и его `PrimaryMeleeAttack`.

| Поле Timing | Как привязать удар |
| --- | --- |
| `Timer` | Срабатывание задаёт Windup. При подгонке клипа под замах проверь `bScaleMontageToWindup`. |
| `AnimNotify` | В кадре контакта добавь Montage Notify (`UAnimNotify_PlayMontageNotify`). Укажи Notify Name = Hit и такое же значение в ActionMarker. Обычный Play Sound не является игровым маркером. |
| `AnimNotifyState` | Добавь Montage Notify Window (`UAnimNotify_PlayMontageNotifyWindow`), задай Notify Name и растяни полосу на время контакта. Проверь попадание в начале и конце окна и отсутствие повторного урона по одной цели. |

## 6.4 Как оставить тело после смерти

В **Enemy → Death** отключи `bHideActorOnDeath`. Базовый `DeathLifeSpan` равен 0,2 с. Увеличь его или включи `bKeepBodyIndefinitely` только для проверки. Для `DeathMontage` проверь Play Rate и `bExtendLifeSpanForDeathMontage`.

> **Физика тела**
>
> Для падения после клипа включи `bEnableRagdollOnDeath` и `bRagdollAfterDeathMontage`. Проверь Physics Asset, `RagdollCollisionProfile` и `DeathRagdollImpulse`. Убей нескольких врагов в дверях и убедись, что проход остаётся свободным.
