import { redirect } from 'next/navigation';
import { getVerifiedAdminSession } from '@/lib/auth/session';
import { listInquiries, listVehicles } from '@/lib/vehicles/repository';
import { AdminInventoryDashboard } from '@/components/admin/AdminInventoryDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getVerifiedAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const [vehicles, inquiries] = await Promise.all([
    listVehicles({ status: 'ALL', sort: 'newest' }),
    listInquiries(25),
  ]);

  return (
    <AdminInventoryDashboard
      initialVehicles={vehicles}
      inquiries={inquiries}
      adminEmail={session.email}
    />
  );
}
