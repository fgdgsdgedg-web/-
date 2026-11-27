import { NextRequest, NextResponse } from 'next/server';
import { setLoginChallenge } from '@/lib/store';
import { sendLoginRequest, adminTgId } from '@/lib/telegram';
import { generateId } from '@/lib/utils';
import { addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const tgId = String(body.tgId || '').replace(/\D/g, '');
    if (!tgId || tgId.length < 5) {
      return NextResponse.json({ error: 'invalid_id' }, { status: 400 });
    }

    const code = generateId('c').slice(0, 8).toUpperCase();
    await setLoginChallenge(tgId, code);
    await sendLoginRequest(tgId, code);

    await addLog({
      actor: 'system',
      action: 'login_request',
      meta: { tgId, isAdminCandidate: tgId === adminTgId() }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
