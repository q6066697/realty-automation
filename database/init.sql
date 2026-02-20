-- Таблица объявлений/предложений (парсинг + ручной ввод)
CREATE TABLE IF NOT EXISTS offers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_id     VARCHAR(255) UNIQUE,
    source          VARCHAR(100) NOT NULL,           -- cian, avito, developer, manual
    type            VARCHAR(50) NOT NULL,            -- sale, rent, new_building
    city            VARCHAR(100) NOT NULL,
    district        VARCHAR(150),
    address         TEXT,
    price           DECIMAL(15, 2),
    area_sqm        DECIMAL(10, 2),
    rooms           INTEGER,
    floor           INTEGER,
    floors_total    INTEGER,
    description     TEXT,
    images          JSONB DEFAULT '[]',
    url             TEXT,
    raw_data        JSONB,
    is_active       BOOLEAN DEFAULT true,
    published_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_offers_city ON offers(city);
CREATE INDEX idx_offers_type ON offers(type);
CREATE INDEX idx_offers_source ON offers(source);
CREATE INDEX idx_offers_active ON offers(is_active);
CREATE INDEX idx_offers_price ON offers(price);
CREATE INDEX idx_offers_updated ON offers(updated_at);

-- Таблица заявок (с сайта/площадок, до попадания в CRM)
CREATE TABLE IF NOT EXISTS leads (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source          VARCHAR(100) NOT NULL,           -- website, avito, cian, telegram
    name            VARCHAR(255),
    phone           VARCHAR(50),
    email           VARCHAR(255),
    message         TEXT,
    offer_id        UUID REFERENCES offers(id),
    bitrix24_lead_id VARCHAR(50),                   -- ID в Bitrix24 после синхронизации
    bitrix24_synced_at TIMESTAMPTZ,
    raw_data        JSONB,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_leads_source ON leads(source);
CREATE INDEX idx_leads_bitrix ON leads(bitrix24_lead_id);
CREATE INDEX idx_leads_created ON leads(created_at);

-- Таблица для хранения состояния парсинга
CREATE TABLE IF NOT EXISTS parse_sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source          VARCHAR(100) NOT NULL,
    status          VARCHAR(50) DEFAULT 'running',   -- running, completed, failed
    items_found     INTEGER DEFAULT 0,
    items_added     INTEGER DEFAULT 0,
    error_message   TEXT,
    started_at      TIMESTAMPTZ DEFAULT NOW(),
    finished_at     TIMESTAMPTZ
);

-- Обновление updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER offers_updated_at
    BEFORE UPDATE ON offers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
