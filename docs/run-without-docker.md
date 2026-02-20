# Запуск без Docker

Если Docker не запускается, можно проверить проект через Node.js.

## Требования

- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **PostgreSQL** — локально или облачный (Supabase, Neon — бесплатный тариф)

---

## Вариант 1: Облачная БД (без установки PostgreSQL)

1. Создайте БД на [Supabase](https://supabase.com) или [Neon](https://neon.tech)
2. Скопируйте Connection String (типа `postgresql://user:pass@host:5432/db`)
3. Создайте `.env` в папке проекта:

```env
DATABASE_URL=postgresql://ВАША_СТРОКА_ПОДКЛЮЧЕНИЯ
TELEGRAM_BOT_TOKEN=          # опционально
BITRIX24_WEBHOOK_URL=        # опционально
```

4. Выполните `init.sql` в БД (через веб-консоль Supabase/Neon или `psql`)

---

## Вариант 2: Локальный PostgreSQL

Если PostgreSQL установлен локально:

```powershell
# Создать БД и пользователя (в psql)
psql -U postgres -c "CREATE USER realty WITH PASSWORD 'realty_secret';"
psql -U postgres -c "CREATE DATABASE realty_automation OWNER realty;"
psql -U realty -d realty_automation -f database/init.sql
```

В `.env`:
```env
DATABASE_URL=postgresql://realty:realty_secret@localhost:5432/realty_automation
```

---

## Запуск API

```powershell
cd realty-automation\api
npm install
npm run dev
```

API: http://localhost:3000

Проверка:
```powershell
curl http://localhost:3000/health
curl "http://localhost:3000/api/offers/best?city=Москва"
```

---

## Запуск Telegram-бота (опционально)

В отдельном терминале:

```powershell
cd realty-automation\telegram-bot
npm install
$env:TELEGRAM_BOT_TOKEN="ваш_токен_от_BotFather"
$env:API_URL="http://localhost:3000"
npm run dev
```

---

## Добавить тестовые данные

Через API (если есть endpoint) или напрямую в БД:

```sql
INSERT INTO offers (external_id, source, type, city, address, price, area_sqm, rooms)
VALUES ('test-1', 'manual', 'sale', 'Москва', 'ул. Тестовая, 1', 10000000, 65, 3);
```
