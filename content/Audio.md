# Звук в игре и интерфейсе

Нумерация совпадает с главой 12 [руководства дизайнера](manual/guide-01.md). Для синхронизации с оружием см. [Animation.md](Animation.md).

## 12.1 Как найти и заменить звук

**Ctrl+F**  Sound Wave, Sound Cue, Play Sound, Sound Class, Reimport

Все пути в главе начинаются с /Game/Aelite. В Content Browser это Content → Aelite. Начни с действия в левой колонке. В следующих разделах указаны готовые поля и текущие назначения. Если отдельного поля нет, указан способ подключения к событию Blueprint.
|Если нужно изменить звук|Куда перейти|
|---|---|
|Дэш, прыжок, шаги, крюк, уступ|§12.2. BP_AeliteCharacter и FootstepComponent|
|Кулаки, добивание, броня, смерть|§12.3. Компоненты героя и клипы Arden|
|Vesper, DB-666, дробь, хитмаркер|§12.4. Анимации, профили, снаряды и режимы огня|
|Замах, выстрел врага, босс|§12.5. Компоненты атаки и реакции противника|
|Пикапы, бочки, арены, музыка|§12.6. Объекты мира и директор столкновения|
|Меню, кнопки, громкость|§12.7. UMG Designer, HUD и DA_SettingsConfig|

### Одна замена или сразу все
1. Щёлкни правой кнопкой по звуку и открой Reference Viewer. Если запись нужна только одному объекту, импортируй её под новым именем и замени ссылку только у этого объекта. Reimport изменит звук у всех, кто его использует.
2. Для нового эффекта подготовь WAV PCM 16 бит, 48 кГц, без щелчков на краях. Для источника в мире выбери моно. Сохрани исходник в ArtSource/Audio или в каталоге исходников оружия. В Content Browser открой папку нужной механики, нажми Import и выбери WAV.
3. Открой Sound Wave. Для одиночного эффекта отключи Looping. Назначь Sound Class по §12.7. Прослушай, сохрани и перетащи ассет в нужное поле. В Blueprint нажми Compile и Save.

### Что именно играет

Sound Wave хранит запись. Sound Cue соединяет записи и управляет вариациями. У ассетов с префиксом SC_ проверь тип в подсказке. SC_Effects регулирует группу, SC_ArmorFootsteps_Clean выбирает шаг, SC_PelletImpact ограничивает одновременные попадания.

Чтобы сделать три варианта, создай Sound Cue в папке звуков механики. Перетащи в граф три записи. Подключи их к разным входам Random, затем соедини Random с выходом через Modulator. Включи Randomize Without Replacement. Для проверки несколько раз нажми Play Cue.

Для звука в мире выбери Play Sound at Location и задай Attenuation с подходящим радиусом. Для локального сигнала выбери Play Sound 2D. Если звук должен следовать за источником, используй Spawn Sound Attached. Для петли сохрани Audio Component и вызови Fade Out при завершении и отмене.

## 12.2 Движение персонажа

**Ctrl+F**  Dash Sound, Double Jump Sound, Footstep Cue, MeatHook, Mantle

Открой Player/BP_AeliteCharacter → Components → FootstepComponent. Для рывка и прыжка разверни Aelite → Movement Audio. Пустое поле отключает соответствующий эффект. Меняй звук здесь один раз для всех видов оружия и кулаков.
|Действие|Где менять и когда слышно|
|---|---|
|Дэш|Dash Sound → Audio/Player/Movement/S_Dash_V2. Звук запускается после успешного рывка. Нажатие при пустых зарядах должно быть тихим.|
|Второй прыжок|Double Jump Sound → Audio/Player/Movement/S_DoubleJump_V2. Срабатывает при успешном втором прыжке. Обычный прыжок, удержание и приземление его не повторяют.|
|Звук шага|Aelite → Footsteps → Footstep Cue → Audio/Player/Footsteps/SC_ArmorFootsteps_Clean. В узлах Wave Player замени S_ArmorStep_01_Clean…S_ArmorStep_05_Clean. Оставь Randomize Without Replacement. Тон и разброс громкости меняй в Modulator.|
|Громкость шагов|Volume на компоненте задаёт общий множитель шагов, сейчас 0,62. Sounds и Pitch Variation работают только при пустом Footstep Cue. Для полной тишины шагов установи Volume в 0.|
|Момент опоры|Для оружия открой Animation Set → Timing → Step Contact Phase. Раздели время касания на длину цикла. Вторая нога звучит через половину цикла. При отрицательной фазе действует First Contact Phase компонента. См. §3.7.|
|С кулаками|Без клипа ходьбы работает Step Distance, сейчас 278 см. В воздухе, на крюке, при рывке и подъёме шаги подавляются. Сначала проверь синхронизацию, затем меняй Minimum Interval.|

