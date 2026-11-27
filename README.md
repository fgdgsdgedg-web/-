# NightWave Market

Чистый цифровой маркет с Telegram-входом, серверным балансом и современной админкой.

## Стек

- Next.js 14 (App Router) + TypeScript + Tailwind
- Upstash Redis (бесплатная БД)
- Telegram Bot (вход + подтверждения)
- JWT-сессии (httpOnly cookies, без localStorage)

## Быстрый старт (Vercel)

### 1. Environment Variables (Vercel → Project → Settings → Environment Variables)

| Переменная | Обязательно | Описание |
|------------|-------------|----------|
| `TELEGRAM_BOT_TOKEN` | да | токен от @BotFather |
| `TELEGRAM_ADMIN_ID` | да | твой числовой Telegram ID (`7565340953`) — **только здесь, нигде в коде** |
| `TELEGRAM_WEBHOOK_SECRET` | рекомендуется | случайная строка 32+ символов |
| `SESSION_SECRET` | да | случайная строка ≥ 32 символов (для JWT) |
| `UPSTASH_REDIS_REST_URL` | да | из Upstash |
| `UPSTASH_REDIS_REST_TOKEN` | да | из Upstash |

### 2. Upstash Redis (бесплатно)

1. https://upstash.com → Create Database → Redis
2. Скопируй REST URL и TOKEN в Vercel

### 3. Telegram Bot

1. @BotFather → /newbot → получи токен
2. После деплоя один раз вызови (подставь TOKEN, DOMAIN, SECRET):

```
https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<твой-домен>/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>
```

### 4. Деплой

```bash
# или просто Import GitHub repo в Vercel
vercel
```

Node: в `package.json` стоит `"engines": { "node": "22.x" }`.

## Безопасность

- Админ определяется **только** по `TELEGRAM_ADMIN_ID` из env
- Сессии — signed JWT в httpOnly cookie (не localStorage)
- Баланс меняется только на сервере
- Логи append-only
- Rate-limit и проверка подписей можно расширять

## Структура

- `/` — каталог
- `/login` — вход через TG
- `/profile` — профиль, баланс, ник
- `/top` — топ пользователей
- `/admin` — панель (только владельцу)
- `/api/*` — серверные роуты

## Дальше

Админка (CRUD товаров, пользователи, баны, роли, логи, крипта) — в следующих коммитах.  
Базовая инфраструктура (auth, store, fingerprint, balance) уже готова.
