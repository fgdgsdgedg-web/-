'use client';

import { useState, useRef } from 'react';
import { formatMoney } from '@/lib/utils';
import type { User, Product, LogEntry, SiteSettings } from '@/lib/store';

type Props = {
  users: User[];
  products: Product[];
  logs: LogEntry[];
  settings: SiteSettings;
  visitors: any[];
};

export function AdminClient({ users: initialUsers, products: initialProducts, logs, settings: initialSettings, visitors }: Props) {
  const [tab, setTab] = useState<'users' | 'products' | 'logs' | 'settings' | 'visitors'>('users');
  const [users, setUsers] = useState(initialUsers);
  const [products, setProducts] = useState(initialProducts);
  const [settings, setSettings] = useState(initialSettings);
  const [selectedVisitor, setSelectedVisitor] = useState<any | null>(null);
  const [productForm, setProductForm] = useState({
    id: '',
    title: '',
    description: '',
    price: '0',
    image: '',
    instruction: '',
    enabled: true
  });
  const fileRef = useRef<HTMLInputElement>(null);

  const tabs = [
    { id: 'users' as const, label: 'Юзеры' },
    { id: 'visitors' as const, label: 'Гости / OSINT' },
    { id: 'products' as const, label: 'Товары' },
    { id: 'logs' as const, label: 'Логи' },
    { id: 'settings' as const, label: 'Крипта / Баннер' }
  ];

  async function adjustBalance(tgId: string, delta: number) {
    const r = await fetch('/api/admin/balance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tgId, delta })
    });
    if (r.ok) {
      const j = await r.json();
      setUsers(u => u.map(x => (x.tgId === tgId ? { ...x, balance: j.balance } : x)));
    } else alert('Ошибка');
  }

  async function userAction(tgId: string, action: string, extra: Record<string, any> = {}) {
    const r = await fetch('/api/admin/user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tgId, action, ...extra })
    });
    if (r.ok) {
      const j = await r.json();
      if (j.user) setUsers(u => u.map(x => (x.tgId === tgId ? j.user : x)));
    } else alert('Ошибка');
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...productForm, price: Number(productForm.price) })
    });
    if (r.ok) {
      const j = await r.json();
      setProducts(prev => {
        const i = prev.findIndex(p => p.id === j.product.id);
        if (i >= 0) {
          const n = [...prev];
          n[i] = j.product;
          return n;
        }
        return [j.product, ...prev];
      });
      setProductForm({ id: '', title: '', description: '', price: '0', image: '', instruction: '', enabled: true });
    } else alert('Ошибка сохранения');
  }

  async function removeProduct(id: string) {
    if (!confirm('Удалить товар?')) return;
    const r = await fetch('/api/admin/products?id=' + encodeURIComponent(id), { method: 'DELETE' });
    if (r.ok) setProducts(p => p.filter(x => x.id !== id));
  }

  function onImageFile(file: File | null) {
    if (!file) return;
    if (file.size > 400000) {
      alert('Макс ~400KB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProductForm(f => ({ ...f, image: String(reader.result || '') }));
    reader.readAsDataURL(file);
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    if (r.ok) {
      const j = await r.json();
      setSettings(j.settings);
      alert('Сохранено');
    } else alert('Ошибка');
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={'rounded-xl px-4 py-2 text-xs font-medium transition ' + (tab === t.id ? 'bg-purple-600/25 text-purple-300' : 'bg-elevated text-muted hover:text-text')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="space-y-2">
          {users.map(u => (
            <div key={u.tgId} className="glass flex flex-wrap items-start gap-3 rounded-xl p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {u.role?.crown && <span>👑</span>}
                  <span className="font-medium" style={{ color: u.role?.color }}>{u.nick}</span>
                  {u.banned && <span className="rounded bg-red-500/20 px-1.5 text-[10px] text-red-400">BAN</span>}
                </div>
                <div className="mt-1 text-[11px] text-muted">
                  ID {u.tgId}
                  {u.device?.deviceType && ' · ' + u.device.deviceType}
                  {u.device?.os && ' · ' + u.device.os}
                  {u.device?.browser && ' · ' + u.device.browser}
                </div>
                {u.digitalKey && <div className="mt-0.5 font-mono text-[10px] text-purple-400/80">key {u.digitalKey}</div>}
              </div>
              <div className="text-right text-xs">
                <div className="text-purple-300">{formatMoney(u.balance)}</div>
                <div className="text-muted">деп. {formatMoney(u.deposit)}</div>
              </div>
              <div className="flex w-full flex-wrap gap-1 sm:w-auto">
                <button onClick={() => adjustBalance(u.tgId, 5)} className="rounded-lg bg-green-500/15 px-2 py-1 text-[10px] text-green-400">+$5</button>
                <button onClick={() => adjustBalance(u.tgId, -5)} className="rounded-lg bg-red-500/15 px-2 py-1 text-[10px] text-red-400">-$5</button>
                <button onClick={() => userAction(u.tgId, 'role', { crown: !u.role?.crown })} className="rounded-lg bg-yellow-500/15 px-2 py-1 text-[10px] text-yellow-400">👑</button>
                <button onClick={() => userAction(u.tgId, 'role', { color: u.role?.color === '#a78bfa' ? '' : '#a78bfa' })} className="rounded-lg bg-purple-500/15 px-2 py-1 text-[10px] text-purple-300">цвет</button>
                {!u.banned ? (
                  <button onClick={() => userAction(u.tgId, 'ban', { reason: 'admin' })} className="rounded-lg bg-red-500/20 px-2 py-1 text-[10px] text-red-400">бан</button>
                ) : (
                  <button onClick={() => userAction(u.tgId, 'unban')} className="rounded-lg bg-green-500/20 px-2 py-1 text-[10px] text-green-400">разбан</button>
                )}
              </div>
            </div>
          ))}
          {users.length === 0 && <p className="text-sm text-muted">Нет пользователей</p>}
        </div>
      )}

      {tab === 'visitors' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="max-h-[70vh] space-y-2 overflow-y-auto">
            {visitors.slice(0, 150).map(v => (
              <button
                key={v.digitalKey}
                onClick={() => setSelectedVisitor(v)}
                className={'glass w-full rounded-xl p-3 text-left text-xs transition hover:border-purple-500/30 ' + (selectedVisitor?.digitalKey === v.digitalKey ? 'border-purple-500/40' : '')}
              >
                <div className="font-mono text-purple-400">{v.digitalKey}</div>
                <div className="mt-1 text-muted">{v.deviceType || '?'} · {v.os || ''} · {v.browser || ''} · {v.ip || ''}</div>
              </button>
            ))}
          </div>
          <div className="glass rounded-2xl p-4">
            {selectedVisitor ? (
              <div className="space-y-3 text-xs">
                <h3 className="text-sm font-semibold text-purple-300">Полная инфа</h3>
                <Tree label="Цифровой ключ" value={selectedVisitor.digitalKey} />
                <Tree label="IP" value={selectedVisitor.ip} />
                <Tree label="Страна / город" value={(selectedVisitor.country || '—') + ' / ' + (selectedVisitor.city || '—')} />
                <Tree label="Устройство" value={selectedVisitor.deviceType} />
                <Tree label="Модель / вендор" value={((selectedVisitor.deviceVendor || '') + ' ' + (selectedVisitor.deviceModel || '')).trim() || '—'} />
                <Tree label="OS" value={(selectedVisitor.os || '') + ' ' + (selectedVisitor.osVersion || '')} />
                <Tree label="Браузер" value={(selectedVisitor.browser || '') + ' ' + (selectedVisitor.browserVersion || '')} />
                <Tree label="Движок / CPU" value={(selectedVisitor.engine || '') + ' / ' + (selectedVisitor.cpu || '')} />
                <Tree label="Язык" value={selectedVisitor.language || '—'} />
                <Tree label="UA" value={selectedVisitor.ua || '—'} />
                <Tree label="Первый визит" value={selectedVisitor.firstSeen ? new Date(selectedVisitor.firstSeen).toLocaleString() : '—'} />
                <Tree label="Последний" value={selectedVisitor.lastSeen ? new Date(selectedVisitor.lastSeen).toLocaleString() : '—'} />
                <Tree label="Путь" value={selectedVisitor.lastPath || '—'} />
              </div>
            ) : (
              <p className="text-sm text-muted">Выбери гостя слева</p>
            )}
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={saveProduct} className="glass space-y-3 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-purple-300">{productForm.id ? 'Редактировать' : 'Новый товар'}</h3>
            <input placeholder="Название" value={productForm.title} onChange={e => setProductForm(f => ({ ...f, title: e.target.value }))} className="w-full rounded-xl border border-border bg-elevated px-3 py-2 text-sm outline-none focus:border-purple-500/40" required />
            <textarea placeholder="Описание" value={productForm.description} onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))} rows={3} className="w-full rounded-xl border border-border bg-elevated px-3 py-2 text-sm outline-none focus:border-purple-500/40" />
            <input type="number" step="0.01" min="0" placeholder="Цена (0 = бесплатно)" value={productForm.price} onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))} className="w-full rounded-xl border border-border bg-elevated px-3 py-2 text-sm outline-none focus:border-purple-500/40" />
            <textarea placeholder="Инструкция после покупки" value={productForm.instruction} onChange={e => setProductForm(f => ({ ...f, instruction: e.target.value }))} rows={3} className="w-full rounded-xl border border-border bg-elevated px-3 py-2 text-sm outline-none focus:border-purple-500/40" />
            <div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => onImageFile(e.target.files?.[0] || null)} />
              <button type="button" onClick={() => fileRef.current?.click()} className="rounded-xl border border-border px-3 py-2 text-xs text-muted hover:text-text">
                {productForm.image ? 'Сменить фото' : 'Добавить фото / иконку'}
              </button>
              {productForm.image && <img src={productForm.image} alt="" className="mt-2 h-20 w-20 rounded-xl object-cover" />}
            </div>
            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" checked={productForm.enabled} onChange={e => setProductForm(f => ({ ...f, enabled: e.target.checked }))} />
              Активен
            </label>
            <div className="flex gap-2">
              <button type="submit" className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold hover:bg-purple-500">Сохранить</button>
              {productForm.id && (
                <button type="button" onClick={() => setProductForm({ id: '', title: '', description: '', price: '0', image: '', instruction: '', enabled: true })} className="rounded-xl px-4 py-2 text-xs text-muted">Сброс</button>
              )}
            </div>
          </form>
          <div className="space-y-2">
            {products.map(p => (
              <div key={p.id} className="glass flex gap-3 rounded-xl p-3">
                {p.image ? <img src={p.image} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-elevated text-muted">📦</div>}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{p.title}</div>
                  <div className="text-[11px] text-muted">{p.price <= 0 ? 'Free' : formatMoney(p.price)} · {p.sales || 0} продаж{!p.enabled && ' · выкл'}</div>
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => setProductForm({ id: p.id, title: p.title, description: p.description, price: String(p.price), image: p.image || '', instruction: p.instruction, enabled: p.enabled })} className="text-[10px] text-purple-300">edit</button>
                  <button onClick={() => removeProduct(p.id)} className="text-[10px] text-red-400">del</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {logs.map(l => (
            <div key={l.id} className="rounded-lg bg-elevated/50 px-3 py-2 text-[11px]">
              <span className="text-muted">{new Date(l.at).toLocaleString()}</span>
              {' · '}
              <span className={l.actor === 'owner' ? 'font-semibold text-purple-300' : ''}>{l.actor === 'owner' ? 'Владелец' : l.actor}</span>
              {' · '}
              <span>{l.action}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={saveSettings} className="glass max-w-xl space-y-4 rounded-2xl p-5">
          <div>
            <label className="mb-1 block text-xs text-muted">Ссылка на крипто-бота</label>
            <input value={settings.cryptoBotLink} onChange={e => setSettings(s => ({ ...s, cryptoBotLink: e.target.value }))} className="w-full rounded-xl border border-border bg-elevated px-3 py-2 text-sm outline-none focus:border-purple-500/40" placeholder="https://t.me/..." />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">Адреса (сеть | адрес)</label>
            {(settings.cryptoAddresses || []).map((a, i) => (
              <div key={i} className="mb-2 flex gap-2">
                <input value={a.network} onChange={e => { const arr = [...(settings.cryptoAddresses || [])]; arr[i] = { ...arr[i], network: e.target.value }; setSettings(s => ({ ...s, cryptoAddresses: arr })); }} placeholder="USDT TRC20" className="w-1/3 rounded-xl border border-border bg-elevated px-2 py-1.5 text-xs" />
                <input value={a.address} onChange={e => { const arr = [...(settings.cryptoAddresses || [])]; arr[i] = { ...arr[i], address: e.target.value }; setSettings(s => ({ ...s, cryptoAddresses: arr })); }} placeholder="адрес" className="flex-1 rounded-xl border border-border bg-elevated px-2 py-1.5 text-xs" />
              </div>
            ))}
            <button type="button" onClick={() => setSettings(s => ({ ...s, cryptoAddresses: [...(s.cryptoAddresses || []), { network: '', address: '', note: '' }] }))} className="text-xs text-purple-300">+ адрес</button>
          </div>
          <div>
            <label className="mb-1 flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" checked={!!settings.banner?.enabled} onChange={e => setSettings(s => ({ ...s, banner: { ...s.banner, enabled: e.target.checked, text: s.banner?.text || '' } }))} />
              Баннер на главной
            </label>
            <input value={settings.banner?.text || ''} onChange={e => setSettings(s => ({ ...s, banner: { enabled: s.banner?.enabled || false, text: e.target.value, link: s.banner?.link } }))} placeholder="Текст баннера" className="mt-1 w-full rounded-xl border border-border bg-elevated px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold hover:bg-purple-500">Сохранить настройки</button>
        </form>
      )}
    </div>
  );
}

function Tree({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-l-2 border-purple-500/20 pl-3">
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
      <div className="break-all text-text">{value || '—'}</div>
    </div>
  );
}
