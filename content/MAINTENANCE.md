# Сопровождение проекта

## Совместимость и владельцы

| Участок | Что учитывать при изменениях |
|---|---|
| Оружие | `AAeliteWeaponBase` подтверждает расход после исполнения `PrimaryFireMode` / `AlternateFireMode` (`UAeliteWeaponFireMode`). Legacy-поля `FireMode`/`bHitscan`/`AAeliteCarbine` удалены в R39. `BP_Weapon_Shotgun` использует `FM_Shotgun_Primary` (20/10 дробин), `BP_Weapon_VesperD12` — `BP_FM_VesperD12_Primary` и `BP_FM_VesperD12_Salvo`. Проверяй общий пул Shells в [Weapons](Weapons.md). |
| Враги | Выбор атаки работает через `UAeliteEnemyAttackComponent`. `bIsBoss` и `bHasSecondPhase` независимы от `EnemyRole`. Токены назначаются конкретной атаке. Для Runner, Gunner, Heavy и Colossus штатно `TokenPool = None`. Для проверки лимитов используй [TestKit](Enemies.md). |
| Игрок и инвентарь | Политика в `AAeliteGameModeBase` по умолчанию сбрасывает прогресс. `KeepSessionProgression` использует `AAelitePlayerState` и уровни по Id. Тестовые `WeaponAsset` и `PreviewMeshAsset` загружаются по мягким ссылкам. Сохранение разблокированных слотов при смерти требует отдельной проверки. [Прогрессия](Player.md) |
| Волны | Волны используют только `FAeliteWave.EnemyAssets` (`Enemies` удалено в R39). `Wave 0` предзагружается в `BeginPlay()`. Награда волны один раз пополняет `WaveAmmoType` игрока даже до подбора оружия. |
| Настройки и UI | `AAeliteWeaponTestHUD` передаёт карту и радар в `UAeliteArenaMapController`, превью в `UAeliteWeaponPreviewStudio`. `UAeliteSettingsSubsystem` проверяет `SchemaVersion` и сообщает результат записи. `RegressionSmoke` использует отдельный слот. `EQUIP` и `LOAD GAME` пока заглушки. |
| Анимация | У ожидающего действия один владелец, который держит ссылку на `UAeliteMontageAction`. Notify сопоставляются с мешем, AnimInstance, ID Montage и именем. Смена/смерть и `EndPlay` очищают состояние. Игровые патроны и урон принадлежат механике. |
| Интерфейс | В штатном HUD экранные эффекты рисует UMG, у пользовательских HUD без соответствующего виджета остаётся Canvas. Имена BindWidget должны совпадать с деревом. |
| Тесты | Имя `Aelite.ShieldWeaponSmoke` сохранено как совместимая команда оружейных проверок. Исторический сценарий готовит отдельную конфигурацию. |

## Что подтверждает проверка

Финальный `Current` R50 прошёл 8/8. Для R51 подтверждены сборка Win64 Shipping и целостность пакета. Визуальный паритет HUD, игровые Montage, звук, сохранение и плавность на целевом железе проверяются вручную. [Ручная проверка R51](ACCEPTANCE.md) · [Команды](BUILD_AND_TEST.md).

Для повседневной работы пользуйся [рецептами авторинга](AUTHORING.md) и [картой классов](CLASS_MAP.md).