### Как добавить звук там, где поля нет

В Event Graph персонажа добавь Event BeginPlay → Bind Event to… и выбери событие. От красного пина Event создай Custom Event, затем подключи Play Sound 2D. Если BeginPlay уже используется, сохрани существующие связи. Не добавляй второй Play Sound поверх настроенного поля.

Обычный прыжок можно озвучить через On Sway Jumped с проверкой Jump Current Count = 1. Для касания земли используй Event On Landed. Для сигнала восстановления дэша в On Dash Charges Changed сравни новое число с предыдущим и пропусти начальную установку.

Для DB-666 слушай On Meat Hook State Changed. При Active = true начни звук тяги, при выключении останови его, даже если цели уже нет. Не запускай петлю на каждом BP_HookAnchor.

Для уступа используй On Mantle Started и On Mantle Finished. Звук успешного выхода проигрывай при Completed. ABP_Mantle перематывает FP_BoxMantle через Sequence Evaluator, поэтому уведомление на перемотанном участке может быть пропущено.

## 12.3 Кулаки, добивания и здоровье

**Ctrl+F**  Melee Swing Sound, Melee Hit Sound, Finisher Sound, On Damage Resolved

В Player/BP_AeliteCharacter выбери компонент в списке Components. Для движения рук открой Player/Arden/Boxer. У кулаков и добиваний доступны поля звука, в основной версии персонажа они пока пустые.
|Событие|Настройка и ограничения|
|---|---|
|Удар кулаком|MeleeComponent → Aelite → Melee → Impact → Melee Swing Sound звучит в начале удара. Melee Hit Sound играет в точке контакта, в том числе со стеной. Для реакции на потерю HP используй результат урона.|
|Начало добивания|FinisherComponent → Finisher Sound задаёт общий звук. В Animations → Glory Kill Animations разверни нужную запись. Её Sound имеет приоритет. Если очистить только это поле, вернётся общий звук.|
|Удар внутри клипа|В FP_GloryKill_DoubleCrush или FP_GloryKill_UppercutSmash поставь Play Sound на нужный кадр. Не перемещай игровой маркер Hit ради звука. Завершение добивания может означать отмену.|
|Потеря брони или HP|HealthComponent → On Damage Resolved → Break на выходе Context. Absorbed Armor больше нуля означает поглощение бронёй, Actual Health Damage больше нуля означает потерю здоровья. При одновременном уроне заранее выбери приоритет.|
|Смерть, лечение, ярость|На смертельном ударе проверь Killed и оставь один звук через On Death. Для лечения сравни старое и новое HP через On Health Changed. Сохрани Get Rage Fraction у ProgressionComponent. Сравни с новым значением в On Progression Changed. Не повторяй сигнал каждый кадр.|

### Как точно попасть в кадр
1. В Anim Blueprint найди нужное состояние и открой из него Anim Sequence либо соответствующий Montage. Для кулаков начни с ABP_Boxer и клипов FP_BoxPunchL или FP_BoxPunchR.
2. Поставь курсор на нужный кадр. На дорожке Notifies нажми правой кнопкой → Add Notify → Play Sound. Выбери маркер. В Details укажи Sound, Volume Multiplier и Pitch Multiplier. Для привязки к движущейся кости включи Follow и выбери сокет.
3. Прослушай клип, затем проверь атаку с переходом между состояниями. Если слышны два удара, проверь поле компонента и уведомления на Sequence и Montage. Удаляй только дублирующий звуковой маркер.

