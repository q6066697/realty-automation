/**
 * Встроенный планировщик парсинга (работа без n8n).
 * Запускает парсинг по расписанию через API.
 */

const PARSE_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 часов
const API_BASE = process.env.API_INTERNAL_URL || 'http://localhost:3000';
const SOURCES = (process.env.PARSE_SOURCES || 'avito,cian').split(',').map((s) => s.trim());

async function runParse(source: string) {
  const url = `${API_BASE}/api/parse/run`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source }),
    });
    const data = (await res.json()) as { status?: string; added?: number; error?: string };
    console.log(`[Scheduler] Parse ${source}:`, data.status, data.added ?? 0, data.error || '');
  } catch (err) {
    console.error(`[Scheduler] Parse ${source} failed:`, err);
  }
}

async function runAll() {
  for (const source of SOURCES) {
    await runParse(source);
  }
}

export function startScheduler() {
  if (process.env.DISABLE_SCHEDULER === '1') return;

  console.log('[Scheduler] Started, interval:', PARSE_INTERVAL_MS / 1000 / 60, 'min');
  runAll(); // сразу при старте
  setInterval(runAll, PARSE_INTERVAL_MS);
}
