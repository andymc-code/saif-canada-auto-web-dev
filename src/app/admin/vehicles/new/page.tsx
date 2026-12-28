import { redirect } from 'next/navigation';
import { getVerifiedAdminSession } from '@/lib/auth/session';
import { VehicleForm } from '@/components/admin/VehicleForm';

export const dynamic = 'force-dynamic';

export default async function NewVehiclePage() {
  const session = await getVerifiedAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  return <VehicleForm mode="create" />;
}