## 12.4 Оружие, дробь и подтверждение урона

**Ctrl+F**  Vesper D12, DB-666, VD12_Audio, FPShot, Impact Sound, Shot Sound

В Weapons открой VesperD12/BP_Weapon_VesperD12 или Shotgun/BP_Weapon_Shotgun. Найди активный клип в состоянии AnimGraph. Для замены только звука сохрани автомат состояний, игровые маркеры и время выстрела.

### Vesper D12

Открой Weapons/VesperD12 → FirstPerson → ABP_VesperD12. Клипы лежат в FirstPerson/Animations, записи в Audio. На дорожке VD12_Audio выбери уведомление Play Sound → Details → Sound.
|Что слышно|Где менять|
|---|---|
|Одиночный выстрел|A_VD_Fire_Upper и A_VD_Fire_Lower → S_VD12_Pulse. Для одинакового тембра замени обе ссылки. Если меняешь только верхний ствол, сравни два выстрела подряд.|
|Залп и пустой спуск|A_VD_Fire_Pair → S_VD12_Salvo. A_VD_DryFire → S_VD12_Reload. Несмотря на имя записи, это пустой спуск. Vesper расходует Shells напрямую.|
|Низкий удар залпа|FX → BP_Burst_VesperD12_Primary или BP_Burst_VesperD12_Salvo → Class Defaults → Burst → Audio. Kick Sound = S_VD12_Thump. Kick Volume и Kick Pitch меняют только этот слой.|
|Попадание|Projectiles → BP_Projectile_VesperD12_Primary или вариант Salvo. Impact Sound пуст. S_VD12_Hit есть в библиотеке. Его назначение добавит контакт со средой, включая стены.|

### DB-666

Открой Weapons/Shotgun → FirstPerson → ABP_FirstPerson. В Animations меняй время FP-уведомления. Звук меняй в DA_FP_Bastion → FX → Sounds по имени без FP. Один ключ меняет все клипы, которые его используют.
|Клип или ключ|Назначение|
|---|---|
|FP_FireL и FP_FireR|FPShot → Shot → S_Shotgun_Fire. Сохрани маркер, он также запускает визуальный эффект.|
|FP_Reload и FP_ReloadOne|Eject и Pump → S_Shotgun_Pump. Shell и Equip → S_Shotgun_Insert. Empty, Inspect и Latch → S_Shotgun_Dry. Для FPRelease ключ Release пока пуст.|
|BP_ShotgunPellet|Impact → Impact Sound = S_Shotgun_Impact. Громкость и тон задают Impact Sound Volume и Impact Pitch Range. Impact Sound Concurrency → SC_PelletImpact ограничивает число голосов.|

В режиме огня (BP_FM_VesperD12_Primary, BP_FM_VesperD12_Salvo или FM_Shotgun_Primary) поле Fire Mode → Presentation → Shot Sound подавляет звук ключа FPShot. Самостоятельный Play Sound у Vesper продолжит звучать. Не наслаивай второй выстрел. При анимированном виде начни с клипа, поля Fire Sound и Dry Sound в BP оружия предназначены для варианта без него.

У хитмаркера нет поля звука. Для сигнала используй On Impact оружия → Damaged. Столкновение без урона не засчитывай. При нескольких дробинах ограничь повторы через Sound Concurrency. Событие On Weapon Changed подходит для смены оружия, On Ammo Changed — для перехода к пустому запасу.

## 12.5 Враги TestKit и босс

**Ctrl+F**  Windup Sound, On Executed, Stagger Sound, Break Sound, Detach Sound

