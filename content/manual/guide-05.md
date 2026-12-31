# Оружие, слоты и боезапас

## 5.1 Как собрать вариант оружия и положить его на карту

*Для поиска — BP_Weapon_VesperD12, BP_FM_VesperD12_Primary, Weapon Slots, BP_WeaponPickup_Base*

Создай вариант Vesper для клавиши 2 на тестовой карте. Поменяем темп и урон одного выстрела. Исходная версия останется в первом слоте.

1. В `Weapons/VesperD12` дублируй `BP_Weapon_VesperD12` и `FireModes/BP_FM_VesperD12_Primary`. Назови копии `BP_Weapon_RangeTest` и `FM_RangeTest_Primary`. В оружии выбери копию в Primary Fire Mode.
2. В копии оружия задай Weapon Name = RANGE TEST, Ammo Type = Shells и Fire Interval = 0,6 с. Включи Draw Directly From Pool. Сними Test Placeholder и Supports Meat Hook.
3. В копии режима задай Damage = 36, Rounds Per Shot = 1 и Projectiles Per Shot = 1. Оставь исходный Projectile Class. Если меняешь сам снаряд, сначала дублируй его Blueprint и назначь копию.
4. В тестовой копии игрока открой `WeaponSlots[1]`. Укажи `WeaponAsset = BP_Weapon_RangeTest`, `SlotName = RANGE TEST`, статическую модель `PreviewMeshAsset`. Индекс 1 соответствует клавише 2. Сними `bAvailableAtStart`.
5. Дублируй `Pickups/BP_WeaponPickup_Base`. В нём задай `WeaponClass` с тем же BP и `WeaponSlotIndex = 1`. Поставь на пути игрока. Сохрани копии и выбери тестового персонажа в GameMode.

| Как проверить | Ожидаемое поведение |
| --- | --- |
| Старт с кулаками | `bStartUnarmed` включает стойку. Флаг `bAvailableAtStart` даёт доступ к слоту, но сам по себе не берёт оружие в руки. |
| Сразу с оружием | Сними `bStartUnarmed` и задай `StartingWeaponAsset` и `StartingWeaponSlot = 1`. Проверь смену через Q, колесо мыши и цифру. |
| Повторный подбор | Потрать часть Shells. Повторный подбор добавит до Duplicate Pickup Ammo патронов в тот же пул. Сверь лимит в Ammo Pool Component. |

Проверь клавишу 2 до и после подбора. При старте с 24 патронами один выстрел ЛКМ оставит 23/48. Вернись на 1 и сверь тот же остаток. Сравни темп огня двух вариантов.

> **Нет места**
>
> Сначала ищется совпадающий класс. Затем проверяются предпочитаемый и первый свободный незарезервированный слот. В тестовом наборе без замены ссылки может не оказаться свободного места.

## 5.2 Как настроить выстрел и второй режим

*Для поиска — Hitscan, Projectile, PrimaryFireMode, AlternateFireMode, DB-666, пули, дробь, перезарядка*

На оружии в Aelite → Shotgun меняй Fire Interval, в Ammo — способ расхода. Урон, расход за выстрел и разброс задаёт класс режима. Для нового режима выбери `AeliteHitscanFireMode` или `AeliteProjectileFireMode`.

