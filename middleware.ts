import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const ADMIN_COOKIE = 'nw_admin';

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    return new TextEncoder().encode('dev-only-change-me-32chars-min!!');
  }
  return new TextEncoder().encode(s);
}

async function isAdminRequest(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret());
    const adminId = String(process.env.TELEGRAM_ADMIN_ID || '');
    return !!(payload as any).admin && String((payload as any).tgId) === adminId;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Admin path is hidden: non-admins always get real 404 page
  if (path === '/admin' || path.startsWith('/admin/')) {
    const ok = await isAdminRequest(req);
    if (!ok) {
      const url = req.nextUrl.clone();
      url.pathname = '/404';
      return NextResponse.rewrite(url);
    }
  }

  // Block common probes
  const lower = path.toLowerCase();
  if (
    lower.includes('wp-admin') ||
    lower.includes('phpmyadmin') ||
    lower.includes('.env') ||
    lower.includes('admin.php') ||
    lower === '/administrator' ||
    lower === '/panel'
  ) {
    const url = req.nextUrl.clone();
    url.pathname = '/404';
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)']
};