Для карты Training открой Development/Enemies/TestKit/Training. Выбери BP_Training_ с нужным окончанием Melee, Ranged, Heavy, Lance, Fan или Regent. Если звук нужен только боссу, меняй компонент у BP_Training_Regent. Перед правкой родителя проверь дочерние переопределения.
|Действие врага|Где искать звук или событие|
|---|---|
|Предупреждение об атаке|Выбери MeleeAttack или RangedTurret. У Heavy и Regent проверь также PrimaryMeleeAttack и StompAttack. В Attack → Presentation → Windup Sound укажи короткую запись. Она начинается в момент замаха. В этих вариантах поле пока пустое.|
|Выстрел, взмах, топот|Выбери нужную атаку → Details → Events → On Executed. В графе вызови Play Sound at Location с Get Actor Location врага. Событие подтверждает выполнение атаки. Для реакции на фактическую рану см. §12.3.|
|Контакт снаряда|Enemies/Shared/BP_EnemyBolt → Bolt → Effects → Impact Sound. Контакт со стеной также вызывает эффект. Для уникального снаряда создай дочерний BP и выбери его как Projectile Class нужной атаки.|
|Оглушение|StaggerComponent → Stagger → Presentation → Stagger Sound. Все шесть вариантов используют Enemies/Shared/Audio/S_EnemyCharge. Для одного врага меняй ссылку в компоненте.|
|Разрушение турели|У Heavy и Regent открой WeakPointComponent → Zones → Turret → Break Sound. Поле активно для Destructible. Сейчас играет тот же S_EnemyCharge. Общий Reimport изменит ещё и оглушение.|
|Отрыв части тела|На компоненте расчленения раскрой Dismemberment → Rules → нужное правило → Detach Sound. Проверь, не совпадает ли этот момент с уже озвученным Break Sound.|
|Ранение и смерть|Подпишись на On Health Changed с Damage Applied больше нуля. Для смерти доступно Event On Enemy Death. Если актор сразу исчезает, звук в точке смерти сможет доиграть без привязки к мешу.|
|Вторая фаза|У врага с включённой второй фазой подпишись на On Enraged. Ограничивай сигнал самим переходом. Музыка арены отдельно зависит от волны.|

### Пример для аниматора

Открой Development/Enemies/TestKit/A_TestEnemy_Walk и найди кадр контакта стопы с полом. Добавь Play Sound по §12.3. Клип общий, поэтому новый шаг услышат все его пользователи. Для отдельного тембра сделай копию клипа и назначь её в нужном варианте.

Для атаки с Montage поставь звук на собственную дорожку. Оставь маркер Hit и окно нанесения урона на своих местах. Не дублируй один и тот же взмах через On Executed и Notify.

## 12.6 Предметы, арены и музыка

**Ctrl+F**  Pickup Sound, On Picked Up, Explosion Params, On Encounter Completed, TR_LevelMusic
|Объект|Где менять или как подключить|
|---|---|
|Предмет на уровне|Pickups/Supplies → BP_Supply_Health, BP_Supply_Armor или BP_Supply_Shell → Class Defaults → Pickup → Audio → Pickup Sound. Срабатывает при успешном получении ресурса. Полный запас не должен давать ложный сигнал. У Supplies и Drops поля звука пока пусты.|
|Лут из врага|Pickups/Drops → BP_Loot_Health, BP_Loot_Armor или BP_Loot_Shell. Укажи Pickup Sound отдельно от предмета на уровне. Для удара о пол выбери Flight → On Projectile Bounce и пропусти повторы через Do Once. Подбор и приземление происходят в разное время.|
|Подбор оружия|Weapons/VesperD12/BP_WeaponPickup_VesperD12 и Weapons/Shotgun/BP_WeaponPickup_DB666 имеют событие On Picked Up. Вызови Play Sound at Location до удаления предмета или Play Sound 2D для получателя. Проверь, что экипировка не дублирует этот звук.|
|Бочка и запал|World/Props/ExplosiveBarrel/BP_ExplosiveBarrel → Barrel → Explosion → Explosion Params → Impact Sound. Сейчас это S_Shotgun_Impact. Для запала доступно On Fuse Started BP. Для взрыва не добавляй дубль через On Detonated BP.|
|Опасная зона|Для постоянного гула помести Ambient Sound у источника и настрой Attenuation. В Development/Tests/Health/BP_DamageZone проверь саму зону. Повторный урон озвучивается у жертвы через On Damage Resolved.|
|Бой и ворота|У директора выбери Events → On Encounter Started или On Encounter Completed. Для ворот BP_EncounterGate используй позицию самих ворот. Для волн есть On Wave Changed и On Wave Completed. On Enemy Spawned приходит для каждого моба. Сигнал выхода ставь до перехода карты в BP_EncounterExit.|
|Тотемы и награды|У Encounters/BP_SkirmishTotem используй события его директора. У Progression/BP_UpgradeTotem учитывай реальное изменение улучшения. On Progression Changed также срабатывает на ярость и валюту. Сравни значение до и после. Для ошибки нужен результат операции.|

