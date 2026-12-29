import { NextRequest, NextResponse } from 'next/server';
import { del } from '@vercel/blob';
import { verifyAdminRequest } from '@/lib/auth/session';
import { getAdminStorage } from '@/lib/firebase/admin';
import {
  vehicleStatusPatchSchema,
  vehicleUpdateSchema,
} from '@/lib/validation/vehicle';
import {
  deleteVehicle,
  getVehicleById,
  updateVehicle,
  updateVehicleStatus,
} from '@/lib/vehicles/repository';
import { revalidateInventoryPaths } from '@/lib/vehicles/revalidate';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const vehicle = await getVehicleById(id);
  if (!vehicle) {
    return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
  }

  return NextResponse.json({ vehicle }, { status: 200 });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = vehicleUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed. Please review the form fields.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updateVehicle(id, parsed.data);
    revalidateInventoryPaths([updated.slug, ...updated.previousSlugs]);

    return NextResponse.json({ vehicle: updated }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update vehicle';
    if (message.startsWith('NOT_FOUND:')) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
    }
    if (message.startsWith('DUPLICATE_STOCK:') || message.startsWith('DUPLICATE_VIN:')) {
      return NextResponse.json(
        { error: message.replace(/^DUPLICATE_(STOCK|VIN):\s*/, '') },
        { status: 409 }
      );
    }
    console.error('Admin PUT /api/admin/vehicles/[id] error:', error);
    return NextResponse.json(
      { error: 'Unable to update vehicle listing.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = vehicleStatusPatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Status must be InStock, Pending, or SoldOut.' },
        { status: 400 }
      );
    }

    const updated = await updateVehicleStatus(id, parsed.data.status);
    revalidateInventoryPaths([updated.slug]);

    return NextResponse.json({ vehicle: updated }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update status';
    if (message.startsWith('NOT_FOUND:')) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
    }
    return NextResponse.json(
      { error: 'Unable to update vehicle status.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteVehicle(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
  }

  // Best-effort cleanup of uploaded Vercel Blob or Firebase Storage images
  const blobUrls = deleted.images
    .map((img) => img.url)
    .filter((u) => u.includes('.blob.vercel-storage.com'));

  if (blobUrls.length > 0 && process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await del(blobUrls);
    } catch (error) {
      console.warn('Vercel Blob cleanup warning after vehicle deletion:', error);
    }
  }

  const firebasePaths = deleted.images
    .filter((img) => !img.url.includes('.blob.vercel-storage.com'))
    .map((img) => img.storagePath)
    .filter((p): p is string => Boolean(p));

  if (firebasePaths.length > 0) {
    try {
      const bucket = getAdminStorage().bucket();
      await Promise.allSettled(
        firebasePaths.map((path) => bucket.file(path).delete({ ignoreNotFound: true }))
      );
    } catch (error) {
      console.warn('Storage cleanup warning after vehicle deletion:', error);
    }
  }

  revalidateInventoryPaths([deleted.slug, ...deleted.previousSlugs]);
  return NextResponse.json({ ok: true, id: deleted.id }, { status: 200 });
}
