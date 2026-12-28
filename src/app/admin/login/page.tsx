import { redirect } from 'next/navigation';
import { getVerifiedAdminSession } from '@/lib/auth/session';
import { isEmulatorMode } from '@/lib/firebase/admin';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const dynamic = 'force-dynamic';

interface AdminLoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const session = await getVerifiedAdminSession();
  if (session) {
    redirect('/admin');
  }

  const params = await searchParams;
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next;

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <AdminLoginForm
        nextPath={nextParam || '/admin'}
        emulatorMode={isEmulatorMode()}
      />
    </div>
  );
}
