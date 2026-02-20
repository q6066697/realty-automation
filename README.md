# Realty Automation

Комплексная автоматизация агентства недвижимости: сбор данных, публикации, CRM и Telegram-бот.

## Возможности

| Модуль | Описание |
|--------|----------|
| **REST API** | Выдача объявлений, приём заявок, запуск парсинга |
| **Bitrix24** | Автоматическое создание лидов в CRM |
| **Telegram-бот** | Выдача лучших предложений по городу по запросу |
| **Парсинг** | Планировщик сбора объявлений (заготовка под Avito, ЦИАН) |
| **n8n** | Опциональные визуальные workflow |

## Требования

- **Docker** и **Docker Compose** (или Node.js 18+ для запуска без Docker)
- **PostgreSQL** (через Docker или облачный Supabase/Neon)

## Быстрый старт

```bash
git clone https://github.com/q6066697/realty-automation.git
cd realty-automation

cp .env.example .env
# Добавьте TELEGRAM_BOT_TOKEN и BITRIX24_WEBHOOK_URL (по необходимости)
```

### Вариант 1: Docker

```bash
# PostgreSQL + API (достаточно для проверки)
docker-compose up -d

# + Telegram-бот (нужен TELEGRAM_BOT_TOKEN)
docker-compose --profile bot up -d

# + n8n (визуальные workflow)
docker-compose --profile n8n up -d
```

**URL после запуска:**

| Сервис | URL |
|--------|-----|
| API | http://localhost:3000 |
| n8n | http://localhost:5678 |
| PostgreSQL | localhost:5432 |

### Вариант 2: Без Docker

См. [docs/run-without-docker.md](docs/run-without-docker.md) — запуск через Node.js и облачную PostgreSQL (Supabase, Neon).

## Проверка работы

```bash
curl http://localhost:3000/health
# → {"status":"ok"}

curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Тест","phone":"+79001234567","source":"website"}'
# → {"success":true,"id":"..."}
```

Добавить тестовое объявление в БД:

```bash
docker-compose exec postgres psql -U realty -d realty_automation -c \
  "INSERT INTO offers (external_id, source, type, city, address, price) VALUES ('test-1', 'manual', 'sale', 'Москва', 'ул. Тестовая, 1', 10000000);"
```

Проверка выдачи: `curl "http://localhost:3000/api/offers/best?city=Москва"`

## Конфигурация

Основные переменные в `.env`:

| Переменная | Описание |
|------------|----------|
| `DATABASE_URL` | PostgreSQL connection string |
| `TELEGRAM_BOT_TOKEN` | Токен от [@BotFather](https://t.me/BotFather) |
| `BITRIX24_WEBHOOK_URL` | Входящий webhook (Настройки → Разработчикам → Входящий webhook) |
| `PARSE_SOURCES` | Источники парсинга через запятую (по умолчанию: avito,cian) |

Полный список — в [.env.example](.env.example)

## API

| Метод | Endpoint | Описание |
|-------|----------|----------|
| GET | `/health` | Проверка работоспособности |
| GET | `/api/offers/best?city=...&limit=5` | Лучшие предложения по городу |
| GET | `/api/offers?city=...&type=...` | Список объявлений с фильтрами |
| POST | `/api/leads` | Создание заявки (name, phone, email, message, source) |
| POST | `/api/parse/run` | Запуск парсера (body: `{"source":"avito"}`) |

## Документация

- [docs/setup.md](docs/setup.md) — детальная настройка
- [docs/without-n8n.md](docs/without-n8n.md) — работа без n8n
- [docs/run-without-docker.md](docs/run-without-docker.md) — запуск без Docker
- [docs/verification-checklist.md](docs/verification-checklist.md) — чек-лист проверки

## Структура проекта

```
realty-automation/
├── api/                 # Node.js REST API
├── telegram-bot/        # Telegram-бот (Telegraf)
├── parsers/             # Python-парсеры (заготовка)
├── database/             # Схема PostgreSQL
├── n8n-workflows/       # Шаблоны workflow для n8n
└── docs/                # Документация
```

## Стек

- **Node.js** (Express, Telegraf)
- **PostgreSQL**
- **TypeScript**
- **Docker**
- **n8n** (опционально)
- **Bitrix24 REST API**

## Лицензия

MIT
