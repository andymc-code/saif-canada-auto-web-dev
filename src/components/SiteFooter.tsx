import Link from 'next/link';
import { MapPin, Phone, Mail, ShieldCheck, Clock } from 'lucide-react';
import {
  DEALERSHIP_CONFIG,
  DEALER_LICENSE_NUMBER,
} from '@/config/dealership';

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#050506] text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Dealership Entity & NAP */}
          <div className="space-y-5">
            <div className="space-y-2">
              <Link
                href="/"
                aria-label={`${DEALERSHIP_CONFIG.brandName} — Home`}
                className="inline-block transition-opacity duration-200 hover:opacity-90"
              >
                <img
                  src={DEALERSHIP_CONFIG.logoHorizontalDarkPath}
                  alt={DEALERSHIP_CONFIG.brandName}
                  width={861}
                  height={256}
                  loading="lazy"
                  className="h-12 w-auto"
                />
              </Link>
              <p className="text-xs text-zinc-400">
                {DEALERSHIP_CONFIG.legalName}
              </p>
            </div>

            <address className="not-italic space-y-3 text-sm text-zinc-300">
              <p className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 text-[#C4161C] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={DEALERSHIP_CONFIG.address.googleMapsQueryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {DEALERSHIP_CONFIG.address.fullAddress}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 text-[#C4161C] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={DEALERSHIP_CONFIG.phone.href}
                  className="font-medium text-white hover:text-zinc-200 transition-colors tabular-nums"
                >
                  {DEALERSHIP_CONFIG.phone.display}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail
                  className="h-4 w-4 text-[#C4161C] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${DEALERSHIP_CONFIG.email}`}
                  className="hover:text-white transition-colors"
                >
                  {DEALERSHIP_CONFIG.email}
                </a>
              </p>
            </address>
          </div>

          {/* Column 2: Showroom Hours */}
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
              <Clock className="h-4 w-4 text-[#C4161C]" aria-hidden="true" />
              <span>Showroom Hours</span>
            </h2>
            <dl className="space-y-2.5 text-sm tabular-nums">
              {DEALERSHIP_CONFIG.hours.map((entry) => (
                <div
                  key={entry.label}
                  className="flex items-center justify-between gap-4 border-b border-white/10 pb-2.5"
                >
                  <dt className="text-[#A1A1AA]">{entry.label}</dt>
                  <dd
                    className={
                      entry.status === 'closed'
                        ? 'font-medium text-zinc-500'
                        : entry.status === 'appointment'
                          ? 'font-medium text-[#E01A22]'
                          : 'font-medium text-white'
                    }
                  >
                    {entry.hoursDisplay}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Column 3: Lower Mainland Local SEO Areas */}
          <div className="space-y-4">
            <h2 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
              Areas We Serve
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400">
              Serving pre-owned vehicle buyers across Surrey and British
              Columbia&apos;s Lower Mainland:
            </p>
            <ul className="flex flex-wrap gap-1.5 text-xs">
              {DEALERSHIP_CONFIG.serviceAreas.map((area) => (
                <li
                  key={area}
                  className="rounded border border-white/10 bg-[#121215] px-2.5 py-1 text-zinc-300"
                >
                  {area}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Explore & AI/Search Discovery Feeds */}
          <div className="space-y-4">
            <h2 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
              Explore
            </h2>
            <nav aria-label="Footer">
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/inventory"
                    className="text-zinc-300 transition-colors hover:text-white hover:underline decoration-[#C4161C] underline-offset-4"
                  >
                    Browse Pre-Owned Inventory
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-zinc-300 transition-colors hover:text-white hover:underline decoration-[#C4161C] underline-offset-4"
                  >
                    Directions &amp; Book Viewing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/llms.txt"
                    className="text-zinc-400 transition-colors hover:text-white hover:underline decoration-[#C4161C] underline-offset-4"
                  >
                    AI Dealership Summary (llms.txt)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/api/inventory.json"
                    className="text-zinc-400 transition-colors hover:text-white hover:underline decoration-[#C4161C] underline-offset-4"
                  >
                    Live Inventory JSON Feed
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sitemap.xml"
                    className="text-zinc-400 transition-colors hover:text-white hover:underline decoration-[#C4161C] underline-offset-4"
                  >
                    XML Sitemap
                  </Link>
                </li>
                <li className="border-t border-white/10 pt-2.5">
                  <Link
                    href="/admin"
                    prefetch={false}
                    className="text-xs text-zinc-500 transition-colors hover:text-white"
                  >
                    Dealership Admin Portal
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        {/* BC VSA Compliance & Pricing Disclosure Bar */}
        <div className="mt-14 rounded-lg border border-white/10 bg-[#121215] p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-[#C4161C]"
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs leading-relaxed text-zinc-300">
              <p className="font-semibold text-white">
                {DEALERSHIP_CONFIG.bcCompliance.dealerLicenseLabel}:{' '}
                <span className="font-mono tracking-wide text-zinc-200">
                  {DEALER_LICENSE_NUMBER}
                </span>{' '}
                • Regulated by the {DEALERSHIP_CONFIG.bcCompliance.regulator}
              </p>
              <p>{DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}</p>
              <p className="text-[#A1A1AA]">
                {DEALERSHIP_CONFIG.bcCompliance.carfaxNote}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>
            © {currentYear} {DEALERSHIP_CONFIG.legalName} All rights reserved.
          </p>
          <p>Surrey, British Columbia, Canada</p>
        </div>
      </div>
    </footer>
  );
}