### Музыка в Training

В World Outliner выбери Training → Audio → TR_LevelMusic. Меняй Track и Volume у нужного состояния. Exploration → S_LagrangeDrift, Combat → S_RelayPursuit, Intense → S_CoreBreach. Для новой карты используй один Audio/Music/Training/BP_LevelMusic_Training и размести директоров до старта.

Intense From Wave = 0 включает тяжёлую тему на последней волне многоэтапного боя. Одна волна остаётся в Combat. Между волнами музыка продолжается. При нескольких боях приоритет у Intense. После завершения последнего боя возвращается фон. Переходы и громкость приведены в §10.1.

Для петли окружения или сирены предусмотри остановку при On Encounter Completed, On Encounter Reset и On Encounter Failed. Музыку не запускай повторно через эти события.

## 12.7 Интерфейс и громкость

**Ctrl+F**  SC_UI, UMG, Hovered Sound, Pressed Sound, Menu Open Sound, DA_SettingsConfig

Открой UI/HUD/BP_AeliteHUD → Class Defaults → Aelite → UI → Audio. Menu Open Sound и Menu Close Sound управляют появлением и закрытием Tab и главного меню. Записи S_UI_Open_V2 и S_UI_Close_V2 лежат в Audio/UI. Переключение вкладок внутри открытого меню не должно повторять звук входа.

### Как заменить звук одной кнопки
1. Открой UI/Menus/WBP_MainMenu, WBP_DarkMateriaMenu или UI/HUD/WBP_DeathScreen. Для настроек выбери UI/Menus/Settings/WBP_SettingsHost, нужную панель или WBP_KeyBindRow.
2. В Designer выдели сам Button в Hierarchy. Раскрой Details → Style → Sound. Hovered Sound отвечает за наведение мышью, Pressed Sound за нажатие. Измени поле, нажми Compile и Save. Смена фокуса с геймпада сама по себе не является наведением мыши.
3. По умолчанию используются S_UI_Hover_V2 и S_UI_Press_V2. У ContinueButton главного меню и CharacterBack меню Tab нажатие оставлено пустым, поскольку их действие озвучивает закрытие панели. Для отключения отдельного сигнала очисти только его поле.

### Какие элементы ещё можно озвучить

Для ползунка выбери On Mouse Capture End или On Controller Capture End. Избегай запуска при каждом изменении значения. Для сигнала успешного сохранения дождись результата Apply. Pressed Sound означает только нажатие. Колесо оружия можно подключить к On Weapon Wheel Changed персонажа. Для открытия журнала и карты отдельного поля нет, их кнопки уже используют Style.
|Ползунок|Назначение в UI/Menus/Settings/DA_SettingsConfig|
|---|---|
|Music|Music Sound Class → SC_Music. Используется для трёх петель Training.|
|SFX|SFX Sound Class → SC_Effects. Назначен шагам, дэшу и второму прыжку. У старых записей оружия и S_EnemyCharge класс явно не задан. Проверяй Sound Class каждой добавляемой записи и Cue.|
|UI|UI Sound Class → SC_UI. Отдельно регулирует четыре сигнала меню. Для нового звука паузы назначь этот класс и проверь Is UI Sound.|
|Master и Voice|Общая громкость действует через аудиоустройство. Для Voice отдельный класс пока не назначен. Master Sound Mix → SMix_Aelite.|

