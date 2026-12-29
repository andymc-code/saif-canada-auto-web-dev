import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  FileCheck2,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { DEALERSHIP_CONFIG } from '@/config/dealership';
import { QUICK_SEARCH_MAKES } from '@/config/makes';
import { listVehicles } from '@/lib/vehicles/repository';
import { QuickSearchByMake } from '@/components/QuickSearchByMake';
import { VehicleCard } from '@/components/VehicleCard';
import { BODY_STYLE_OPTIONS, DRIVETRAIN_OPTIONS } from '@/types/vehicle';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const activeVehicles = await listVehicles({
    status: 'ACTIVE',
    sort: 'newest',
  });
  const inStockVehicles = activeVehicles.filter((v) => v.status === 'InStock');
  const inStockCount = inStockVehicles.length;
  const inStockCountsByMake = inStockVehicles.reduce<Record<string, number>>(
    (acc, vehicle) => {
      const key = vehicle.make.trim().toLowerCase();
      if (key) {
        acc[key] = (acc[key] || 0) + 1;
      }
      return acc;
    },
    {}
  );

  const featuredVehicles = activeVehicles.slice(0, 6);
  const availableMakes = Array.from(
    new Set([...QUICK_SEARCH_MAKES, ...activeVehicles.map((v) => v.make)])
  ).sort((a, b) => a.localeCompare(b));

  return (
    <div className="bg-white">
      {/* 1. Full-Bleed Showroom Hero (~68vh–74vh) */}
      <section className="relative flex min-h-[66vh] items-center overflow-hidden bg-[#0A0A0A] lg:min-h-[72vh]">
        <Image
          src={DEALERSHIP_CONFIG.heroImagePath}
          alt="2022 Chevrolet Corvette Stingray in the Saif Canada Auto showroom in Surrey, BC"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          quality={85}
          className="object-cover object-[88%_center] md:object-right"
        />
        {/* Subtle Left & Bottom Editorial Legibility Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/85 via-[#0A0A0A]/60 to-[#0A0A0A]/35 md:from-[#0A0A0A]/80 md:via-[#0A0A0A]/35 md:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/65 via-[#0A0A0A]/20 to-[#0A0A0A]/45 md:from-[#0A0A0A]/60 md:via-transparent md:to-[#0A0A0A]/15"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-20 sm:px-6 lg:px-8 lg:pb-28 lg:pt-24">
          <div className="max-w-xl space-y-6">
            <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-200">
              <span aria-hidden="true" className="h-0.5 w-8 bg-[#C4161C]" />
              <span>Surrey, BC • Lower Mainland</span>
            </p>

            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.02em] text-white sm:text-5xl lg:text-6xl">
              Find Your Next Drive in Surrey.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-zinc-200 sm:text-lg">
              Inspected, transparently priced pre-owned vehicles with full CarFax
              history.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/inventory"
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#C4161C] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#9E1116]"
              >
                <span>Browse Inventory</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={DEALERSHIP_CONFIG.phone.href}
                className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/80 bg-black/20 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-[#0A0A0A] tabular-nums"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call (778) 892-2660</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Seamless Floating Showroom Search Bar + Quick Search by Make Band */}
      <div className="bg-[#F7F7F8]">
        <div className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 pb-2 sm:-mt-12 sm:px-6 lg:px-8">
          <search>
            <form
              action="/inventory"
              method="GET"
              aria-label="Search dealership inventory"
              className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xl"
            >
              <div className="grid grid-cols-1 divide-y divide-zinc-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                <div className="p-4 lg:col-span-3">
                  <label
                    htmlFor="hero-q"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52525B]"
                  >
                    Keyword / VIN / Stock #
                  </label>
                  <input
                    id="hero-q"
                    name="q"
                    type="search"
                    placeholder="RAV4, Hybrid, Stock #..."
                    enterKeyHint="search"
                    className="form-control mt-1 w-full border-0 bg-transparent px-0 py-1 text-sm font-medium text-[#0A0A0A] placeholder:text-zinc-400 focus:outline-none"
                  />
                </div>

                <div className="p-4 lg:col-span-2">
                  <label
                    htmlFor="hero-make"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52525B]"
                  >
                    Make
                  </label>
                  <select
                    id="hero-make"
                    name="make"
                    className="form-control mt-1 w-full border-0 bg-transparent px-0 py-1 text-sm font-medium text-[#0A0A0A]"
                  >
                    <option value="">All Makes</option>
                    {availableMakes.map((make) => (
                      <option key={make} value={make}>
                        {make}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 lg:col-span-2">
                  <label
                    htmlFor="hero-body"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52525B]"
                  >
                    Body Style
                  </label>
                  <select
                    id="hero-body"
                    name="bodyStyle"
                    className="form-control mt-1 w-full border-0 bg-transparent px-0 py-1 text-sm font-medium text-[#0A0A0A]"
                  >
                    <option value="">All Styles</option>
                    {BODY_STYLE_OPTIONS.map((style) => (
                      <option key={style} value={style}>
                        {style}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 lg:col-span-2">
                  <label
                    htmlFor="hero-drive"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#52525B]"
                  >
                    Drivetrain
                  </label>
                  <select
                    id="hero-drive"
                    name="drivetrain"
                    className="form-control mt-1 w-full border-0 bg-transparent px-0 py-1 text-sm font-medium text-[#0A0A0A]"
                  >
                    <option value="">All Drivetrains</option>
                    {DRIVETRAIN_OPTIONS.map((drive) => (
                      <option key={drive} value={drive}>
                        {drive}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-stretch p-3 lg:col-span-3">
                  <button
                    type="submit"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#C4161C]"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>Search Vehicles</span>
                  </button>
                </div>
              </div>
            </form>
          </search>
        </div>

        {/* 2b. Interactive Quick Search by Make Scrolling Brand Strip */}
        <QuickSearchByMake inStockCountsByMake={inStockCountsByMake} />
      </div>

      {/* 3. Featured / Live Inventory Section (Crisp White Canvas) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C4161C]">
              <span>Live Showroom Inventory</span>
              <span aria-hidden="true" className="text-zinc-300">/</span>
              <span className="text-[#52525B] tabular-nums">
                {inStockCount} In Stock
              </span>
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#0A0A0A] sm:text-4xl">
              Featured Pre-Owned Vehicles
            </h2>
          </div>

          <Link
            href="/inventory"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] transition-colors hover:text-[#C4161C]"
          >
            <span>View All {activeVehicles.length} Vehicles</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {featuredVehicles.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#E5E7EB] bg-[#F7F7F8] p-12 text-center">
            <h3 className="font-display text-xl font-bold text-[#0A0A0A]">
              New Showroom Arrivals Incoming
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#52525B]">
              Our Surrey inventory is being updated. Call us directly at{' '}
              <a
                href={DEALERSHIP_CONFIG.phone.href}
                className="font-semibold text-[#C4161C] underline"
              >
                {DEALERSHIP_CONFIG.phone.display}
              </a>{' '}
              for early access to arriving vehicles.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        )}

        <p className="mt-8 text-xs text-[#52525B]">
          {DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}
        </p>
      </section>

      {/* 4. Dealership Standards / About Band (Ultra-Light Gray Canvas) */}
      <section
        id="about"
        className="border-y border-[#E5E7EB] bg-[#F7F7F8] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C4161C]">
                The Saif Canada Auto Standard
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#0A0A0A] sm:text-4xl">
                Transparent Buying Across British Columbia
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                {DEALERSHIP_CONFIG.legalName} combines straightforward pricing,
                documented vehicle histories, and attentive personal service for
                drivers across Surrey, Delta, Langley, Richmond, Burnaby, and
                Vancouver.
              </p>
            </div>

            <div className="shrink-0">
              <img
                src={DEALERSHIP_CONFIG.logoPath}
                alt={`${DEALERSHIP_CONFIG.brandName} official logo`}
                width={800}
                height={872}
                loading="lazy"
                className="h-28 w-auto sm:h-32"
              />
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#E5E7EB] bg-white p-7">
              <div className="flex items-center justify-between">
                <ShieldCheck
                  className="h-6 w-6 text-[#C4161C]"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-semibold text-zinc-400">
                  01
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-[#0A0A0A]">
                Licensed BC Dealership
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Regulated by the Vehicle Sales Authority of British Columbia with
                clear, upfront pricing and zero surprise add-ons.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white p-7">
              <div className="flex items-center justify-between">
                <FileCheck2
                  className="h-6 w-6 text-[#C4161C]"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-semibold text-zinc-400">
                  02
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-[#0A0A0A]">
                Verified VIN &amp; CarFax History
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Every vehicle page publishes the full 17-character VIN, verified
                odometer reading in kilometres, and CarFax Canada report access.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-white p-7">
              <div className="flex items-center justify-between">
                <MapPin
                  className="h-6 w-6 text-[#C4161C]"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-semibold text-zinc-400">
                  03
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-[#0A0A0A]">
                Private Sunday Viewings
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Visit our Surrey showroom Monday through Friday, or schedule a
                dedicated Sunday appointment tailored to your timeline.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Architectural Contact, Google Maps & Showroom Hours Section */}
      <section className="bg-[#F7F7F8] pb-20 pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Column: Embedded Google Maps Preview + Address Strip */}
              <div className="flex flex-col border-b border-zinc-200 lg:col-span-7 lg:border-b-0 lg:border-r">
                <div className="relative min-h-[300px] flex-1 bg-zinc-100 sm:min-h-[360px]">
                  <iframe
                    title="Saif Canada Auto showroom map at 12361 Industrial Rd, Surrey, BC"
                    src="https://maps.google.com/maps?q=12361+Industrial+Rd,+Surrey,+BC+V3V+3S4,+Canada&t=&z=15&ie=UTF8&iwloc=&output=embed"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full min-h-[300px] border-0 sm:min-h-[360px]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 bg-white px-6 py-4">
                  <div className="flex items-start gap-2.5 text-sm">
                    <MapPin
                      className="mt-0.5 h-4 w-4 text-[#C4161C] shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#0A0A0A]">
                        12361 Industrial Rd, Surrey, BC V3V 3S4
                      </p>
                      <p className="text-xs text-[#52525B]">
                        Easy access from Hwy 17, Delta, Langley &amp; New Westminster
                      </p>
                    </div>
                  </div>
                  <a
                    href={DEALERSHIP_CONFIG.address.googleMapsQueryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A] transition-colors hover:text-[#C4161C]"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Right Column: Clean Tabular Showroom Hours & Direct Contact */}
              <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5">
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C4161C]">
                      Visit Our Showroom
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] sm:text-3xl">
                      Surrey Showroom &amp; Hours
                    </h2>
                    <p className="mt-2 text-sm text-[#52525B]">
                      {DEALERSHIP_CONFIG.legalName} — serving Surrey, Delta,
                      Langley, Richmond, Burnaby, and Vancouver.
                    </p>
                  </div>

                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#0A0A0A]">
                      <Clock
                        className="h-4 w-4 text-[#C4161C]"
                        aria-hidden="true"
                      />
                      <span>Hours of Operation</span>
                    </h3>
                    <dl className="mt-3.5 divide-y divide-zinc-200 border-y border-zinc-200 text-sm tabular-nums">
                      {DEALERSHIP_CONFIG.hours.map((entry) => (
                        <div
                          key={entry.label}
                          className="flex items-center justify-between gap-4 py-3"
                        >
                          <dt className="font-medium text-[#52525B]">
                            {entry.label}
                          </dt>
                          <dd
                            className={
                              entry.status === 'closed'
                                ? 'font-semibold text-zinc-400'
                                : entry.status === 'appointment'
                                  ? 'font-semibold text-[#C4161C]'
                                  : 'font-semibold text-[#0A0A0A]'
                            }
                          >
                            {entry.hoursDisplay}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#52525B]">
                      Direct Sales Desk
                    </p>
                    <a
                      href={DEALERSHIP_CONFIG.phone.href}
                      className="inline-block font-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] hover:text-[#C4161C] transition-colors tabular-nums"
                    >
                      {DEALERSHIP_CONFIG.phone.display}
                    </a>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/contact"
                    className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-[#C4161C] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#9E1116]"
                  >
                    Book a Viewing
                  </Link>
                  <a
                    href={DEALERSHIP_CONFIG.phone.href}
                    className="inline-flex min-h-11 items-center justify-center rounded-md border border-zinc-300 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#F7F7F8]"
                  >
                    Call Now
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
