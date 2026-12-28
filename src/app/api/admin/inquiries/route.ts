import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth/session';
import { listInquiries } from '@/lib/vehicles/repository';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const session = await verifyAdminRequest(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const inquiries = await listInquiries(50);
  return NextResponse.json({ count: inquiries.length, inquiries }, { status: 200 });
}