### Если звук пропал или повторяется

Прослушай запись в Content Browser. Проверь активный BP, переопределения, Looping, Sound Class и значение ползунка после Apply. Для повторов сравни Notify, поле компонента и обработчик события. Отключай по одному источнику в копии. Для треска прослушай WAV отдельно и проверь резкие выбросы внутри записи.

## Музыка и шаги в Training

На карте `L_Slice01_Training` выбери в World Outliner `Training/Audio/TR_LevelMusic`. В Details у каждого состояния есть `Track` и `Volume`. Для новой карты перетащи один `/Game/Aelite/Audio/Music/Training/BP_LevelMusic_Training` и размести директоров до старта игры.

| Что происходит | Состояние и трек | Длина петли | Volume |
|---|---|---|---|
| Игрок исследует уровень | Exploration · S_LagrangeDrift | 80 с | 0,38 |
| Началась стычка или первая волна | Combat · S_RelayPursuit, синтвейв с арпеджио, 120 BPM | около 64 с | 0,46 |
| Идёт последняя волна многоэтапного боя | Intense · S_CoreBreach, синтвейв с плотным басом, 135 BPM | 64 с | 0,54 |

`AAeliteLevelMusic` регистрирует три трека в `UAeliteMusicSubsystem` этого мира и подписывается на события директоров. `Intense From Wave` равен 0 для последней волны. Положительное число выбирает первую тяжёлую волну по номеру от 1. Одноволновые стычки всегда используют Combat. При нескольких боях приоритет у Intense. Пауза между волнами сохраняет боевую тему. Смерть очередного врага внутри волны не перезапускает трек.

После завершения, сброса или ошибки последнего активного боя возвращается фон. `Exploration Fade` занимает 1,5 с, `Combat Fade` — 1,2 с. Музыка переключается плавно между самостоятельными петлями. У каждой темы свой старт, привязки к такту соседней композиции нет.

## Замена звука

1. Сохрани исходник в `ArtSource/Audio/Music/Training` и импортируй в соответствующую папку `/Game/Aelite/Audio`. Текущие WAV записаны в стерео, 48 кГц, 16 бит. Для музыки включи Looping и выбери `SC_Music`. Прослушай стык в конце петли.
2. Назначь трек в экземпляре актора. Чтобы поменять все карты с общими значениями, отредактируй Class Defaults и проверь локальные переопределения на экземплярах.
3. Для шагов используй короткие моно WAV без зацикливания в `Audio/Player/Footsteps`, класс `SC_Effects`. Они собраны в штатный Sound Cue `/Game/Aelite/Audio/Player/Footsteps/SC_ArmorFootsteps_Clean` (`Modulator` → `Random` с включённым `bRandomizeWithoutReplacement` → `S_ArmorStep_01_Clean…S_ArmorStep_05_Clean`). В `SoundNodeRandom.cpp` UE4.27 после сброса пула последняя проигранная ветка сразу помечается как использованная (`HasBeenUsed[NodeIndex] = true; NumRandomUsed = 1;`), поэтому повторов подряд нет даже на границе цикла. Назначь Cue в `BP_AeliteCharacter → FootstepComponent → Footstep Cue`. См. [синхронизацию с руками](Animation.md).
4. Проверь [настройки](Settings.md). В `DA_SettingsConfig` назначены `SMix_Aelite`, `SC_Music`, `SC_UI` и `SC_Effects`. Убавь Music, пройдись с оружием и убедись, что шаги слышны. Затем верни Music и убавь SFX.

## Диагностика

`GetMusicState()` выдаёт запрошенное состояние. Во время асинхронной загрузки `IsMusicPlaying()` подтверждает запуск текущего трека. Если тишина сохраняется, проверь наличие звука у процесса, назначение Track, громкость и отсутствие второго музыкального актора. Автопроверки описаны в [BUILD_AND_TEST](BUILD_AND_TEST.md).
