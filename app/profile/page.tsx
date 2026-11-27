import { redirect } from 'next/navigation';
import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { getUser } from '@/lib/store';
import { formatMoney } from '@/lib/utils';
import { ProfileClient } from './ProfileClient';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const admin = await isAdmin();
  const user = await getUser(session.tgId);

  return (
    <>
      <Header nick={session.nick} isAdmin={admin} />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Профиль</h1>
        <ProfileClient
          tgId={session.tgId}
          nick={user?.nick || session.nick}
          avatar={user?.avatar}
          balance={user?.balance || 0}
          deposit={user?.deposit || 0}
          role={user?.role}
        />
      </main>
    </>
  );
}
