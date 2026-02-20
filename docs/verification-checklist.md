# Чек-лист проверки проекта

## 1. Окружение и сборка

| Проверка | Команда / действие |
|----------|-------------------|
| Docker запущен | `docker --version` |
| Node.js 18+ (для локальной разработки) | `node --version` |
| API собирается | `cd api && npm install && npm run build` |
| Telegram-бот собирается | `cd telegram-bot && npm install && npm run build` |
| Python-парсер (опционально) | `cd parsers && pip install -r requirements.txt && python example_source_parser.py` |

---

## 2. Docker Compose

| Проверка | Команда |
|----------|---------|
| Запуск без ошибок | `docker-compose up -d` (postgres + api) |
| С Telegram-ботом | `docker-compose --profile bot up -d` |
| Все контейнеры работают | `docker-compose ps` |
| Логи API | `docker-compose logs api` |
| Логи бота | `docker-compose logs telegram-bot` |
| Логи PostgreSQL | `docker-compose logs postgres` |
| Остановка | `docker-compose down` |

---

## 3. API (http://localhost:3000)

| Проверка | Команда / curl |
|----------|----------------|
| Health check | `curl http://localhost:3000/health` → `{"status":"ok"}` |
| Лучшие предложения (пусто) | `curl "http://localhost:3000/api/offers/best?city=Москва"` → `{"offers":[]}` |
| Список объявлений | `curl "http://localhost:3000/api/offers"` |
| Создание заявки | `curl -X POST http://localhost:3000/api/leads -H "Content-Type: application/json" -d '{"name":"Тест","phone":"+79001234567","source":"website"}'` → `{"success":true,"id":"..."}` |
| Запуск парсера | `curl -X POST http://localhost:3000/api/parse/run -H "Content-Type: application/json" -d '{"source":"avito"}'` → `{"status":"success","added":0,"total":0}` |

---

## 4. База данных

| Проверка | Действие |
|----------|----------|
| Подключение к PostgreSQL | `docker-compose exec postgres psql -U realty -d realty_automation -c "\dt"` |
| Таблицы созданы | Должны быть: `offers`, `leads`, `parse_sessions` |
| Добавить тестовое объявление | `docker-compose exec postgres psql -U realty -d realty_automation -c "INSERT INTO offers (external_id, source, type, city, address, price) VALUES ('test-1', 'manual', 'sale', 'Москва', 'ул. Тестовая, 1', 10000000);"` |
| Проверка через API | `curl "http://localhost:3000/api/offers/best?city=Москва"` → должно вернуть объявление |

---

## 5. Telegram-бот

| Проверка | Действие |
|----------|----------|
| Запуск с ботом | `docker-compose --profile bot up -d` (TELEGRAM_BOT_TOKEN в .env) |
| Бот отвечает | Отправить `/start` в Telegram |
| Кнопки городов | Нажать «Москва» или другой город |
| Выдача предложений | Должен вернуть список (или «Предложений не найдено» если БД пуста) |
| Помощь | Отправить `/help` |

---

## 6. Bitrix24 (если настроен)

| Проверка | Действие |
|----------|----------|
| Webhook в .env | `BITRIX24_WEBHOOK_URL=https://company.bitrix24.ru/rest/1/xxx/` |
| Создание лида | `curl -X POST http://localhost:3000/api/leads -H "Content-Type: application/json" -d '{"name":"Иван","phone":"+79001234567","message":"Тест","source":"website"}'` |
| Проверка в Bitrix24 | CRM → Лиды → должен появиться новый лид |
| Проверка в БД | `SELECT bitrix24_lead_id FROM leads ORDER BY created_at DESC LIMIT 1;` → должен быть ID |

---

## 7. Планировщик парсинга

| Проверка | Действие |
|----------|----------|
| Логи при старте | `docker-compose logs api` → `[Scheduler] Started, interval: 360 min` |
| Первый запуск | В логах: `[Scheduler] Parse avito: success 0` |
| Отключение | В .env: `DISABLE_SCHEDULER=1`, перезапуск API |

---

## 8. n8n (опционально)

| Проверка | Действие |
|----------|----------|
| Запуск | `docker-compose --profile n8n up -d` |
| Открыть | http://localhost:5678 |
| Импорт workflow | Workflows → Import → выбрать файлы из `n8n-workflows/` |
| Credentials | Настроить Bitrix24, Telegram |
| Активация | Включить workflow и проверить выполнение |

---

## 9. Типичные проблемы

| Проблема | Решение |
|----------|---------|
| `telegraf: Unauthorized` | Неверный `TELEGRAM_BOT_TOKEN` или бот не создан |
| `connection refused` к postgres | Дождаться healthcheck (`docker-compose up` и подождать ~10 сек) |
| Пустой ответ `/api/offers/best` | Добавить тестовые данные в таблицу `offers` |
| Bitrix24 ошибка | Проверить формат webhook, права (crm), что URL без лишних слэшей |
| Парсер возвращает 0 | Парсеры — заглушка, для реальных данных нужна доработка под источники |
