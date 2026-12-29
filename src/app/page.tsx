import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeDollarSign,
  CheckCircle2,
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
    <div className="bg-[#070708] text-white">
      {/* 1. Full-Bleed Corvette Showroom Hero (~68vh–74vh) */}
      <section className="relative flex min-h-[68vh] items-center overflow-hidden bg-[#070708] lg:min-h-[74vh]">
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070708]/88 via-[#070708]/60 to-[#070708]/35 md:from-[#070708]/82 md:via-[#070708]/35 md:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070708] via-[#070708]/20 to-[#070708]/45 md:from-[#070708]/95 md:via-transparent md:to-[#070708]/20"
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
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#C4161C] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#E01A22]"
              >
                <span>Browse Inventory</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={DEALERSHIP_CONFIG.phone.href}
                className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/75 bg-black/35 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-[#070708] tabular-nums"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call (778) 892-2660</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Elevated Dark Glass Search Bar + Full-Color Brand Marquee */}
      <div className="bg-[#070708]">
        <div className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 pb-8 sm:-mt-12 sm:px-6 lg:px-8">
          <search>
            <form
              action="/inventory"
              method="GET"
              aria-label="Search dealership inventory"
              className="overflow-hidden rounded-xl border border-white/15 bg-[#121215]/95 shadow-[0_24px_60px_rgba(0,0,0,0.8)] backdrop-blur-md"
            >
              <div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                <div className="p-4 lg:col-span-3">
                  <label
                    htmlFor="hero-q"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]"
                  >
                    Keyword / VIN / Stock #
                  </label>
                  <input
                    id="hero-q"
                    name="q"
                    type="search"
                    placeholder="RAV4, Hybrid, Stock #..."
                    enterKeyHint="search"
                    className="form-control mt-1.5 w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-1.5 text-sm font-medium text-white placeholder:text-zinc-400 transition-colors focus:border-[#C4161C]"
                  />
                </div>

                <div className="p-4 lg:col-span-2">
                  <label
                    htmlFor="hero-make"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]"
                  >
                    Make
                  </label>
                  <select
                    id="hero-make"
                    name="make"
                    className="form-control mt-1.5 w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-1.5 text-sm font-medium text-white transition-colors focus:border-[#C4161C]"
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
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]"
                  >
                    Body Style
                  </label>
                  <select
                    id="hero-body"
                    name="bodyStyle"
                    className="form-control mt-1.5 w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-1.5 text-sm font-medium text-white transition-colors focus:border-[#C4161C]"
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
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]"
                  >
                    Drivetrain
                  </label>
                  <select
                    id="hero-drive"
                    name="drivetrain"
                    className="form-control mt-1.5 w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-1.5 text-sm font-medium text-white transition-colors focus:border-[#C4161C]"
                  >
                    <option value="">All Drivetrains</option>
                    {DRIVETRAIN_OPTIONS.map((drive) => (
                      <option key={drive} value={drive}>
                        {drive}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-stretch p-3.5 lg:col-span-3">
                  <button
                    type="submit"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#C4161C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#E01A22]"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>Search Vehicles</span>
                  </button>
                </div>
              </div>
            </form>
          </search>
        </div>

        {/* 2b. Interactive Quick Search by Make Scrolling Brand Strip (#0F0F12) */}
        <QuickSearchByMake inStockCountsByMake={inStockCountsByMake} />
      </div>

      {/* 3. Featured / Live Inventory Section (Deep Black Canvas) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E01A22]">
              <span>Live Showroom Inventory</span>
              <span aria-hidden="true" className="text-zinc-600">/</span>
              <span className="text-[#A1A1AA] tabular-nums">
                {inStockCount} In Stock
              </span>
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
              Featured Pre-Owned Vehicles
            </h2>
          </div>

          <Link
            href="/inventory"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-200 transition-colors hover:text-[#E01A22]"
          >
            <span>View All {activeVehicles.length} Vehicles</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {featuredVehicles.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#121215] p-12 text-center">
            <h3 className="font-display text-xl font-bold text-white">
              New Showroom Arrivals Incoming
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#A1A1AA]">
              Our Surrey inventory is being updated. Call us directly at{' '}
              <a
                href={DEALERSHIP_CONFIG.phone.href}
                className="font-semibold text-[#E01A22] underline underline-offset-4 hover:text-white"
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

        <p className="mt-8 text-xs text-[#A1A1AA]">
          {DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}
        </p>
      </section>

      {/* 4. Fixed Parallax Mid-Page Showroom Band — Why Buy From Us & Financing */}
      <section
        id="about"
        className="parallax-surface relative overflow-hidden border-y border-white/10 bg-[#0A0A0A] bg-cover bg-center bg-scroll py-20 sm:py-24 md:bg-fixed"
        style={{
          backgroundImage: "url('/images/backgrounds/showroom-bg.png')",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070708]/85 via-transparent to-[#070708]/90"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#E01A22]">
                <span aria-hidden="true" className="h-0.5 w-7 bg-[#C4161C]" />
                <span>The Saif Canada Auto Standard</span>
              </p>
              <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
                Transparent Buying Across British Columbia
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {DEALERSHIP_CONFIG.legalName} pairs hand-selected inventory,
                verified vehicle histories, and tailored personal service for
                drivers across Surrey, Delta, Langley, Richmond, Burnaby, and
                Vancouver.
              </p>
            </div>

            <div className="shrink-0">
              <img
                src={DEALERSHIP_CONFIG.logoDarkPath}
                alt={`${DEALERSHIP_CONFIG.brandName} official crest`}
                width={800}
                height={872}
                loading="lazy"
                className="h-28 w-auto drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)] sm:h-32"
              />
            </div>
          </div>

          {/* Two Floating Dark Glass Luxury Cards Over Fixed Showroom Parallax */}
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-xl border border-white/10 border-l-2 border-l-[#C4161C] bg-black/75 p-7 shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop-blur-md sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#E01A22]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Why Buy From Us</span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-zinc-500">
                    01
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-white">
                  Licensed BC Showroom &amp; Verified History
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  Regulated by the Vehicle Sales Authority of British Columbia,
                  every vehicle listing publishes its complete 17-character VIN,
                  verified kilometre odometer, and direct CarFax Canada report
                  access—with straightforward pricing and zero surprise add-ons.
                </p>

                <ul className="mt-5 space-y-2.5 text-sm text-zinc-200">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <span>Full VIN &amp; verified odometer published online</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <span>CarFax Canada history access on every vehicle</span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-white/10">
                <Link
                  href="/inventory"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:text-[#E01A22]"
                >
                  <span>Browse Inspected Inventory</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/10 border-l-2 border-l-[#C4161C] bg-black/75 p-7 shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop-blur-md sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#E01A22]">
                    <BadgeDollarSign className="h-4 w-4" aria-hidden="true" />
                    <span>Financing &amp; Private Appointments</span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-zinc-500">
                    02
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-white">
                  Tailored Financing, Trade-Ins &amp; Sunday Viewings
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  Whether you are comparing payment options, trading in your
                  current vehicle, or arranging a dedicated one-on-one Sunday
                  showroom viewing in Surrey, our team works around your schedule.
                </p>

                <ul className="mt-5 space-y-2.5 text-sm text-zinc-200">
                  <li className="flex items-center gap-2.5">
                    <FileCheck2
                      className="h-4 w-4 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <span>Transparent BC financing &amp; trade-in appraisals</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Clock
                      className="h-4 w-4 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <span>Weekday showroom + private Sunday appointments</span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-white/10 pt-5">
                <Link
                  href="/contact"
                  className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#C4161C] px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E01A22]"
                >
                  <span>Schedule a Viewing</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <a
                  href={DEALERSHIP_CONFIG.phone.href}
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-zinc-200 transition-colors hover:text-white tabular-nums"
                >
                  {DEALERSHIP_CONFIG.phone.display}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Secondary Fixed Parallax Band — Surrey Showroom, Google Maps & Hours */}
      <section
        className="parallax-surface relative overflow-hidden bg-[#070708] bg-cover bg-center bg-scroll py-20 sm:py-24 md:bg-fixed"
        style={{
          backgroundImage: "url('/images/backgrounds/luxury-spot-bg.png')",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070708]/90 via-black/72 to-[#050506]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0D0D10]/85 shadow-[0_28px_70px_rgba(0,0,0,0.75)] backdrop-blur-md">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Column: Embedded Google Maps Preview + Dark Address Strip */}
              <div className="flex flex-col border-b border-white/10 lg:col-span-7 lg:border-b-0 lg:border-r">
                <div className="relative min-h-[300px] flex-1 bg-[#121215] sm:min-h-[360px]">
                  <iframe
                    title="Saif Canada Auto showroom map at 12361 Industrial Rd, Surrey, BC"
                    src="https://maps.google.com/maps?q=12361+Industrial+Rd,+Surrey,+BC+V3V+3S4,+Canada&t=&z=15&ie=UTF8&iwloc=&output=embed"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full min-h-[300px] w-full border-0 sm:min-h-[360px]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#121215]/95 px-6 py-4">
                  <div className="flex items-start gap-2.5 text-sm">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#C4161C]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-white">
                        12361 Industrial Rd, Surrey, BC V3V 3S4
                      </p>
                      <p className="text-xs text-[#A1A1AA]">
                        Easy access from Hwy 17, Delta, Langley &amp; New Westminster
                      </p>
                    </div>
                  </div>
                  <a
                    href={DEALERSHIP_CONFIG.address.googleMapsQueryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-zinc-200 transition-colors hover:text-[#E01A22]"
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
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E01A22]">
                      Visit Our Showroom
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
                      Surrey Showroom &amp; Hours
                    </h2>
                    <p className="mt-2 text-sm text-[#A1A1AA]">
                      {DEALERSHIP_CONFIG.legalName} — serving Surrey, Delta,
                      Langley, Richmond, Burnaby, and Vancouver.
                    </p>
                  </div>

                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-white">
                      <Clock
                        className="h-4 w-4 text-[#C4161C]"
                        aria-hidden="true"
                      />
                      <span>Hours of Operation</span>
                    </h3>
                    <dl className="mt-3.5 divide-y divide-white/10 border-y border-white/10 text-sm tabular-nums">
                      {DEALERSHIP_CONFIG.hours.map((entry) => (
                        <div
                          key={entry.label}
                          className="flex items-center justify-between gap-4 py-3"
                        >
                          <dt className="font-medium text-[#A1A1AA]">
                            {entry.label}
                          </dt>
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

                  <div className="space-y-1.5 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]">
                      Direct Sales Desk
                    </p>
                    <a
                      href={DEALERSHIP_CONFIG.phone.href}
                      className="inline-block font-display text-2xl font-bold tracking-[-0.02em] text-white transition-colors hover:text-[#E01A22] tabular-nums"
                    >
                      {DEALERSHIP_CONFIG.phone.display}
                    </a>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/contact"
                    className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-[#C4161C] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E01A22]"
                  >
                    Book a Viewing
                  </Link>
                  <a
                    href={DEALERSHIP_CONFIG.phone.href}
                    className="inline-flex min-h-11 items-center justify-center rounded-md border border-white/25 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#070708]"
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
