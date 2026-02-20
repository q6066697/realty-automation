import { Router } from 'express';
import { pool } from '../db';
import { runParser } from '../parsers';

export const parseRouter = Router();

// POST /api/parse/run — запуск парсера (вызывается n8n по расписанию)
parseRouter.post('/run', async (req, res) => {
  try {
    const source = (req.body?.source || req.query?.source) as string;

    if (!source) {
      return res.status(400).json({ error: 'Source is required (avito, cian, etc.)' });
    }

    const { added, total, error } = await runParser(source);

    if (error) {
      return res.status(500).json({ status: 'error', error, added: 0 });
    }

    res.json({ status: 'success', added, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: 'error',
      error: err instanceof Error ? err.message : 'Unknown error',
      added: 0,
    });
  }
});
