/**
 * Прямая интеграция с Bitrix24 CRM (без n8n).
 * BITRIX24_WEBHOOK_URL — входящий webhook: https://company.bitrix24.ru/rest/1/xxx/
 */

export interface LeadData {
  name: string;
  phone: string;
  email: string;
  message: string;
  source: string;
}

export async function createBitrix24Lead(
  webhookBase: string,
  data: LeadData
): Promise<{ id?: string; error?: string }> {
  const url = webhookBase.replace(/\/$/, '') + '/crm.lead.add.json';

  const fields: Record<string, unknown> = {
    TITLE: data.name || 'Заявка с сайта',
    NAME: (data.name || '').split(' ')[0] || 'Клиент',
    COMMENTS: [
      data.message,
      `Источник: ${data.source}`,
      data.phone ? `Телефон: ${data.phone}` : '',
      data.email ? `Email: ${data.email}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  };

  if (data.phone) {
    fields.PHONE = [{ VALUE: data.phone, VALUE_TYPE: 'WORK' }];
  }
  if (data.email) {
    fields.EMAIL = [{ VALUE: data.email, VALUE_TYPE: 'WORK' }];
  }

  try {
    const params = new URLSearchParams();
    params.set('fields[TITLE]', String(fields.TITLE));
    params.set('fields[NAME]', String(fields.NAME));
    params.set('fields[COMMENTS]', String(fields.COMMENTS));
    if (fields.PHONE) {
      params.set('fields[PHONE][0][VALUE]', (fields.PHONE as { VALUE: string }[])[0].VALUE);
      params.set('fields[PHONE][0][VALUE_TYPE]', 'WORK');
    }
    if (fields.EMAIL) {
      params.set('fields[EMAIL][0][VALUE]', (fields.EMAIL as { VALUE: string }[])[0].VALUE);
      params.set('fields[EMAIL][0][VALUE_TYPE]', 'WORK');
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });
    const json = (await res.json()) as { result?: string; error_description?: string };
    if (json.result) return { id: json.result };
    return { error: json.error_description || 'Unknown Bitrix24 error' };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Request failed',
    };
  }
}
