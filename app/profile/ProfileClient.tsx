'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';
import { Eye, EyeOff } from 'lucide-react';

export function ProfileClient({
  tgId,
  nick,
  avatar,
  balance,
  deposit,
  role
}: {
  tgId: string;
  nick: string;
  avatar?: string;
  balance: number;
  deposit: number;
  role?: { color?: string; font?: string; crown?: boolean };
}) {
  const [showId, setShowId] = useState(false);
  const [editNick, setEditNick] = useState(nick);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  async function saveNick() {
    setSaving(true);
    setMsg('');
    try {
      const r = await fetch('/api/user/nick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nick: editNick.trim() })
      });
      const j = await r.json();
      if (r.ok) setMsg('Сохранено');
      else setMsg(j.error || 'Ошибка');
    } catch {
      setMsg('Сеть');
    }
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      <div className="glass glow-border flex items-center gap-4 rounded-2xl p-5">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-elevated text-2xl">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-muted">👤</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {role?.crown && <span title="Корона">👑</span>}
            <span
              className="truncate text-lg font-semibold"
              style={{
                color: role?.color || undefined,
                fontFamily: role?.font || undefined
              }}
            >
              {nick}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted">
            <span>ID:</span>
            <code className="rounded bg-elevated px-1.5 py-0.5">
              {showId ? tgId : '••••••••'}
            </code>
            <button
              type="button"
              onClick={() => setShowId(v => !v)}
              className="text-purple-400 hover:text-purple-300"
            >
              {showId ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-2xl p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted">Баланс</p>
          <p className="mt-1 text-xl font-bold text-purple-300">{formatMoney(balance)}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted">Депозит</p>
          <p className="mt-1 text-xl font-bold text-text">{formatMoney(deposit)}</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <p className="mb-2 text-xs text-muted">
          Пополнить баланс: напиши{' '}
          <a
            href="https://t.me/NightWave_Coder"
            target="_blank"
            rel="noreferrer"
            className="text-purple-300 hover:underline"
          >
            @NightWave_Coder
          </a>
        </p>
      </div>

      <div className="glass rounded-2xl p-4 space-y-3">
        <label className="text-xs text-muted">Ник на сайте</label>
        <input
          value={editNick}
          onChange={e => setEditNick(e.target.value.slice(0, 24))}
          className="w-full rounded-xl border border-border bg-elevated px-3 py-2 text-sm outline-none focus:border-purple-500/40"
        />
        <button
          onClick={saveNick}
          disabled={saving}
          className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold hover:bg-purple-500 disabled:opacity-50"
        >
          {saving ? '…' : 'Сохранить ник'}
        </button>
        {msg && <p className="text-xs text-muted">{msg}</p>}
      </div>
    </div>
  );
}
