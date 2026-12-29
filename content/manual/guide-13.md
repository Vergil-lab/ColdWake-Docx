# Контроллеры, анимация и проверка настроек

## 13.1 Нативный ввод DualSense по Bluetooth (без Steam Input и DS4Windows)

Для Sony DualSense (054C:0CE6) используется HID на Win64. В Development выполни `Aelite.InputDiag`. Проверь Connected, Transport, ReportBytes и рост Decoded при нажатии. Форматы Bluetooth — 0x01 и 0x31, USB — 0x01. Если после быстрого переподключения ввода нет, сравни Arrivals, Removals и ReconnectCount. Сначала исключи виртуальный XInput. `Aelite.DualSense.DedupeWithXInput 1` подавляет HID при любом занятом слоте XInput. `Aelite.DualSenseSelfTest` проверяет декодер отдельно от физического подключения.

## 13.2 Проверка кистей в ABP_Mantle

В Class Defaults включи Enable Hand IK. Для каждой руки Contact Start и Contact End задают полный контакт в долях подъёма. Начни с 0,22 и 0,58. Blend 0,16 смягчает вход и выход. Для более раннего касания левой рукой уменьши только её Contact Start. В Preview двигай Preview Progress от 0 до 1.

В PIE выбери активный экземпляр через Debug Filter. Left Contact и Right Contact показывают наличие опоры, Left Alpha и Right Alpha — влияние IK. Если одна кисть висит, проверь Contact Offset и Probe Height. Max Correction ограничивает сдвиг от клипа, Max Wrist Angle ограничивает поворот. Без опоры эта рука следует клипу. Mantle Duration в персонаже меняет время всего подъёма.

## 13.3 Общие пулы патронов, валидация тотемов и графов AnimBP

Начни с Class Defaults → Aelite → Ammo. Vesper забирает патроны из Shells при выстреле, DB-666 при переломе. Оба используют один запас. Выбери Ammo Type на пикапе и Wave Ammo Type в данных стычки. Для Custom проверь имя и наличие пула у игрока. При ошибке имени предмет должен остаться на месте.

В тотеме выбери Upgrade Id из списка. Map Check укажет на повтор или неверный идентификатор. При пустом списке проверь GameMode карты, Default Pawn Class и Upgrades у игрока.

В `ABP_Boxer` открой автомат Boxer. В режиме отладки проверь переходы Idle → Move → Idle и поочерёдные PunchLeft и PunchRight. Урон и паузу между ударами настраивай в персонаже и MeleeComponent.

## 13.4 Как быстро проверить после правок

- Нажми Compile и Save в трёх ABP. Запусти Validate Assets для `DA_FP_*` и Map Check на уровне.
- В PIE выбери активный AnimBP через Debug Filter. У Vesper сравни одиночный огонь и залп. У DB-666 опустоши оба ствола при достаточном запасе Shells и проверь один перелом и возврат в Ready.
- Для DualSense по Bluetooth нажми PS и выполни `Aelite.InputDiag`. Сценарии проверки описаны в [docs/BUILD_AND_TEST.md](../BUILD_AND_TEST.md) и [docs/Animation.md](../Animation.md).
