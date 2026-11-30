# Інформаційна система «Майстерня творчості» (Варіант 19)

Практична робота з модуля 2 (Веб-технології та веб-дизайн).
Виконав: **Кучерявенко Олексій Вікторович**, група **АІ-243**, варіант **19**.

## 1. Предметна область (Варіант 19)
- **Category (Вид творчості):** `id`, `name` (Кераміка, Малювання, Текстиль).
- **Resource (Творче заняття):** `id`, `categoryId`, `title`, `description`, `priceMinor` (копійки), `available` (місць), `isActive`, `version`, `tags` (0..5), `details: { startsAt: string (UTC ISO 8601), difficulty: 'Beginner' | 'Intermediate' | 'Advanced' }`.
- **Request (Бронювання заняття):** `id`, `resourceId`, `quantity` (місце учасника), `status` (`Active` | `Cancelled`), `unitPriceMinor`, `totalMinor`, `customerCode`, `createdAt`.
- **Предметний запит:** `categoryId`, `field=difficulty`, `value`, `dateFrom`, `dateTo`, `minAvailable=N`, `sort=dateAsc`.

## 2. Запуск трьох процесів

### Термінал 1 — Backend API (порт 4000, Варіант 19)
```bash
cd Starter_API
node server.mjs --variant 19 --port 4000
```

### Термінал 2 — React-клієнт (порт 5173)
```bash
cd react-client
cp .env.example .env
npm install
npm test
npm run dev
```

### Термінал 3 — Angular-клієнт (порт 4200)
```bash
cd angular-client
npm install
npm test
npm start
```
