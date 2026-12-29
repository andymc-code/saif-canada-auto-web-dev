import Link from 'next/link';
import { DEALERSHIP_CONFIG } from '@/config/dealership';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <img
        src={DEALERSHIP_CONFIG.logoPath}
        alt={DEALERSHIP_CONFIG.brandName}
        width={800}
        height={872}
        className="mb-6 h-24 w-auto"
      />
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C4161C]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#0A0A0A]">
        We Couldn&apos;t Find That Listing
      </h1>
      <p className="mt-3 text-sm text-[#52525B]">
        The vehicle or page you requested may have moved or been removed. Browse
        our live Surrey inventory or call us at{' '}
        <a
          href={DEALERSHIP_CONFIG.phone.href}
          className="font-semibold text-[#C4161C] underline"
        >
          {DEALERSHIP_CONFIG.phone.display}
        </a>
        .
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/inventory"
          className="inline-flex min-h-11 items-center rounded-md bg-[#C4161C] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#9E1116] transition-colors"
        >
          Browse Live Inventory
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-md border border-zinc-300 bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
