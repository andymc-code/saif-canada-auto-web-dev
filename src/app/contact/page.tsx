import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, ExternalLink, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import {
  DEALERSHIP_CONFIG,
  DEALER_LICENSE_NUMBER,
} from '@/config/dealership';
import { buildBreadcrumbJsonLd } from '@/lib/seo/schema';
import { JsonLd } from '@/components/JsonLd';
import { VehicleInquiryForm } from '@/components/VehicleInquiryForm';

export const metadata: Metadata = {
  title: 'Contact & Surrey Showroom Hours',
  description: `Visit ${DEALERSHIP_CONFIG.brandName} at ${DEALERSHIP_CONFIG.address.fullAddress} or call ${DEALERSHIP_CONFIG.phone.display}. Open Mon–Fri 9:00 AM – 6:00 PM, Sat closed, Sun by appointment.`,
  alternates: {
    canonical: '/contact',
  },
};

export default function ContactPage() {
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Contact & Hours', path: '/contact' },
  ]);

  return (
    <div className="bg-[#070708] text-white">
      <JsonLd id="contact-breadcrumb-jsonld" data={breadcrumbSchema} />

      {/* Fixed Parallax Contact Header Banner with Smooth Bottom Fade */}
      <div
        className="parallax-surface relative overflow-hidden bg-[#0A0A0A] bg-cover bg-center bg-scroll pb-24 pt-12 sm:pb-28 sm:pt-16 md:bg-fixed"
        style={{
          backgroundImage: "url('/images/backgrounds/luxury-spot-bg.png')",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070708] via-[#070708]/50 to-black/50"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-zinc-300">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-zinc-500">/</li>
              <li aria-current="page" className="font-semibold text-white">
                Contact &amp; Hours
              </li>
            </ol>
          </nav>

          <p className="mt-5 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#E01A22]">
            <span aria-hidden="true" className="h-0.5 w-7 bg-[#C4161C]" />
            <span>Surrey, British Columbia</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-5xl">
            Contact {DEALERSHIP_CONFIG.brandName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-200">
            Visit our showroom on Industrial Rd in Surrey, request a CarFax
            Canada report, or arrange a weekday test drive or private Sunday
            appointment.
          </p>
        </div>
      </div>

      {/* Main Architectural 2-Column Content Sliding Over Parallax Fade */}
      <div className="relative z-10 mx-auto -mt-14 max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Embedded Google Maps + Location & Tabular Hours Card */}
          <div className="space-y-6 lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#121215] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              <div className="h-72 bg-[#18181B]">
                <iframe
                  title="Saif Canada Auto location at 12361 Industrial Rd, Surrey, BC"
                  src="https://maps.google.com/maps?q=12361+Industrial+Rd,+Surrey,+BC+V3V+3S4,+Canada&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>

              <div className="space-y-6 p-6">
                <address className="not-italic space-y-4 text-sm text-zinc-200">
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-white">
                        {DEALERSHIP_CONFIG.legalName}
                      </p>
                      <p className="text-[#A1A1AA]">
                        {DEALERSHIP_CONFIG.address.fullAddress}
                      </p>
                      <a
                        href={DEALERSHIP_CONFIG.address.googleMapsQueryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#E01A22] transition-colors hover:text-white"
                      >
                        <span>Open in Google Maps</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone
                      className="h-5 w-5 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <a
                      href={DEALERSHIP_CONFIG.phone.href}
                      className="font-semibold text-white transition-colors hover:text-[#E01A22] tabular-nums"
                    >
                      {DEALERSHIP_CONFIG.phone.display}
                    </a>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail
                      className="h-5 w-5 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${DEALERSHIP_CONFIG.email}`}
                      className="font-medium text-zinc-200 transition-colors hover:text-[#E01A22]"
                    >
                      {DEALERSHIP_CONFIG.email}
                    </a>
                  </div>
                </address>

                <div className="border-t border-white/10 pt-5">
                  <h2 className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.12em] text-white">
                    <Clock className="h-4 w-4 text-[#C4161C]" aria-hidden="true" />
                    <span>Showroom Hours</span>
                  </h2>
                  <dl className="mt-3 divide-y divide-white/10 text-sm tabular-nums">
                    {DEALERSHIP_CONFIG.hours.map((entry) => (
                      <div
                        key={entry.label}
                        className="flex items-center justify-between py-2.5"
                      >
                        <dt className="text-[#A1A1AA]">{entry.label}</dt>
                        <dd
                          className={
                            entry.status === 'closed'
                              ? 'font-semibold text-zinc-500'
                              : entry.status === 'appointment'
                                ? 'font-semibold text-[#E01A22]'
                                : 'font-semibold text-white'
                          }
                        >
                          {entry.hoursDisplay}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-[#121215] p-5 text-xs text-[#A1A1AA]">
              <p className="flex items-center gap-2 font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-[#C4161C]" aria-hidden="true" />
                <span>
                  {DEALERSHIP_CONFIG.bcCompliance.dealerLicenseLabel}:{' '}
                  <span className="font-mono">{DEALER_LICENSE_NUMBER}</span>
                </span>
              </p>
              <p>{DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}</p>
              <p>Serving {DEALERSHIP_CONFIG.serviceAreas.join(', ')}.</p>
            </div>
          </div>

          {/* Right: Direct Inquiry / Appointment Form */}
          <div className="lg:col-span-6">
            <VehicleInquiryForm defaultInquiryType="general" />
          </div>
        </div>
      </div>
    </div>
  );
}
