import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth/session';
import { vehicleCreateSchema } from '@/lib/validation/vehicle';
import { createVehicle, listVehicles } from '@/lib/vehicles/repository';
import { revalidateInventoryPaths } from '@/lib/vehicles/revalidate';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const vehicles = await listVehicles({ status: 'ALL', sort: 'newest' });
  return NextResponse.json({ count: vehicles.length, vehicles }, { status: 200 });
}

export async function POST(request: NextRequest) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = vehicleCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed. Please review the highlighted fields.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const created = await createVehicle(parsed.data);
    revalidateInventoryPaths([created.slug]);

    return NextResponse.json({ vehicle: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create vehicle';
    if (message.startsWith('DUPLICATE_STOCK:') || message.startsWith('DUPLICATE_VIN:')) {
      return NextResponse.json(
        { error: message.replace(/^DUPLICATE_(STOCK|VIN):\s*/, '') },
        { status: 409 }
      );
    }
    console.error('Admin POST /api/admin/vehicles error:', error);
    return NextResponse.json(
      { error: 'Unable to save vehicle listing.' },
      { status: 500 }
    );
  }
}
