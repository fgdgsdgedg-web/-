import { NextRequest, NextResponse } from 'next/server';
import { parseDevice, makeDigitalKey } from '@/lib/fingerprint';
import { upsertVisitor, addLog } from '@/lib/store';

export const runtime = 'nodejs';

// Simple in-memory rate limit for notify spam protection
const hitMap = new Map<string, { count: number; start: number }>();

function rateOk(key: string, max = 5, windowMs = 60000): boolean {
  const now = Date.now();
  const e = hitMap.get(key) || { count: 0, start: now };
  if (now - e.start > windowMs) {
    e.count = 0;
    e.start = now;
  }
  e.count += 1;
  hitMap.set(key, e);
  if (hitMap.size > 5000) {
    for (const [k, v] of hitMap) if (now - v.start > windowMs) hitMap.delete(k);
  }
  return e.count <= max;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';
    const ua = req.headers.get('user-agent') || '';
    const body = await req.json().catch(() => ({}));

    const extra = {
      lang: String(body.lang || req.headers.get('accept-language') || '').slice(0, 32),
      country: String(req.headers.get('x-vercel-ip-country') || body.country || ''),
      city: String(req.headers.get('x-vercel-ip-city') || body.city || ''),
      region: String(req.headers.get('x-vercel-ip-country-region') || body.region || '')
    };

    const info = parseDevice(ua, ip, extra);
    const clientHints = [
      String(body.screen || ''),
      String(body.tz || ''),
      String(body.platform || '')
    ];
    const digitalKey = makeDigitalKey(info, clientHints);

    if (!rateOk(`track:${digitalKey}`, 8, 60000)) {
      return NextResponse.json({ ok: true, throttled: true, digitalKey });
    }

    await upsertVisitor(digitalKey, {
      ...info,
      digitalKey,
      lastPath: String(body.path || '/').slice(0, 200)
    });

    return NextResponse.json({ ok: true, digitalKey });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
