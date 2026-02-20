import { pool } from '../db';

interface Offer {
  external_id: string;
  source: string;
  type: string;
  city: string;
  district?: string;
  address?: string;
  price?: number;
  area_sqm?: number;
  rooms?: number;
  floor?: number;
  floors_total?: number;
  description?: string;
  images?: string[];
  url?: string;
}

// Заглушка парсера — в продакшене подключаются реальные парсеры из parsers/
export async function runParser(
  source: string
): Promise<{ added: number; total: number; error?: string }> {
  // Сохраняем сессию парсинга
  const { rows: [session] } = await pool.query(
    `INSERT INTO parse_sessions (source, status) VALUES ($1, 'running') RETURNING id`,
    [source]
  );

  try {
    let offers: Offer[] = [];

    switch (source) {
      case 'avito':
      case 'cian':
        // Вызов Python-парсера или HTTP-скрапинга
        // offers = await fetchFromAvito(city);
        offers = []; // Пока заглушка
        break;
      default:
        return { added: 0, total: 0, error: `Unknown source: ${source}` };
    }

    let added = 0;
    for (const o of offers) {
      try {
        await pool.query(
          `INSERT INTO offers (external_id, source, type, city, district, address, price, area_sqm, rooms, floor, floors_total, description, images, url)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
           ON CONFLICT (external_id) DO UPDATE SET
             price = EXCLUDED.price,
             description = EXCLUDED.description,
             updated_at = NOW()`,
          [
            o.external_id,
            o.source,
            o.type || 'sale',
            o.city,
            o.district || null,
            o.address || null,
            o.price || null,
            o.area_sqm || null,
            o.rooms || null,
            o.floor || null,
            o.floors_total || null,
            o.description || null,
            JSON.stringify(o.images || []),
            o.url || null,
          ]
        );
        added++;
      } catch {
        // Пропускаем дубликаты и ошибки
      }
    }

    await pool.query(
      `UPDATE parse_sessions SET status = 'completed', items_found = $1, items_added = $2, finished_at = NOW() WHERE id = $3`,
      [offers.length, added, session.id]
    );

    return { added, total: offers.length };
  } catch (err) {
    await pool.query(
      `UPDATE parse_sessions SET status = 'failed', error_message = $1, finished_at = NOW() WHERE id = $2`,
      [err instanceof Error ? err.message : 'Unknown', session.id]
    );
    return {
      added: 0,
      total: 0,
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}
