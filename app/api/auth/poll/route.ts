import { NextRequest, NextResponse } from 'next/server';
import { getLoginChallenge, clearLoginChallenge, getUser, saveUser, addLog } from '@/lib/store';
import { createSession, createAdminSession, adminTgId } from '@/lib/auth';
import { adminTgId as getAdminId } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const tgId = String(req.nextUrl.searchParams.get('tgId') || '').replace(/\D/g, '');
  if (!tgId) return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const challenge = await getLoginChallenge(tgId);
  if (!challenge) {
    // either approved (cleared) or expired — check if we have a pending flag
    // We use a short-lived "approved" key
    const approved = await (await import('@/lib/redis')).redis('get', `login_ok:${tgId}`);
    if (approved === '1') {
      await (await import('@/lib/redis')).redis('del', `login_ok:${tgId}`);

      let user = await getUser(tgId);
      if (!user) {
        user = {
          tgId,
          nick: `user_${tgId.slice(-4)}`,
          balance: 0,
          deposit: 0,
          createdAt: Date.now(),
          lastSeen: Date.now()
        };
      } else {
        user.lastSeen = Date.now();
      }
      await saveUser(user);
      await createSession({
        tgId: user.tgId,
        nick: user.nick,
        avatar: user.avatar,
        role: user.role ? JSON.stringify(user.role) : undefined
      });

      // if this is the owner — also create admin session
      if (tgId === getAdminId()) {
        await createAdminSession(tgId);
        await addLog({ actor: 'owner', action: 'admin_login', meta: { tgId } });
      } else {
        await addLog({ actor: tgId, action: 'user_login', meta: { tgId } });
      }

      return NextResponse.json({ ok: true, isAdmin: tgId === getAdminId() });
    }
    return NextResponse.json({ error: 'expired' });
  }

  // still waiting
  return NextResponse.json({ pending: true });
}
