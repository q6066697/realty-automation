import { Telegraf, Context } from 'telegraf';

const API_URL = process.env.API_URL || 'http://api:3000';
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

if (!BOT_TOKEN) {
  console.error('TELEGRAM_BOT_TOKEN is required');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

const CITIES = ['Москва', 'Санкт-Петербург', 'Казань', 'Новосибирск', 'Екатеринбург'];

bot.start((ctx) => {
  ctx.reply(
    '🏠 Добро пожаловать! Получите лучшие предложения недвижимости по городу.\n\n' +
    'Отправьте название города или выберите кнопку ниже:',
    {
      reply_markup: {
        inline_keyboard: [
          CITIES.map((city) => ({ text: city, callback_data: city })),
        ],
      },
    }
  );
});

bot.help((ctx) => {
  ctx.reply(
    'Отправьте название города (например: Москва) — я пришлю топ-5 лучших предложений по цене.'
  );
});

async function fetchBestOffers(city: string, limit = 5): Promise<any[]> {
  const url = `${API_URL}/api/offers/best?city=${encodeURIComponent(city)}&limit=${limit}`;
  const res = await fetch(url);
  const data = await res.json();
  return data.offers || [];
}

function formatOffer(o: any, i: number): string {
  const parts = [`${i}. ${o.address || 'Без адреса'}`];
  if (o.price) parts.push(`${Number(o.price).toLocaleString('ru')} ₽`);
  if (o.area_sqm) parts.push(`${o.area_sqm} м²`);
  if (o.rooms) parts.push(`${o.rooms} комн.`);
  if (o.url) parts.push(`\n${o.url}`);
  return parts.join(' • ');
}

async function sendOffers(ctx: Context, city: string) {
  const loading = await ctx.reply('⏳ Ищу лучшие предложения...');

  try {
    const offers = await fetchBestOffers(city);

    if (offers.length === 0) {
      await ctx.telegram.editMessageText(
        ctx.chat!.id,
        loading.message_id,
        undefined,
        `В городе «${city}» пока нет предложений. Попробуйте другой город или зайдите позже.`
      );
      return;
    }

    const text =
      `🏆 Лучшие предложения в ${city}:\n\n` +
      offers.map((o, i) => formatOffer(o, i + 1)).join('\n\n');

    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      loading.message_id,
      undefined,
      text,
      { parse_mode: 'HTML', disable_web_page_preview: true }
    );
  } catch (err) {
    console.error(err);
    await ctx.telegram.editMessageText(
      ctx.chat!.id,
      loading.message_id,
      undefined,
      'Произошла ошибка. Попробуйте позже.'
    );
  }
}

bot.on('text', async (ctx) => {
  const city = ctx.message.text.trim();
  if (city.length < 2) return ctx.reply('Укажите город.');
  await sendOffers(ctx, city);
});

bot.on('callback_query', async (ctx) => {
  const city = ctx.callbackQuery.data;
  if (!city) return;
  await ctx.answerCbQuery();
  await sendOffers(ctx, city);
});

bot.launch().then(() => console.log('Telegram bot started'));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
