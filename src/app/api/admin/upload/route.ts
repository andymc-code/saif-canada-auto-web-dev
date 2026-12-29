import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { verifyAdminRequest } from '@/lib/auth/session';
import { getAdminStorage } from '@/lib/firebase/admin';
import { generateVehicleImageAlt } from '@/lib/vehicles/slug';

export const dynamic = 'force-dynamic';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function POST(request: NextRequest) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'No image file provided.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported image type. Upload JPEG, PNG, WebP, or AVIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'Image exceeds the 10 MB maximum file size.' },
        { status: 400 }
      );
    }

    const stockFolder = sanitizeFilename(
      String(formData.get('stockNumber') || 'unassigned')
    );
    const year = Number(formData.get('year') || new Date().getFullYear());
    const make = String(formData.get('make') || 'Vehicle').trim();
    const model = String(formData.get('model') || '').trim();
    const trim = String(formData.get('trim') || '').trim();
    const index = Math.max(0, Number(formData.get('index') || 0));

    const safeName = sanitizeFilename(file.name || 'photo.jpg');
    const storagePath = `vehicles/${stockFolder}/${Date.now()}-${safeName}`;
    const alt = generateVehicleImageAlt({ year, make, model, trim }, index);

    // Production Vercel Blob (zero-config global CDN, no Firebase Blaze plan required)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(storagePath, file, {
        access: 'public',
        contentType: file.type,
        addRandomSuffix: false,
      });

      return NextResponse.json(
        {
          url: blob.url,
          storagePath: blob.pathname,
          alt,
          width: 1600,
          height: 1000,
        },
        { status: 201 }
      );
    }

    // Fallback: Firebase Storage (Local Emulator Suite or Firebase Blaze Storage)
    const downloadToken = randomUUID();
    const buffer = Buffer.from(await file.arrayBuffer());
    const bucket = getAdminStorage().bucket();
    const storageFile = bucket.file(storagePath);

    await storageFile.save(buffer, {
      resumable: false,
      metadata: {
        contentType: file.type,
        cacheControl: 'public, max-age=31536000, immutable',
        metadata: {
          firebaseStorageDownloadTokens: downloadToken,
        },
      },
    });

    const encodedPath = encodeURIComponent(storagePath);
    const emulatorHost = process.env.FIREBASE_STORAGE_EMULATOR_HOST?.trim();
    const url = emulatorHost
      ? `http://${emulatorHost}/v0/b/${bucket.name}/o/${encodedPath}?alt=media&token=${downloadToken}`
      : `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodedPath}?alt=media&token=${downloadToken}`;

    return NextResponse.json(
      {
        url,
        storagePath,
        alt,
        width: 1600,
        height: 1000,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Admin image upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload vehicle image.' },
      { status: 500 }
    );
  }
}
