'use client';

import { useState } from 'react';
import { formatMoney } from '@/lib/utils';
import type { User, Product, LogEntry, SiteSettings } from '@/lib/store';

type Props = {
  users: User[];
  products: Product[];
  logs: LogEntry[];
  settings: SiteSettings;
  visitors: any[];
};

export function AdminClient({ users, products, logs, settings, visitors }: Props) {
  const [tab, setTab] = useState<'users' | 'products' | 'logs' | 'settings' | 'visitors'>('users');

  const tabs = [
    { id: 'users' as const, label: 'Юзеры' },
    { id: 'visitors' as const, label: 'Гости' },
    { id: 'products' as const, label: 'Товары' },
    { id: 'logs' as const, label: 'Логи' },
    { id: 'settings' as const, label: 'Настройки' }
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-medium transition ${
              tab === t.id
                ? 'bg-purple-600/25 text-purple-300'
                : 'bg-elevated text-muted hover:text-text'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="space-y-2">
          {users.map(u => (
            <div key={u.tgId} className="glass flex flex-wrap items-center gap-3 rounded-xl p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {u.role?.crown && <span>👑</span>}
                  <span className="font-medium" style={{ color: u.role?.color }}>
                    {u.nick}
                  </span>
                  {u.banned && <span className="text-xs text-red-400">BAN</span>}
                </div>
                <div className="mt-0.5 text-[11px] text-muted">
                  ID {u.tgId} · {u.device?.deviceType || '?'} · {u.device?.os || ''} {u.device?.browser || ''}
                </div>
                {u.digitalKey && (
                  <div className="mt-0.5 font-mono text-[10px] text-purple-400/70">
                    key {u.digitalKey}
                  </div>
                )}
              </div>
              <div className="text-right text-xs">
                <div className="text-purple-300">{formatMoney(u.balance)}</div>
                <div className="text-muted">деп. {formatMoney(u.deposit)}</div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => adjustBalance(u.tgId, 5)}
                  className="rounded-lg bg-green-500/15 px-2 py-1 text-[10px] text-green-400"
                >
                  +$5
                </button>
                <button
                  onClick={() => adjustBalance(u.tgId, -5)}
                  className="rounded-lg bg-red-500/15 px-2 py-1 text-[10px] text-red-400"
                >
                  -$5
                </button>
              </div>
            </div>
          ))}
          {users.length === 0 && <p className="text-sm text-muted">Нет пользователей</p>}
        </div>
      )}

      {tab === 'visitors' && (
        <div className="space-y-2">
          {visitors.slice(0, 100).map(v => (
            <div key={v.digitalKey} className="glass rounded-xl p-3 text-xs">
              <div className="font-mono text-purple-400">{v.digitalKey}</div>
              <div className="mt-1 text-muted">
                {v.deviceType} · {v.os} · {v.browser} · {v.ip}
                {v.country ? ` · ${v.country}` : ''}
              </div>
              <div className="text-[10px] text-muted">
                last {v.lastSeen ? new Date(v.lastSeen).toLocaleString() : '—'}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-3">
          <p className="text-sm text-muted">
            CRUD товаров (добавление с фото) — следующий этап. Сейчас список:
          </p>
          {products.map(p => (
            <div key={p.id} className="glass rounded-xl p-4">
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-muted">
                {p.price <= 0 ? 'Free' : formatMoney(p.price)} · {p.sales} продаж
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'logs' && (
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {logs.map(l => (
            <div key={l.id} className="rounded-lg bg-elevated/50 px-3 py-2 text-[11px]">
              <span className="text-muted">{new Date(l.at).toLocaleString()}</span>
              {' · '}
              <span className={l.actor === 'owner' ? 'text-purple-300 font-semibold' : ''}>
                {l.actor === 'owner' ? 'Владелец' : l.actor}
              </span>
              {' · '}
              <span>{l.action}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div className="glass space-y-3 rounded-2xl p-5 text-sm">
          <p className="text-muted">
            Крипто-адреса и ссылка на бота будут редактироваться здесь.
          </p>
          <pre className="overflow-auto rounded-xl bg-bg p-3 text-[10px] text-muted">
            {JSON.stringify(settings, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );

  async function adjustBalance(tgId: string, delta: number) {
    const r = await fetch('/api/admin/balance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tgId, delta })
    });
    if (r.ok) location.reload();
    else alert('Ошибка');
  }
}
