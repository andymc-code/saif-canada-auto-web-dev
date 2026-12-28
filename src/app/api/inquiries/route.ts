import { NextRequest, NextResponse } from 'next/server';
import { inquiryCreateSchema } from '@/lib/validation/vehicle';
import { createInquiry } from '@/lib/vehicles/repository';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = inquiryCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please check the form fields and try again.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { website: _honeypot, ...inquiryData } = parsed.data;
    void _honeypot;

    const saved = await createInquiry(inquiryData);
    return NextResponse.json(
      { ok: true, id: saved.id },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.startsWith('FIREBASE_NOT_CONFIGURED:')) {
      return NextResponse.json(
        {
          error:
            'Online inquiries are temporarily unavailable while Firebase is being connected. Please call +1 (778) 892-2660.',
        },
        { status: 503 }
      );
    }
    console.error('Failed to store vehicle inquiry:', error);
    return NextResponse.json(
      { error: 'Unable to submit your inquiry right now.' },
      { status: 500 }
    );
  }
}
