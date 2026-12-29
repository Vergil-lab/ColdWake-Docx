# Подбор, добыча и объекты мира

## 8.1 Как выдать одну или несколько наград

*Для поиска — PickupEffectClass, Payload, CustomRewards, PickupRadius, AnimationRadius, RespawnDelay*

В `Pickups/` скопируй `BP_Health_Pickup`, `BP_Armor_Pickup` или `BP_ShotGunAmmo_Pickup`. Для выдачи нового оружия нужен отдельный BP из [§5.1](guide-05.md#51-как-собрать-вариант-оружия-и-положить-его-на-карту). Сначала подбирай предмет с неполной шкалой.

| Задача | Что изменить |
| --- | --- |
| Одна награда | Выбери Pickup Effect Class и Payload → Amount, Ammo Type. У оружия укажи тот же тип. Для выдачи нескольких наград включи Use Custom Rewards. Refill All Ammo заполнит все пулы и сохранит заряды в магазинах. |
| Набор наград | Включи `bUseCustomRewards`. В `CustomRewards` задай Health Amount 25 и Armor Amount 10. Этот путь заменяет одиночный эффект. Можно добавить Ammo, Currency, Upgrade Cores и Rage. |
| Только полный комплект | При `bRequireAllApplicable` каждая настроенная награда должна быть применима. Без флага достаточно одной. Проверь полные HP при неполной броне. |
| Повторный подбор | Сними `bDestroyOnPickup` и поставь `RespawnDelay = 5`. Отойди, дождись появления и зайди повторно. Нулевая задержка не запускает повтор. |

`PickupRadius` задаёт сбор. `AnimationRadius` ограничивает область покачивания при `bAnimateIdle`. Отобрази вторую сферу через `bShowAnimationRadiusInEditor`. Высоту подстрой в Hover Height, вращение в Spin Speed Deg.

## 8.2 Как различить обычный дроп и награду за добивание

В Drop Component стрелка включи `bAutoSpawnOnDeath`. Скопируй две таблицы из TestKit. В `DropTable` укажи копию `DA_Drop_TestEnemyAmmo`, в `FinisherDropTable` копию `DA_Drop_TestEnemyFinisher`. Без второй таблицы используется первая.

В Entries настрой PickupClass, Chance, MinCount и MaxCount. Проверь MaxTotalDrops. Флаги `bOnlyOnFinisher` и `bOnlyOnNormalKill` взаимоисключающие. Для баллистики назначь `BP_Loot` из `Pickups/Drops`. Отличия от стационарного предмета и проверка разлёта описаны в [§2.6](guide-02.md#26-training--маршрут-бои-и-добыча).

> **Контроль**
>
> Обычный пример даёт 1–2 пачки и аптечку с шансом 45%. После добивания ожидай 2–3 пачки, 1–2 аптечки и шанс 75% на броню. Для проверки каждой строки временно задай шанс 1 на копии.

## 8.3 Как настроить бочку и цепную реакцию

*Для поиска — BP_ExplosiveBarrel, ExplosionParams, ApplyRadialExplosion, Scorch, Debris, урон по площади*

1. Возьми `World/Props/ExplosiveBarrel/BP_ExplosiveBarrel`. Расставь две копии на расстоянии 250 см. Одну пару оставь на открытом месте, вторую раздели стеной, блокирующей Visibility.
2. На первой бочке проверь `StartingHealth = 45`. После одного попадания на 36 останется 9 HP. Это ниже `LowHealthFuseFraction = 0.45`. Убедись, что свечение меняется до взрыва через `LowHealthFuseDuration = 1.6` с.
3. Сравни задержку подрыва второй бочки с `ChainReactionDelay = 0.12` с. Отдельно проверь смертельный выстрел и сильное столкновение с `bDetonateOnHardImpact`.

| Explosion Params бочки | Что проверять |
| --- | --- |
| `BaseDamage`, `MinimumDamage` | 135 в центре и минимум 25 у края. `DamageFalloff` меняет спад между радиусами. |
| `InnerRadius`, `OuterRadius` | 150 и 450 см. Сравни центр, промежуточную точку, область за пределами взрыва и цель за укрытием. |
| `DamagePreventionChannel` | Проверь Visibility у стен и декора. `SelfDamageScale` задаёт множитель урона себе. |
| `KnockbackImpulse`, `UpwardLift` | Горизонтальный толчок и подъём. `StaggerDamage` задаёт вклад в оглушение. |
| `ImpactEffect`, `ImpactSound` | Сопоставь эффект и звук с радиусом опасности. След на полу задаёт `ScorchDecalMaterial`. Число обломков ограничь `MaxDebrisInWorld`. |

Для собственного взрыва вызови `ApplyRadialExplosion` один раз. Передай Origin, параметры, Damage Causer, контроллер игрока в Instigated By и список Ignored Actors. Проверь, что за убийство врага начислилась одна награда.

## 8.4 Как сделать опасную поверхность

В `Development/Tests/Health/BP_DamageZone` подгони `DamageVolume` под опасную область. Видимая поверхность `ZoneMesh` должна совпадать с её границей. Базовые `DamagePerTick = 25` и `DamageInterval = 0.75` с относятся к игроку.

> **Контроль**
>
> Зайди в зону с бронёй и выйди после первого тика. За её границей урон должен прекратиться. Повтори вход и проверь возрождение вне опасной области.
