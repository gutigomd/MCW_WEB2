# Протокол ручної перевірки C01–C18 (Варіант 19: Майстерня творчості)
Виконав: Кучерявенко Олексій Вікторович, група АІ-243

| Код | Сценарій | React | Angular | Доказ / Примітка |
|---|---|---|---|---|
| C01 | Відтворюваний старт (`npm ci`, запуск 3 процесів, `build`) | PASS | PASS | `npm run build` без помилок TS; API стартує на `:4000 --variant 19` |
| C02 | Спільні дані (ID, ціни, залишки між клієнтами) | PASS | PASS | Обидва клієнти читають `res-01..res-24`, зміни видно після reload |
| C03 | URL і навігація (прямий URL, F5, Back/Forward, 404) | PASS | PASS | `/workshops/res-03` відкривається напряму; невідомий URL -> 404 |
| C04 | Фільтри і сторінки (`categoryId`, `difficulty`, `dateFrom/To`, `minAvailable`, `sort=dateAsc`) | PASS | PASS | Усі фільтри в URL; зміна фільтра скидає `page=1` |
| C05 | Гонка запитів (`delayMs` + швидке введення пошуку) | PASS | PASS | React: `useDebouncedValue` + RTK Query ключ; Angular: `debounceTime` + `switchMap` |
| C06 | Помилка і відновлення (`fail=500` -> повтор) | PASS | PASS | Відображається блок помилки (не порожній список), кнопка повтору відновлює дані |
| C07 | Створення ресурсу (валідні `startsAt`, `difficulty`, `tags`) | PASS | PASS | Створено заняття з `difficulty=Intermediate` і 2 тегами, з'явилось у каталозі |
| C08 | Межі форми (невалідна ціна, 6 тегів, дубль тегів) | PASS | PASS | Помилки біля полів, введення користувача не очищується |
| C09 | Конфлікт редагування (2 вкладки з `version: 1` -> PATCH -> `409`) | PASS | PASS | Друга вкладка отримує `409 VERSION_CONFLICT`, дані збережено, запропоновано перечитати |
| C10 | Успішна заявка (залишок 5 -> бронювання 4 -> залишок 1) | PASS | PASS | `totalMinor = 4 * unitPriceMinor`, ціна зафіксована |
| C11 | Недостатній залишок (`409 INSUFFICIENT_AVAILABILITY`) | PASS | PASS | Залишок не стає від'ємним, фальшивого успіху немає |
| C12 | Повтор створення з тим самим `Idempotency-Key` | PASS | PASS | Повторний клік заблоковано `pending`; однаковий ключ повертає існуючу заявку |
| C13 | Повтор скасування заявки | PASS | PASS | Перше скасування повертає `quantity`, друге не збільшує `available` вдруге |
| C14 | Архівування ресурсу (`DELETE /api/resources/:id`) | PASS | PASS | З `Active` заявками -> `409 ACTIVE_REQUESTS`; після скасування -> `isActive=false` |
| C15 | Узгоджений стан між екранами | PASS | PASS | Інвалідація тегів RTK Query / оновлення сигналів у `WorkshopStateService` |
| C16 | Доступність і розміри (360 px та 1280 px, Tab, labels) | PASS | PASS | Адаптивна сітка без горизонтального переповнення, видимий `:focus-visible` |
| C17 | Guards і життєвий цикл (`CanDeactivate`, lazy chunk, `demoRole`) | PASS | PASS | Lazy chunk підтверджено у збірці; `CanDeactivate` попереджає про незбережене |
| C18 | Семантика даних (UTC `startsAt`, `createdAt`, нульова ціна, копійки) | PASS | PASS | `DateOnly` відсутній (N/A для В19); `startsAt` і `createdAt` відображаються в UTC |