| Режим | Ключевые поля и проверка |
| --- | --- |
| Hitscan | Луч идёт до `AimRange` по Visibility. Несколько лучей задаются через `ProjectilesPerShot`. Проверь `ImpactEffect` и `ImpactDecal` на стене и на цели. |
| Projectile | Назначь `ProjectileClass`. Для DB-666 это `BP_ShotgunPellet`, скорость 7 000 см/с, время жизни 1,5 с. Галочки `bUseProjectileMovementSpeed` и `bUseProjectileLifeSpan` передают выбор параметров самому снаряду. |
| Alternate | Назначь AlternateFireMode и проверь с Alternate = true. У Vesper ПКМ вызывает залп ([§5.4](guide-05.md#54-vesper-и-db-666-один-запас-shells-на-два-оружия)), у DB-666 — крюк. Оба режима Vesper используют общий интервал. |

**Пример DB-666.** Открой `FM_Shotgun_Primary`. При `RoundsPerShot = 2`, `ProjectilesPerShot = 10` включены `bFireAllAvailableRounds` и `bScaleProjectilesByRoundsFired`. Два патрона дают 20 дробин, один оставшийся патрон даёт 10. Урон одной дробины 16, вклад в оглушение 15, полуугол 4°. Проверь оба случая. С `bUseAimOriginForProjectiles` снаряд стартует по лучу камеры. Вспышка остаётся на Muzzle. Повтори выстрел вплотную к стене.

## 5.3 Как выбрать запас патронов

| Схема | Настройка |
| --- | --- |
| Способ расхода | Включи Draw Directly From Pool для расхода при выстреле. Для магазина выключи флаг. Magazine Reload заряжает сразу весь магазин, иначе патроны вставляются по одному. |
| Общий запас | Задай Ammo Type. В Ammo Pool игрока хранятся старт и предел. Shells 24/48, Bullets 120/240, Rockets 8/16, Cells 60/120. Прямой расход без магазина включает Draw Directly From Pool. Пример в [§5.4](guide-05.md#54-vesper-и-db-666-один-запас-shells-на-два-оружия). |
| Свой тип | Выбери Custom. CustomAmmoType оружия и пикапа должен совпасть с CustomAmmoName в Pools игрока. Автосоздание выключено. |

> **Контроль**
>
> Выстрели до опустошения, сравни общий остаток на двух стволах и подбери патроны. Автоперезарядку задаёт `bAutoReload`, клавиша R требует `bManualReloadAllowed`.

## 5.4 Vesper и DB-666. Один запас Shells на два оружия

*Для поиска — AmmoPoolComponent, Draw Directly From Pool, BP_ShotGunAmmo_Pickup, Shells*

Открой `Player/BP_AeliteCharacter`. В Components выбери AmmoPoolComponent. В Details → Pools найди строку с Ammo Type = Shells. Current Ammo = 24 задаёт старт, Max Ammo = 48 ограничивает подбор. Для пробы измени только Current Ammo на 30. После Compile и Save начни новую игру и проверь 30/48 на клавише 1. Затем верни 24.

### Два способа расходовать один запас

Открой оружие в `Weapons/VesperD12` или `Weapons/Shotgun`. В Class Defaults → Aelite → Ammo выбери Ammo Type = Shells. Стартовый запас и предел редактируй только у игрока.

| Оружие | Что выставить и что появится в HUD |
| --- | --- |
| 1 · Vesper D12 | `BP_Weapon_VesperD12` → Draw Directly From Pool. При включённом флаге поля магазина и перезарядки скрыты. HUD показывает запас и предел, например 24/48. R не действует. |
| 5 · DB-666 | `BP_Weapon_Shotgun`. Сними Draw Directly From Pool. Magazine Capacity = 2. Включи Magazine Reload и Auto Reload, отключи Manual Reload Allowed. При полном оружии HUD показывает 2 и текущий остаток Shells. |
| Перелом DB-666 | При запасе 24 выстрел из двух стволов даёт 0/24. После перелома получишь 2/22. Magazine Reload заряжает пару за раз. Если остался один патрон в пуле, в стволы перейдёт один. |

### Как привязать пачку патронов

В Training используй `Pickups/Supplies/BP_Supply_Shell` (18 Shells) или `Pickups/Drops/BP_Loot_Shell` (6 Shells). Для расчёта ниже возьми `Pickups/BP_ShotGunAmmo_Pickup`. В Payload проверь Amount = 35 и Ammo Type = Shells.

В LoadoutTest выбери 1, проверь 24/48. Стреляй в пол вдали от врагов, чтобы случайная добыча не пополнила запас. На Vesper дважды нажми ПКМ с паузой в полсекунды. После 24 → 15 → 6 третий залп не пройдёт. Подбери пачку и проверь 41/48. Переключись на DB-666. Должно быть 2/41. После выстрела и перелома вернись на 1 — увидишь 39/48. При полном пуле пачка остаётся на месте.

### Если изменения не видны

Проверь, что редактируешь нужный Blueprint. Останови Play, нажми Compile и Save. Закрой и заново открой объект, сверь значения. Если Unreal сообщает Failed to Save, сохрани работу в активном окне и проверь, нет ли второго редактора с тем же проектом. Не удаляй файл пакета вручную.

## 5.5 Как заменить Vesper, выстрел или анимацию

*Для поиска — VesperD12, FirePair, Alternate Hook Key, Shot Burst Class, A_VD_Inspect*

Папка дробовика — `/Game/Aelite/Weapons/VesperD12/`. Для варианта оружия создай копию `BP_Weapon_VesperD12`. Дублируй только те режимы и профили, которые будешь менять, и назначь копии в новом оружии. Правка общего объекта затронет каждое оружие с такой же ссылкой.

### Шаг 1. Назначь вариант в первый слот

В Training открой `Weapons/VesperD12/BP_WeaponPickup_VesperD12`. Назначь копию в Weapon Class, оставь Weapon Slot Index = 0 и обнови Pickup Mesh. Для теста без подбора меняй Weapon Asset в `Player/BP_AeliteCharacter_LoadoutTest` → Weapon Slots → 0.

### Шаг 2. Настрой вспышку и тряску камеры

В `Weapons/VesperD12/FX` открой `BP_Burst_VesperD12_Primary` или `BP_Burst_VesperD12_Salvo`. В Burst → Visual → Burst Niagara System проверь одноимённую NS. Обе системы используют PulseRing, MuzzleFlash и Sparks. В FireModes открой нужный `BP_FM_VesperD12_`… и проверь Fire Camera Shake Class. Амплитуду FOV в тряске оставь нулевой, угол обзора меняет Shot Burst. Для DB-666 открой `Weapons/Shotgun/FM_Shotgun_Primary` и проверь Fire Camera Shake Class и Multi Barrel Camera Shake Class.

| Где искать | Что меняет поле |
| --- | --- |
| Fire Modes | В полях «Основной режим» и «Альтернативный режим» назначены `BP_FM_VesperD12_Primary` и `BP_FM_VesperD12_Salvo`. Они лежат в `FireModes/`. Alternate Hook Key = Right Mouse Button. На Vesper нет крюка и прицеливания. |
| Расход и урон | Rounds Per Shot задаёт цену, Projectiles Per Shot — число снарядов. Для ЛКМ укажи 1 и 1, для ПКМ — 9 и 9. Сними Fire All Available Rounds и Scale Projectiles By Rounds Fired. Урон Damage задан на один снаряд. Fire Interval в оружии общий, 0,48 с. |
| Вспышка и камера | В режиме открой Shot Burst Class → Class Defaults. Camera Kick задаёт угол, FOV Kick — расширение поля зрения, Kick Duration — время возврата. Штатно 0,32 с и 0,46 с. Импульс даёт выстрел. Хитмаркер требует урона. |

### Шаг 3. Замени клип без смены рига

В Animation Set оружия открой `FirstPerson/DA_FP_VesperD12`. Для Mesh выбраны руки `SK_S7_VesperD12_Arms`, для Weapon View Mesh — `SK_VD12`, для Anim Class — `ABP_VesperD12`. Оба меша и клипы должны использовать `SK_VD12_Skeleton`. При замене всего рига сначала собери совместимый комплект по [§6.1](guide-06.md#61-как-подключить-руки-и-оружие-от-первого-лица).

В `ABP_VesperD12` открой AnimGraph → WeaponActions. Дважды щёлкни FireL. В узле Sequence Player замени Sequence. Сохрани связь Play Rate. Нажми Compile и Save. FireL и FireR чередуют стволы, FirePair даёт залп. Equip используется при каждом выборе. Inspect на I оставляет затвор в покое.

### Как заменить только звук

Скопируй `A_VD_Fire_Upper`. На дорожке Notifies → `VD12_Audio` выбери Play Sound и замени Sound. Назначь копию в состоянии FireL. Сравни два одиночных выстрела. Басовый слой Kick Sound задаётся в Shot Burst Class. Повторное назначение Shot Sound даст дубль.
