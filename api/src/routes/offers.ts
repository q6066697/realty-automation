import { Router } from 'express';
import { pool } from '../db';

export const offersRouter = Router();

// GET /api/offers/best?city=Москва&limit=5
offersRouter.get('/best', async (req, res) => {
  try {
    const city = (req.query.city as string) || 'Москва';
    const limit = Math.min(parseInt(req.query.limit as string) || 5, 20);

    const { rows } = await pool.query(
      `SELECT id, address, price, area_sqm, rooms, type, source, url
       FROM offers
       WHERE is_active = true AND city ILIKE $1
       ORDER BY price ASC NULLS LAST
       LIMIT $2`,
      [city, limit]
    );

    res.json({ offers: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/offers?city=...&type=...&limit=...
offersRouter.get('/', async (req, res) => {
  try {
    const city = req.query.city as string;
    const type = req.query.type as string;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);

    let query = 'SELECT * FROM offers WHERE is_active = true';
    const params: unknown[] = [];
    let i = 1;

    if (city) {
      query += ` AND city ILIKE $${i++}`;
      params.push(city);
    }
    if (type) {
      query += ` AND type = $${i++}`;
      params.push(type);
    }
    query += ` ORDER BY updated_at DESC LIMIT $${i}`;
    params.push(limit);

    const { rows } = await pool.query(query, params);
    res.json({ offers: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
