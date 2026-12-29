# Руководство по настройке интерфейса DarkMateria (без кода и без ИИ)

Все элементы интерфейса DarkMateria сделаны так, чтобы **непрограммист** мог спокойно менять **цвета, размеры, расположение, текстуры, тексты и иконки клавиш (KB/M ↔ DualSense)** прямо в Unreal Engine 4.27 Editor.

---

## 1. Где лежат все виджеты (UMG Designer)

Открой **Content Browser** и перейди в папку `/Game/Aelite/UI/`:

| Файл | За что отвечает |
|---|---|
| `Menus/WBP_MainMenu` | Главное меню (кнопки `CONTINUE / NEW GAME / LOAD GAME / SETTINGS / CREDITS / QUIT`, индикатор, фон, нижние подсказки) |
| `Menus/WBP_DarkMateriaMenu` | Тактическое меню по `TAB` (`CHARACTER`, `INVENTORY`, `MAP`, `LOGS`, `SETTINGS`, карточки, полосы HP/Armor/Rage, ноды улучшений, футер) |
| `HUD/WBP_DarkMateriaHUD` | Боевой HUD в игре (блок цели, радар, шестигранное ядро `HexCore`, полосы брони и здоровья, блок патронов, 3 ромба способностей) |
| `Menus/Settings/WBP_SettingsHost` | Общее окно настроек (шапка, вкладки, кнопки `APPLY / REVERT / RESET TAB / RESET ALL / BACK`) |
| `Menus/Settings/WBP_SettingsGraphics` | Вкладка «Графика» |
| `Menus/Settings/WBP_SettingsAudio` | Вкладка «Звук» |
| `Menus/Settings/WBP_SettingsAccessibility` | Вкладка «Доступность» |
| `Menus/Settings/WBP_SettingsControls` | Вкладка «Клавомышь / Ремаппинг» |
| `Menus/Settings/WBP_SettingsGamepad` | Вкладка «Геймпад / DualSense» |
| `Menus/Settings/WBP_SettingsInterface` | Вкладка «Интерфейс / HUD» (соотношение сторон, отступ, размер, прозрачность, цвета, вкл/выкл элементов) |
| `Menus/Settings/WBP_KeyBindRow` | Шаблон одной строки привязки клавиши |
| `Menus/Settings/DA_SettingsConfig` | Палитры цветов HUD (`HudAccentColors`, `HudArmorColors`, `HudHealthColors`, `CrosshairColors`), разрешения и пресеты |
| `Widgets/WBP_InputPrompt` | Перетащи этот Widget Blueprint из Content Browser для подсказок клавиатуры и геймпада. [Как избежать вылета Hierarchy](designer.md#как-безопасно-редактировать-подсказки-в-umg) |
| `Data/DA_InputGlyphs` | **Единая таблица всех иконок клавиш** для клавиатуры/мыши и геймпада |
| `Textures/DarkMateria/` | Все текстуры интерфейса (`T_DM_HUD_*`, `T_DM_Kit_*`, `T_Glyph_PS_*`, `T_Glyph_KB_*`) с 4× суперсэмплингом и трилинейными мипмапами (без TAA движка) |

---

## 2. Как менять расположение, размеры, шрифты и прозрачность

1. Дважды кликни по нужному `WBP_*` (например, `WBP_DarkMateriaHUD`).
2. Откроется **UMG Designer** (вкладка **Designer** справа сверху).
3. Кликни на любой элемент на экране или в дереве **Hierarchy** слева.
4. Перетаскивай мышью, меняй размер за маркеры или задавай точные значения в панели **Details** справа:
   - **Slot (Canvas Panel Slot)** → `Position X/Y`, `Size X/Y`, `Anchors`, `Alignment`.
   - **Appearance** → `Color and Opacity`, `Brush` (текстура, `Draw As: Box / Image`, `Margin`, `Tint`).
   - **Font** (у текстов) → `Size`, `Typeface` (`Regular`, `Bold`, `Light`), `Letter Spacing`.
5. Нажми **Compile** → **Save**.

> **Важно**
>
> Не удаляй и не переименовывай обязательные привязки вроде `HealthBar`, `ArmorBar`, `TabBtn0..5`, `ApplyBtn`, `BackBtn` — просто двигай, меняй размер, стиль или скрывай (`Visibility = Collapsed`).

---

## 3. Как менять цвета и параметры поведения (Class Defaults)

В каждом `WBP_*` нажми кнопку **Class Defaults** на верхней панели — справа появятся готовые настройки с русскими и английскими подсказками:

- **`WBP_DarkMateriaMenu`**:
  - `AccentColor`, `NormalColor`, `DimColor`, `InsufficientColor`, `SuccessColor`, `NodeSelectedTint`
  - `LogScrollStepPixels` (шаг прокрутки журнала правым стиком)
  - `SubTabCategories`, `BrandText`, `RotateHintLabel`
- **`WBP_DarkMateriaHUD`**:
  - `HealthNormalColor`, `HealthCriticalColor`, `HealthCriticalThreshold`, `ArmorColor`
  - `AbilityReadyColor`, `AbilityCooldownColor`, `RadarEnemyColor`, `RadarPlayerColor`
  - `bShowCrosshair`, `CrosshairColor`
- **`WBP_MainMenu`**:
  - `ActiveItemTextColor`, `InactiveItemTextColor`, `StatusSuccessColor`, `StatusWarnColor`
  - `IndicatorLerpSpeed`, `NewGameMapPath`, `GameTitle`, `VersionText`
- **`WBP_SettingsHost`** и вкладки (`WBP_SettingsGraphics` и др.):
  - `ActiveTabColor`, `InactiveTabColor`, `FocusedButtonTint`
  - `FocusedRowHighlightColor`, `FocusedRowTexturePath` (подсветка строки при навигации с геймпада)
  - `bInvertRightStickScrollY`, `ScrollStepPixels`, `bAcceptShoulderKeysForTabs`

---

## 4. Как менять иконки клавиш (KB/M ↔ DualSense)

Подсказки клавиш переключаются **автоматически** при любом нажатии кнопки/клавиши или движении стика/мыши (порог защиты от дрифта настраивается в `UAeliteInputPromptSubsystem`).

Чтобы заменить любую иконку:
1. Открой `/Game/Aelite/UI/Data/DA_InputGlyphs`.
2. Найди нужное действие в списке `Glyphs` (`Back`, `Select`, `TabPrev`, `TabNext`, `SubTabPrev`, `SubTabNext`, `Upgrade`, `Equip`, `Apply`, `ResetTab`, `Navigate`, `Scroll`, `Rotate`, `AbilityDash`, `AbilityHook`, `AbilityUtil`, `MapOrbit`, `MapPan`, `MapZoom`, `MapReset`).
3. Поменяй:
   - `KBTexture` / `KBAspect` / `KBLabel` — для клавиатуры и мыши.
   - `GamepadTexture` / `GamepadAspect` / `GamepadLabel` — для геймпада.
4. Нажми **Save**. Изменения сразу применятся во **всех** меню и в HUD.

Чтобы проверить оба режима в игре без перетыкания геймпада, введи в консоли (`` ` ``):
- `Aelite.ForceInputDevice kbm` — показать подсказки клавомыши.
- `Aelite.ForceInputDevice gamepad` — показать подсказки DualSense.
- `Aelite.ForceInputDevice auto` — вернуть автоматическое переключение.

---

## 6. Настройки вкладки `INTERFACE` (прямо в игре)

Игрок может менять внешний вид боевого HUD в настройках (вкладка **`INTERFACE`** — доступна и из `TAB`, и на **весь экран** из главного меню `SETTINGS`):
- **Aspect Ratio Layout**: `AUTO` / `16:9 SAFE` / `21:9 WIDE` / `4:3 COMPACT`.
- **Edge Safe Margin**: отступ от краёв экрана (`0%–200%`).
- **HUD Scale**: размер HUD (`75%–135%`), масштабируется строго от углов экрана.
- **HUD Opacity**: прозрачность HUD (`25%–100%`).
- **Crosshair Scale**: масштаб прицела (`60%–200%`).
- **Colors**: `ACCENT`, `ARMOR`, `HEALTH`, `CROSSHAIR` (палитры настраиваются в `/Game/Aelite/UI/Menus/Settings/DA_SettingsConfig`).
- **Element Visibility**: отдельные переключатели `ON/OFF` для блока здоровья и шлема Rage, карточки цели, радара, панели оружия и патронов, способностей, прицела, метки цели и подсказок клавиш.
- Все параметры сохраняются в `AeliteUserSettings.sav` и применяются мгновенно при нажатии **APPLY**.

---

## 7. Как поменять стиль кнопок, строк и полос (перегенерация UI Kit)

Все текстуры стиля лежат в `ArtSource\UI\DarkMateria\` и генерируются скриптом:
- `Tools/GenerateDarkMateriaUIKit.ps1` — рисует все асимметричные плоские кнопки, строки, slanted-полосы HP/Armor/Rage/Upgrade, слайдер, рамки и глифы **без глянца**.
- `Tools/CreateDarkMateriaUI.py` — импортирует текстуры в UE4, обновляет `DA_InputGlyphs` и пересобирает все `WBP_*`.

> **Внимание**
>
> Скрипт `CreateDarkMateriaUI.py` запускается с `bForceRebuild=True` и **перезаписывает ручные правки расположения в UMG Designer**. Если ты уже настроил вёрстку руками, для замены одной текстуры просто сделай **Reimport** нужного PNG в `/Game/Aelite/UI/Textures/DarkMateria/` — вся твоя вёрстка сохранится!
