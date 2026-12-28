import { notFound, redirect } from 'next/navigation';
import { getVerifiedAdminSession } from '@/lib/auth/session';
import { getVehicleById } from '@/lib/vehicles/repository';
import { VehicleForm } from '@/components/admin/VehicleForm';

export const dynamic = 'force-dynamic';

interface EditVehiclePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditVehiclePage({ params }: EditVehiclePageProps) {
  const session = await getVerifiedAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const { id } = await params;
  const vehicle = await getVehicleById(id);
  if (!vehicle) {
    notFound();
  }

  return <VehicleForm mode="edit" initialVehicle={vehicle} />;
}
