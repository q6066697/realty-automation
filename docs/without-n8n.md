# Использование проекта без n8n

Проект работает полностью автономно: Bitrix24 и планировщик парсинга встроены в API.

## Запуск без n8n

```bash
# PostgreSQL + API (n8n не включается)
docker-compose up -d

# + Telegram-бот
docker-compose --profile bot up -d
```

Сервис `n8n` помечен профилем `n8n` и не стартует по умолчанию.

## Что работает без n8n

| Функция | Реализация |
|---------|------------|
| **Заявки в Bitrix24** | API сразу создаёт лид в CRM при `POST /api/leads` (если задан `BITRIX24_WEBHOOK_URL`) |
| **Парсинг по расписанию** | Встроенный планировщик в API вызывает `/api/parse/run` каждые 6 часов |
| **Telegram-бот** | Работает сам по себе, получает данные из API |
| **Выгрузка на площадки** | Ручной вызов API или отдельный cron |

## Переменные окружения

Добавьте в `.env`:

```env
# Bitrix24 — входящий webhook (обязательно для CRM)
# Формат: https://your-company.bitrix24.ru/rest/1/ВАШ_КОД/
BITRIX24_WEBHOOK_URL=https://your-company.bitrix24.ru/rest/1/xxxxxxxxxx/

# Парсинг — через какое время и какие источники
PARSE_SOURCES=avito,cian

# Отключить встроенный планировщик (если используете внешний cron)
# DISABLE_SCHEDULER=1
```

## Bitrix24: получение webhook

1. Bitrix24 → Настройки → Разработчикам
2. Другое → Входящий webhook
3. Создать webhook, права: **crm**
4. Скопировать URL (например: `https://company.bitrix24.ru/rest/1/abc123def/`)
5. Указать его в `BITRIX24_WEBHOOK_URL`

## Ручной запуск парсинга

```bash
curl -X POST http://localhost:3000/api/parse/run \
  -H "Content-Type: application/json" \
  -d '{"source": "avito"}'
```

## Cron вместо встроенного планировщика

Если удобнее использовать системный cron:

```env
DISABLE_SCHEDULER=1
```

Пример crontab (каждые 6 часов):

```
0 */6 * * * curl -s -X POST http://localhost:3000/api/parse/run -H "Content-Type: application/json" -d '{"source":"avito"}'
```

## Запуск с n8n (если понадобится)

```bash
docker-compose --profile n8n up -d
```

При необходимости отключите встроенный планировщик:

```env
DISABLE_SCHEDULER=1
```
