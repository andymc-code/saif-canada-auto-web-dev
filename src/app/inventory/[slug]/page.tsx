import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CarFront,
  CheckCircle2,
  Clock,
  Cog,
  ExternalLink,
  FileCheck2,
  Fuel,
  Gauge,
  Hash,
  MapPin,
  Palette,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  DEALERSHIP_CONFIG,
  DEALER_LICENSE_NUMBER,
  formatCAD,
  formatKm,
  getAbsoluteUrl,
} from '@/config/dealership';
import {
  buildBreadcrumbJsonLd,
  buildVehicleJsonLd,
} from '@/lib/seo/schema';
import { getVehicleBySlug, listVehicles } from '@/lib/vehicles/repository';
import { getVehicleDisplayTitle } from '@/lib/vehicles/slug';
import { JsonLd } from '@/components/JsonLd';
import { VehicleGallery } from '@/components/VehicleGallery';
import { VehicleInquiryForm } from '@/components/VehicleInquiryForm';
import { VehicleCard } from '@/components/VehicleCard';
import { STATUS_META } from '@/types/vehicle';

export const dynamic = 'force-dynamic';

interface VdpPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: VdpPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await getVehicleBySlug(slug);

  if (!resolved) {
    return {
      title: 'Vehicle Not Found',
      robots: { index: false, follow: false },
    };
  }

  const { vehicle } = resolved;
  const title = getVehicleDisplayTitle(vehicle);
  const canonicalPath = `/inventory/${vehicle.slug}`;
  const metaDescription = `${title} for sale in Surrey, BC at ${DEALERSHIP_CONFIG.brandName}. ${formatCAD(vehicle.price)} CAD, ${formatKm(vehicle.mileage)}, ${vehicle.drivetrain}, ${vehicle.transmission}, Stock #${vehicle.stockNumber}, VIN ${vehicle.vin}. ${DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}`;

  const primaryImage = vehicle.images[0]?.url
    ? vehicle.images[0].url.startsWith('http')
      ? vehicle.images[0].url
      : getAbsoluteUrl(vehicle.images[0].url)
    : getAbsoluteUrl('/vehicle-placeholder.svg');

  return {
    title: `${title} for Sale in Surrey, BC | Stock #${vehicle.stockNumber}`,
    description: metaDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'website',
      url: getAbsoluteUrl(canonicalPath),
      title: `${title} — ${formatCAD(vehicle.price)} CAD | ${DEALERSHIP_CONFIG.brandName}`,
      description: metaDescription,
      images: [
        {
          url: primaryImage,
          width: 1600,
          height: 1000,
          alt: vehicle.images[0]?.alt || `${title} - Surrey BC`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — ${formatCAD(vehicle.price)} CAD`,
      description: metaDescription,
      images: [primaryImage],
    },
  };
}

export default async function VehicleDetailPage({ params }: VdpPageProps) {
  const { slug } = await params;
  const resolved = await getVehicleBySlug(slug);

  if (!resolved) {
    notFound();
  }

  if (resolved.isRedirect) {
    permanentRedirect(`/inventory/${resolved.vehicle.slug}`);
  }

  const { vehicle } = resolved;
  const title = getVehicleDisplayTitle(vehicle);
  const statusInfo = STATUS_META[vehicle.status];

  const vehicleSchema = buildVehicleJsonLd(vehicle);
  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Inventory', path: '/inventory' },
    { name: title, path: `/inventory/${vehicle.slug}` },
  ]);

  const relatedVehicles = (
    await listVehicles({ status: 'InStock', sort: 'newest' })
  )
    .filter((candidate) => candidate.id !== vehicle.id)
    .slice(0, 3);

  const specRows: ReadonlyArray<{ label: string; value: string; mono?: boolean }> =
    [
      { label: 'Year', value: String(vehicle.year) },
      { label: 'Make', value: vehicle.make },
      { label: 'Model', value: vehicle.model },
      { label: 'Trim', value: vehicle.trim },
      { label: 'Stock #', value: vehicle.stockNumber, mono: true },
      { label: 'VIN', value: vehicle.vin, mono: true },
      { label: 'Mileage', value: formatKm(vehicle.mileage) },
      { label: 'Condition', value: vehicle.condition },
      { label: 'Body Style', value: vehicle.bodyStyle },
      { label: 'Drivetrain', value: vehicle.drivetrain },
      { label: 'Transmission', value: vehicle.transmission },
      { label: 'Fuel Type', value: vehicle.fuelType },
      { label: 'Engine', value: vehicle.engine },
      { label: 'Exterior Colour', value: vehicle.exteriorColor },
      { label: 'Interior Colour', value: vehicle.interiorColor },
      { label: 'Availability', value: statusInfo.label },
    ];

  return (
    <div className="bg-[#070708] text-white">
      {/* Zero-error dynamic Schema.org/Vehicle + BreadcrumbList JSON-LD */}
      <JsonLd id="vehicle-jsonld" data={vehicleSchema} />
      <JsonLd id="vdp-breadcrumb-jsonld" data={breadcrumbSchema} />

      {/* Top Architectural Dark Header Strip */}
      <div className="border-b border-white/10 bg-[#0F0F12]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#A1A1AA]">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" className="transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true" className="text-zinc-600">/</li>
                <li>
                  <Link
                    href="/inventory"
                    className="transition-colors hover:text-white"
                  >
                    Inventory
                  </Link>
                </li>
                <li aria-hidden="true" className="text-zinc-600">/</li>
                <li aria-current="page" className="font-semibold text-white">
                  {title}
                </li>
              </ol>
            </nav>

            <Link
              href="/inventory"
              className="inline-flex items-center gap-1.5 font-semibold text-zinc-200 transition-colors hover:text-[#E01A22]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Inventory</span>
            </Link>
          </div>

          {/* Canonical Vehicle Title Header (Single <h1> first in <main>) */}
          <div className="mt-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${statusInfo.badgeClass}`}
                >
                  {statusInfo.label}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-[#A1A1AA]">
                  <Hash className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                  <span>Stock #{vehicle.stockNumber}</span>
                </span>
                <span className="text-zinc-600" aria-hidden="true">•</span>
                <span className="font-mono text-xs text-[#A1A1AA]">
                  VIN: {vehicle.vin}
                </span>
              </div>
              <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
                {title}
              </h1>
            </div>

            <div className="lg:text-right">
              <p className="font-display text-3xl font-bold tracking-[-0.02em] text-white tabular-nums sm:text-4xl">
                {formatCAD(vehicle.price)}{' '}
                <span className="text-sm font-semibold text-[#A1A1AA]">CAD</span>
              </p>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                {DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main VDP Grid */}
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Gallery, Highlights, Full Specs, Overview, BC Compliance */}
          <div className="space-y-8 lg:col-span-8">
            <VehicleGallery images={vehicle.images} vehicleTitle={title} />

            {/* At-a-Glance Architectural Strip */}
            <div className="grid grid-cols-2 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#121215] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
                  <Gauge className="h-3.5 w-3.5 text-[#C4161C]" aria-hidden="true" />
                  <span>Odometer</span>
                </p>
                <p className="mt-1.5 font-display text-base font-bold text-white tabular-nums">
                  {formatKm(vehicle.mileage)}
                </p>
              </div>

              <div className="p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
                  <Cog className="h-3.5 w-3.5 text-[#C4161C]" aria-hidden="true" />
                  <span>Drivetrain</span>
                </p>
                <p className="mt-1.5 font-display text-base font-bold text-white">
                  {vehicle.drivetrain}
                </p>
              </div>

              <div className="p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
                  <Fuel className="h-3.5 w-3.5 text-[#C4161C]" aria-hidden="true" />
                  <span>Fuel Type</span>
                </p>
                <p className="mt-1.5 font-display text-base font-bold text-white">
                  {vehicle.fuelType}
                </p>
              </div>

              <div className="p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
                  <CarFront className="h-3.5 w-3.5 text-[#C4161C]" aria-hidden="true" />
                  <span>Body Style</span>
                </p>
                <p className="mt-1.5 font-display text-base font-bold text-white">
                  {vehicle.bodyStyle}
                </p>
              </div>
            </div>

            {/* Complete Vehicle Specifications */}
            <section className="rounded-xl border border-white/10 bg-[#121215] p-6">
              <h2 className="font-display text-xl font-bold text-white">
                Vehicle Specifications
              </h2>
              <dl className="mt-5 grid grid-cols-1 gap-x-10 gap-y-3 sm:grid-cols-2">
                {specRows.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2.5 text-sm"
                  >
                    <dt className="text-[#A1A1AA]">{spec.label}</dt>
                    <dd
                      className={`text-right font-semibold text-white tabular-nums ${
                        spec.mono ? 'font-mono text-xs tracking-wide' : ''
                      }`}
                    >
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Dealer Overview & Features */}
            <section className="space-y-6 rounded-xl border border-white/10 bg-[#121215] p-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Dealer Overview — {title}
                </h2>
                <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                  {vehicle.description}
                </div>
              </div>

              {vehicle.features.length > 0 && (
                <div className="border-t border-white/10 pt-6">
                  <h3 className="font-display text-base font-bold text-white">
                    Key Features &amp; Equipment
                  </h3>
                  <ul className="mt-3.5 grid grid-cols-1 gap-2.5 text-sm text-zinc-200 sm:grid-cols-2">
                    {vehicle.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C4161C]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* BC VSA Compliance Panel */}
            <section className="space-y-2.5 rounded-xl border border-white/10 bg-[#121215] p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-5 w-5 text-[#C4161C]"
                  aria-hidden="true"
                />
                <h2 className="font-display text-base font-bold text-white">
                  British Columbia VSA Dealer Disclosures
                </h2>
              </div>
              <p className="text-sm font-semibold text-white">
                {DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}
              </p>
              <p className="text-xs leading-relaxed text-[#A1A1AA]">
                Offered by {DEALERSHIP_CONFIG.legalName} (
                {DEALERSHIP_CONFIG.bcCompliance.dealerLicenseLabel}:{' '}
                <span className="font-mono font-semibold text-zinc-200">
                  {DEALER_LICENSE_NUMBER}
                </span>
                ) at {DEALERSHIP_CONFIG.address.fullAddress}. Serving{' '}
                {DEALERSHIP_CONFIG.serviceAreas.join(', ')}. Please confirm
                availability, odometer reading, and final pricing with our Surrey
                sales team prior to purchase.
              </p>
            </section>
          </div>

          {/* Right Sidebar: Pricing Card, CarFax Slot, Inquiry Form, NAP */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#121215] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              <div className="space-y-5 border-t-4 border-t-[#C4161C] p-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
                    Saif Canada Auto Price
                  </p>
                  <p className="mt-1 font-display text-4xl font-bold tracking-[-0.02em] text-white tabular-nums">
                    {formatCAD(vehicle.price)}{' '}
                    <span className="text-sm font-semibold text-[#A1A1AA]">
                      CAD
                    </span>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                    {DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}
                  </p>
                  <p className="mt-3 border-t border-white/10 pt-3 font-mono text-[11px] text-[#A1A1AA]">
                    {DEALERSHIP_CONFIG.bcCompliance.dealerLicenseLabel}:{' '}
                    <span className="font-semibold text-zinc-200">
                      {DEALER_LICENSE_NUMBER}
                    </span>
                  </p>
                </div>

                {/* CarFax Report Slot */}
                <div className="rounded-lg border border-white/10 bg-[#18181B] p-4">
                  <div className="flex items-start gap-3">
                    <FileCheck2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <div className="flex-1 space-y-2.5">
                      <p className="text-sm font-bold text-white">
                        CarFax Canada Report
                      </p>
                      {vehicle.carfaxUrl ? (
                        <>
                          <p className="text-xs text-[#A1A1AA]">
                            Verified history report available for VIN{' '}
                            <span className="font-mono text-zinc-200">
                              {vehicle.vin}
                            </span>
                            .
                          </p>
                          <a
                            href={vehicle.carfaxUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-white/25 bg-white/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#070708]"
                          >
                            <span>View CarFax Report</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </>
                      ) : (
                        <>
                          <p className="text-xs text-[#A1A1AA]">
                            Request the CarFax Canada report for Stock #
                            {vehicle.stockNumber} from our team.
                          </p>
                          <a
                            href="#vehicle-inquiry"
                            className="inline-flex min-h-10 w-full items-center justify-center rounded-md border border-white/20 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:border-[#C4161C] hover:bg-[#C4161C]"
                          >
                            Request CarFax Report
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <a
                  href={DEALERSHIP_CONFIG.phone.href}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#C4161C] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#E01A22] tabular-nums"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call {DEALERSHIP_CONFIG.phone.display}</span>
                </a>

                <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3.5 text-xs text-[#A1A1AA]">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                    <span>Year: {vehicle.year}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Palette className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                    <span className="truncate">{vehicle.exteriorColor}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Inquiry Form */}
            <div id="vehicle-inquiry">
              <VehicleInquiryForm
                vehicleId={vehicle.id}
                vehicleSlug={vehicle.slug}
                vehicleTitle={title}
                stockNumber={vehicle.stockNumber}
                defaultInquiryType={vehicle.carfaxUrl ? 'test-drive' : 'carfax'}
              />
            </div>

            {/* Dealership NAP Card */}
            <div className="space-y-3 rounded-xl border border-white/10 bg-[#121215] p-6 text-sm">
              <h2 className="font-display text-base font-bold text-white">
                {DEALERSHIP_CONFIG.brandName}
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                {DEALERSHIP_CONFIG.legalName}
              </p>
              <p className="flex items-start gap-2 text-zinc-200">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C4161C]"
                  aria-hidden="true"
                />
                <span>{DEALERSHIP_CONFIG.address.fullAddress}</span>
              </p>
              <p className="flex items-start gap-2 text-zinc-200 tabular-nums">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C4161C]"
                  aria-hidden="true"
                />
                <span>{DEALERSHIP_CONFIG.hoursSummary}</span>
              </p>
              <a
                href={DEALERSHIP_CONFIG.address.googleMapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#E01A22] transition-colors hover:text-white"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>

        {/* Related Vehicles */}
        {relatedVehicles.length > 0 && (
          <section className="mt-16 border-t border-white/10 pt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E01A22]">
                  Continue Exploring
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  More In-Stock Vehicles in Surrey
                </h2>
              </div>
              <Link
                href="/inventory"
                className="text-xs font-semibold uppercase tracking-[0.1em] text-zinc-200 transition-colors hover:text-[#E01A22]"
              >
                View All Inventory →
              </Link>
            </div>
            <div className="mt-7 grid grid-cols-1 gap-7 md:grid-cols-3">
              {relatedVehicles.map((item) => (
                <VehicleCard key={item.id} vehicle={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
