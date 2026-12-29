# Создание контента и расширение Aelite

**[Руководство дизайнера R52](manual/guide-01.md)** содержит готовые примеры с контрольными значениями. После изменения данных выполни **Validate Assets** для выбранных ресурсов и **Map Check** для уровня. На карте проверь, какой класс и какие переопределения действительно используются. [Ручная проверка R51](ACCEPTANCE.md).

Проект использует Unreal Engine Vite 4.27.2 и DX12 + Ray Tracing. Начни с [настройки рабочего места](BUILD_AND_TEST.md#окружение). Для первых вариантов используй отдельные Blueprint и карту под `/Game/Aelite/Development/`. Пути готовых шаблонов перечислены ниже.

## Персонаж и компоненты

1. Создай Blueprint от `AeliteCharacter`. Если нужны настройки готового игрока, создай дочерний Blueprint от `/Game/Aelite/Player/BP_AeliteCharacter`.
2. В **Components** настрой унаследованные капсулу, `CharacterMovement`, камеру и руки. В **HealthComponent** укажи Max Health и Max Armor. Нативные Dash, MeatHook, Mantle, Melee и Weapon Inventory уже созданы родителем.
3. В **CharacterMovement** задай Max Walk Speed и Jump Z Velocity. В **Class Defaults** настрой Jump Max Count, Air Jump Z Velocity, дэш, крюк, паркур и **Weapon Slots**. В тестовой раскладке DB-666 занимает индекс 4, клавиша 5. Игрок начинает без оружия.
4. На пробной карте назначь свой GameMode в **World Settings → GameMode Override**, затем выбери новый Pawn в **Default Pawn Class** этого GameMode. Для сохранения текущего ввода и HUD возьми дочерний GameMode от `BP_AeliteGameMode`. [Компоненты и слоты](Player.md) · [Details](DETAILS.md)

## Враг с нуля и боевой ИИ

1. Создай Blueprint от `AeliteEnemy`. В **Components** выбери **Health** для Max Health, **CharacterMovement** для Max Walk Speed и капсулу для размеров коллизии.
2. Выбери **Components → Mesh → Skeletal Mesh** и назначь модель. Создай **Animation Blueprint** для её скелета. В базовом AnimGraph подключи позу с узлом **Slot** к Output Pose. Для Montage укажи тот же слот. В компоненте Mesh выбери **Use Animation Blueprint** и назначь **Anim Class**. Временный пример модели, AnimBP и монтажа находится в `/Game/Aelite/Development/Enemies/Example/`.
3. В Class Defaults назначь **AI Controller Class = BP_AeliteEnemyController** и **Auto Possess AI = Placed in World or Spawned**. Контроллер находится в `/Game/Aelite/Enemies/Shared/AI/`. В его настройках **Behavior Tree Asset** по умолчанию использует `BT_AeliteCombat`, дерево связано с `BB_AeliteCombat`. При своём дереве проверь корень и Object-ключ **TargetActor** с базой `AeliteCharacter`. На карте нужна зона навигации для перемещения.
4. Добавь компоненты атак. Выбери **Aelite Melee Attack**, **Aelite Ranged Attack** или **Aelite Stomp Attack** и задай дистанцию, урон, кулдаун и приоритет. Для Ranged назначь класс болта и точки вылета. Для Stomp настрой радиус и импульс. Можно добавить несколько компонентов одного типа.
5. Если атаки должны вызываться из собственного Blueprint, получи ссылку на компонент и используй **Can Start Attack**, **Try Start Attack** и **Cancel Attack**. Подпишись на события нужной атаки. Для общего AI достаточно набора компонентов. ИИ выбирает доступный компонент с наибольшим приоритетом. [Атаки и диагностика AI](Enemies.md)

Для опыта с лимитом огня возьми `/Game/Aelite/Development/Enemies/TestKit/BP_TestEnemy_Ranged`. У `RangedTurret` проверь `Token Pool = Ranged` и стоимость 1. Установи на тестовой карте GameMode с активным распределением токенов. Поставь трёх стрелков на дистанции выстрела и проверь одновременные атаки при лимите 2.

## Montage, Notify и NotifyState

1. Создай Anim Montage из анимации, совместимой со скелетом. Выбери секцию без цикла и слот, подключённый в AnimGraph.
2. Для точечного события добавь **Montage Notify** (`UAnimNotify_PlayMontageNotify`) и укажи **Notify Name**, например `Hit`. Для интервала выбери **Montage Notify Window** (`UAnimNotify_PlayMontageNotifyWindow`), задай то же **Notify Name** и границы полосы. Установи **Anim Notify** или **Anim Notify State** в **Timing** компонента атаки. Для простых звуков на конкретном кадре используй штатный **Play Sound** (он не является игровым маркером).
3. У оружия включи **Fire On Notify** для маркера `Fire` или **Reload On Notify** для `InsertRound`. Назначь соответствующий Montage. При поштучной перезарядке один Montage соответствует одной вставке. Для оружия используются точечные маркеры.
4. Если анимация отсутствует или не запускается, механизм использует штатный тайминг. Запущенный Montage без нужного маркера завершает ожидание без запоздалого удара или изменения боезапаса. Косметические FP Notify продолжают отвечать за эффекты вида. [Контракт и имена маркеров](Animation.md#игровые-маркеры-и-окна-montage)

## Оружие, режим и снаряд

1. Создай Blueprint от `AeliteWeaponBase`. Задай меш в **WeaponMesh**, параметры магазина и перезарядки в Class Defaults. Для авторского FP-рига назначь **Animation Set**. Для процедурной позы используй **Sway Profile**.
2. Для физических снарядов создай Blueprint от `AeliteProjectile`. Настрой **PelletVisual**, звук, декаль и эффекты попадания. Класс `BP_ShotgunPellet` в `/Game/Aelite/Weapons/Shotgun/` показывает структуру дробины. Болты врагов используют `AeliteEnemyBolt` и редактируются отдельно.
3. Создай Blueprint режима от `AeliteProjectileFireMode` или `AeliteHitscanFireMode`. Укажи расход патронов, урон и разброс. В Projectile назначь класс снаряда, число снарядов, скорость и время жизни. Для Hitscan настрой дальность и эффекты удара.
4. Обязательно назначь класс в **Primary Fire Mode**. Для DB-666 образец — `FM_Shotgun_Primary`. Проверь 20 дробин с двумя патронами и 10 с одним. Для второго режима назначь **Alternate Fire Mode** и вызови **Try Alternate Fire** в Blueprint. У двух режимов общие магазин и кулдаун. Для проверки укажи класс оружия в `Weapon Asset` отдельного тестового слота. [Поля оружия и режимов](Weapons.md)

## Пикапы

1. Создай Blueprint от `AelitePickupBase`. Укажи **Pickup Effect Class**, число в **Payload** и меш. Для патронов можно указать класс оружия. Для здоровья или брони используй готовые классы соответствующих эффектов.
2. Для выдачи оружия создай Blueprint от `AeliteWeaponPickup` либо копию готового оружейного пикапа. Назначь **Weapon Class**, меш и **Weapon Slot Index**. Индекс 4 соответствует слоту 5.
3. Размести Blueprint на карте. Для обычного пикапа с респавном выключи **Destroy On Pickup** и задай **Respawn Delay**. [Подбор, эффекты и визуал](Pickups.md)

## Боевая арена

1. Создай DataAsset класса `AeliteEncounterData` и добавь волны в **Waves**. В **Enemy Assets** укажи классы врагов. Повтор класса добавляет ещё одного врага. Настрой награды и задержку между волнами.
2. Размести `AeliteEncounterDirector` и `AeliteEnemySpawner` на уровне. У директора назначь **Encounter Data** и **Spawn Points**. Стрелка спавнера показывает направление появления врага. Добавь **Nav Mesh Bounds Volume**, покрывающий проходимую область.
3. Включи **Start On Overlap** и настрой **Start Trigger** либо вызывай **Start Encounter** из Blueprint. Ворота, выход и цели подключай к конкретному директору через их поля. Для второй арены создай второй набор директора, триггера и точек.
4. В волне с тремя врагами задай **Spawn Interval Seconds** 1 с и **Max Concurrent Enemies** 2. Проверь очередь до и после первой смерти. До запуска выполни **Validate Assets** для данных и **Map Check** для уровня. [События, награды и сброс](Encounters.md)

## Интерфейс

1. Открой `/Game/Aelite/UI/HUD/BP_AeliteHUD` и найди назначенный класс нужной панели.
2. При включённом `bUseDarkMateriaUI` открой `UI/HUD/WBP_DarkMateriaHUD` для боя и `UI/Menus/WBP_DarkMateriaMenu` для Tab. Колесо и смерть используют `WBP_WeaponWheel` и `WBP_DeathScreen`. Главное меню находится в `UI/Menus/WBP_MainMenu`.
3. В **Designer** измени Slot, Render Transform, кисти и цвета. Сохрани имена и типы `BindWidget`. Сверь поля, которые код обновляет в игре, и проверь назначение класса в активном HUD.
4. Скомпилируй Widget Blueprint при авторинге, сохрани его. Для визуальной приёмки в целевом рендере нужен разрешённый запуск. [Отрисовка, Tab, превью и 3D-карта](UI.md)

## Новая механика на C++

1. Найди владельца нужного состояния в [CLASS_MAP.md](CLASS_MAP.md). Если меняются только параметры или ресурсы, используй Blueprint или DataAsset. Для самостоятельного поведения выбирай компонент или наследника действующего базового класса.
2. Создай пару `.h/.cpp` в папке системы, например `Source/Aelite/Pickups/Effects/` для нового эффекта подбора. В этом примере наследуйся от `UAelitePickupEffect` и реализуй **CanApply** и **ApplyEffect**. Проверка возвращает возможность подбора, применение сообщает, был ли эффект фактически получен. Актор пикапа продолжает отвечать за доступность и респавн.
3. Настраиваемые параметры открой через `UPROPERTY`. Для вызова из Blueprint используй `BlueprintCallable`, для дешёвого чтения `BlueprintPure`, для события подписки `BlueprintAssignable`. Для UObject храни ссылку согласно владению. Очищай таймеры и подписки в `EndPlay` либо в эквивалентном конце жизненного цикла.
4. Добавь русскую шапку и описание ограничений. Собери `AeliteEditor Win64 Development`. Затем обнови строку карты классов и документ системы. [Стандарты C++ и Blueprint](CODING_STANDARDS.md)
