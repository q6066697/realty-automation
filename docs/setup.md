# Настройка

## 1. Подготовка

```bash
cd realty-automation
cp .env.example .env
```

Отредактируйте `.env`:

| Переменная | Описание |
|------------|----------|
| `TELEGRAM_BOT_TOKEN` | Создайте бота через [@BotFather](https://t.me/BotFather), вставьте токен |
| `BITRIX24_WEBHOOK_URL` | Bitrix24 → Настройки → Разработчикам → Входящий webhook → URL |

## 2. Запуск

```bash
# PostgreSQL + API (минимальный вариант)
docker-compose up -d

# + Telegram-бот (нужен TELEGRAM_BOT_TOKEN)
docker-compose --profile bot up -d

# + n8n (визуальные workflow)
docker-compose --profile n8n up -d
```

| Сервис | URL |
|--------|-----|
| API | http://localhost:3000 |
| n8n | http://localhost:5678 |
| PostgreSQL | localhost:5432 |

## 3. Импорт workflow в n8n

1. Запустите с профилем: `docker-compose --profile n8n up -d`
2. Откройте http://localhost:5678
3. **Workflows → Import from File**
4. Выберите файлы из `n8n-workflows/`:
   - `01-parsing-workflow.json`
   - `02-bitrix24-leads-workflow.json`
   - `03-telegram-best-offers-workflow.json`
   - `04-content-export-workflow.json`

## 4. Credentials в n8n

### Bitrix24
1. Bitrix24 → Настройки → Разработчикам → Входящий webhook
2. Создайте webhook с правами: **crm**
3. В n8n: **Credentials → Bitrix24** → вставьте URL

### Telegram
1. В n8n: **Credentials → Telegram**
2. Вставьте `TELEGRAM_BOT_TOKEN`

## 5. Заявки с сайта

```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Иван","phone":"+79001234567","message":"Интересует квартира"}'
```

При настроенном `BITRIX24_WEBHOOK_URL` лид появится в CRM автоматически.

## 6. Тестовые данные

```bash
docker-compose exec postgres psql -U realty -d realty_automation -c \
  "INSERT INTO offers (external_id, source, type, city, address, price, area_sqm, rooms) VALUES ('test-1', 'manual', 'sale', 'Москва', 'ул. Тестовая, 1', 15000000, 65, 3), ('test-2', 'manual', 'sale', 'Москва', 'ул. Примерная, 10', 12000000, 55, 2);"
```

Проверка: `curl "http://localhost:3000/api/offers/best?city=Москва"`
