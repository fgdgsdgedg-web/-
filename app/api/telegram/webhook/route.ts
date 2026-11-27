import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { clearLoginChallenge, getLoginChallenge } from '@/lib/store';
import { sendTelegram, botToken } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  // Optional: verify secret token from header
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret) {
    const hdr = req.headers.get('x-telegram-bot-api-secret-token');
    if (hdr !== secret) {
      return NextResponse.json({ ok: false }, { status: 403 });
    }
  }

  try {
    const update = await req.json();
    const cb = update.callback_query;
    if (cb?.data) {
      const data = String(cb.data);
      const chatId = cb.from?.id;
      if (data.startsWith('login_ok:')) {
        const code = data.slice('login_ok:'.length);
        const tgId = String(chatId);
        const expected = await getLoginChallenge(tgId);
        if (expected && expected === code) {
          await clearLoginChallenge(tgId);
          await redis('set', `login_ok:${tgId}`, '1');
          await redis('expire', `login_ok:${tgId}`, 120);
          await sendTelegram(tgId, '✅ Вход разрешён. Вернись на сайт — страница обновится.');
        }
        // answer callback
        if (botToken()) {
          await fetch(`https://api.telegram.org/bot${botToken()}/answerCallbackQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callback_query_id: cb.id, text: 'OK' })
          });
        }
      }
      if (data.startsWith('login_no:')) {
        const tgId = String(chatId);
        await clearLoginChallenge(tgId);
        await sendTelegram(tgId, '❌ Вход отклонён.');
        if (botToken()) {
          await fetch(`https://api.telegram.org/bot${botToken()}/answerCallbackQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callback_query_id: cb.id, text: 'Отклонено' })
          });
        }
      }
    }

    // /start — welcome
    const msg = update.message;
    if (msg?.text?.startsWith('/start')) {
      const tgId = String(msg.from?.id);
      await sendTelegram(
        tgId,
        `👋 Привет!\n\nЭто бот для входа на <b>NightWave Market</b>.\n\n1. Открой сайт\n2. Нажми «Войти»\n3. Введи свой User ID: <code>${tgId}</code>\n4. Подтверди вход здесь`
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
