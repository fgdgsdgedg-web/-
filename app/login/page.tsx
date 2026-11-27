'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [tgId, setTgId] = useState('');
  const [step, setStep] = useState<'id' | 'wait'>('id');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function requestLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const r = await fetch('/api/auth/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tgId: tgId.trim() })
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Ошибка');
        setLoading(false);
        return;
      }
      setStep('wait');
      // poll
      const poll = setInterval(async () => {
        const pr = await fetch(`/api/auth/poll?tgId=${encodeURIComponent(tgId.trim())}`);
        const pj = await pr.json();
        if (pj.ok) {
          clearInterval(poll);
          router.push('/profile');
          router.refresh();
        }
        if (pj.error === 'denied' || pj.error === 'expired') {
          clearInterval(poll);
          setError(pj.error === 'denied' ? 'Отклонено в боте' : 'Время истекло');
          setStep('id');
          setLoading(false);
        }
      }, 2000);
    } catch {
      setError('Сеть');
      setLoading(false);
    }
  }

  return (
    <div className="auth-gate px-4">
      <div className="glass glow-border w-full max-w-md rounded-2xl p-6 animate-slide-up">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-600/20 text-purple-400">
            <span className="text-lg font-bold">NW</span>
          </div>
          <h1 className="text-lg font-semibold">Вход через Telegram</h1>
          <p className="mt-1 text-xs text-muted">
            1. Запусти бота → 2. Введи свой User ID здесь → 3. Подтверди в боте
          </p>
        </div>

        {step === 'id' ? (
          <form onSubmit={requestLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs text-muted">Telegram User ID</label>
              <input
                type="text"
                inputMode="numeric"
                value={tgId}
                onChange={e => setTgId(e.target.value.replace(/\D/g, ''))}
                placeholder="например 123456789"
                className="w-full rounded-xl border border-border bg-elevated px-4 py-3 text-sm outline-none focus:border-purple-500/50"
                required
              />
              <p className="mt-1.5 text-[10px] text-muted">
                Узнать ID: напиши боту <code className="text-purple-300">@userinfobot</code>
              </p>
            </div>
            {error && <p className="text-center text-xs text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={loading || !tgId}
              className="w-full rounded-xl bg-purple-600 py-3 text-sm font-semibold transition hover:bg-purple-500 disabled:opacity-50"
            >
              {loading ? 'Отправка…' : 'Запросить вход'}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
            <p className="text-sm text-purple-200">Подтверди вход в Telegram-боте</p>
            <p className="text-xs text-muted">Окно закроется автоматически после разрешения</p>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              onClick={() => { setStep('id'); setLoading(false); }}
              className="text-xs text-muted hover:text-text"
            >
              Отмена
            </button>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-muted hover:text-purple-300">
            ← На главную
          </Link>
        </div>
      </div>
    </div>
  );
}
