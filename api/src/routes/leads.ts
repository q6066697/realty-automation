import { Router } from 'express';
import { pool } from '../db';
import { createBitrix24Lead } from '../services/bitrix24';

export const leadsRouter = Router();

// POST /api/leads — приём заявок с сайта
// Bitrix24: если задан BITRIX24_WEBHOOK_URL — лид создаётся в CRM напрямую (без n8n)
leadsRouter.post('/', async (req, res) => {
  try {
    const { name, phone, email, message, source = 'website', offer_id } = req.body;

    if (!phone && !email) {
      return res.status(400).json({ error: 'Phone or email required' });
    }

    const { rows } = await pool.query(
      `INSERT INTO leads (name, phone, email, message, source, offer_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, created_at`,
      [name || '', phone || '', email || '', message || '', source, offer_id || null]
    );

    const leadId = rows[0].id;

    // Прямая отправка в Bitrix24 (режим без n8n)
    const bitrixWebhook = process.env.BITRIX24_WEBHOOK_URL;
    if (bitrixWebhook) {
      const bitrixResult = await createBitrix24Lead(bitrixWebhook, {
        name: name || '',
        phone: phone || '',
        email: email || '',
        message: message || '',
        source,
      });
      if (bitrixResult.id) {
        await pool.query(
          `UPDATE leads SET bitrix24_lead_id = $1, bitrix24_synced_at = NOW() WHERE id = $2`,
          [bitrixResult.id, leadId]
        );
      } else if (bitrixResult.error) {
        console.error('Bitrix24:', bitrixResult.error);
      }
    }

    res.status(201).json({ success: true, id: leadId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
