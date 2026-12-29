# ExplosiveBarrels — взрывные бочки с физикой и осколками

> Статус: актуально (R28) · Исходники: `Source/Aelite/World/AeliteExplosiveBarrel.h/.cpp` · Smoke: `Source/Aelite/Tests/AeliteExplosiveBarrelSmoke.cpp`

## 1. Назначение

Физические sci-fi взрывные бочки для боевых арен:
- получают урон через стандартный `ApplyDamage` / `ApplyPointDamage` (`UAeliteHealthComponent`);
- реагируют на попадания физическим импульсом и при низком HP переходят в пульсирующий запал (fuse);
- детонируют через существующий `UAeliteExplosionLibrary::ApplyRadialExplosion` (falloff-урон, отбрасывание, стаггер/falter, проверка укрытий, вспышка, след гари);
- поддерживают **цепную реакцию** с настраиваемой задержкой `ChainReactionDelay` (без синхронной рекурсии);
- оставляют **5 физических обожжённых осколков**, которые разлетаются, не мешают игроку/ИИ/NavMesh и **засыпают/замораживаются** через `DebrisFreezeAfterSeconds` (0 CPU после оседания);
- **0 постоянный `Tick`** (`PrimaryActorTick.bCanEverTick = false`).

## 2. Ассеты (`/Game/Aelite/World/Props/ExplosiveBarrel/`)

| Ассет | Назначение |
|---|---|
| `BP_ExplosiveBarrel` | Готовый Blueprint-актор (наследник `AAeliteExplosiveBarrel`), настроенный меш, материалы, след гари и 5 осколков |
| `SM_ExplosiveBarrel` | Sci-fi PBR бочка (`68.8 × 71.8 × 117.6 см`, 5 808 tris, `apply_unit_scale=True`, `FBX_SCALE_NONE`, `axis_forward='-Y'`, `axis_up='Z'`, исходник `ArtSource/Props/ExplosiveBarrel/ExplosiveBarrel_SciFi.blend`) |
| `SM_BarrelDebris_Base` | Обожжённый нижний остов (`bIsResidualBase = true`, остаётся на месте взрыва) |
| `SM_BarrelDebris_TopLid`, `_ShellA`, `_ShellB`, `_Ring` | 4 разлетающихся осколка корпуса/крышки/кольца |
| `M_ExplosiveBarrel` | Master PBR материал (2K BaseColor, Normal DirectX `-Y`, ORM, Emissive с параметром `EmissiveIntensity`) |
| `MI_ExplosiveBarrel_Debris` | Затемнённый обожжённый вариант для осколков (`ScorchAmount = 0.65`, `EmissiveIntensity = 0`) |
| `M_BarrelExplosionScorch` | Декаль гари на полу (`T_BarrelScorch_Decal`) |

## 3. Размещённые бочки

- **`L_Arena_VerticalTest`:** 5 бочек (`ExplosiveBarrel_01..05`) — тройка для цепной реакции перед стартом у дробовика и пара фланговых.
- В текущем блокауте Training бочек нет.

## 4. Настройка в Blueprint (без C++)

| Группа | Ключевые поля |
|---|---|
| `Aelite\|Barrel\|Health` | `StartingHealth` (45), `LowHealthFuseFraction` (0.45), `LowHealthFuseDuration` (1.6), `ChainReactionDelay` (0.12), `bDetonateOnHardImpact`, `HitPhysicsImpulse` |
| `Aelite\|Barrel\|Explosion` | `ExplosionParams` (`BaseDamage = 135`, `InnerRadius = 150`, `OuterRadius = 450`, `KnockbackImpulse = 1050`, `StaggerDamage = 75`, `bTriggerFalter`, `ImpactEffect`, `ImpactSound`) |
| `Aelite\|Barrel\|Visual` | `EmissiveParamName` (`EmissiveIntensity`), `IdleEmissiveIntensity` (3.5), `FuseEmissivePeak` (18), `bSpawnFlashLight`, `ScorchDecalMaterial` |
| `Aelite\|Barrel\|Debris` | `DebrisPieces` (массив `FAeliteBarrelDebrisPiece`), `DebrisLaunchSpeed` (520), `DebrisUpwardBias` (360), `bPersistDebris` (true), `DebrisFreezeAfterSeconds` (6.0), `DebrisLifeSpan` (0 = навсегда), `MaxDebrisInWorld` (60), `bDebrisBlocksPawn` (false) |
| `Aelite\|Barrel\|Respawn` | `bDestroyOnDetonate` (true), `RespawnDelay` (0 = без респавна) |

События Blueprint: `OnBarrelFuseStarted`, `OnBarrelDetonated`, `OnFuseStartedBP`, `OnDetonatedBP`. Функции: `DetonateNow`, `StartFuse`, `TriggerChainDetonation`, `IsDetonated`, `IsFuseActive`.
