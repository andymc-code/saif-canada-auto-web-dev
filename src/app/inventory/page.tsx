import type { Metadata } from 'next';
import Link from 'next/link';
import { Filter, RotateCcw, Search, X } from 'lucide-react';
import { DEALERSHIP_CONFIG } from '@/config/dealership';
import { QUICK_SEARCH_MAKES } from '@/config/makes';
import {
  buildBreadcrumbJsonLd,
  buildInventoryItemListJsonLd,
} from '@/lib/seo/schema';
import { listVehicles } from '@/lib/vehicles/repository';
import { JsonLd } from '@/components/JsonLd';
import { VehicleCard } from '@/components/VehicleCard';
import {
  BODY_STYLE_OPTIONS,
  DRIVETRAIN_OPTIONS,
  FUEL_TYPE_OPTIONS,
  type InventoryQueryFilters,
} from '@/types/vehicle';

export const dynamic = 'force-dynamic';

interface InventoryPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = params[key];
  if (Array.isArray(val)) return val[0] || '';
  return val || '';
}

function resolveCanonicalMake(rawMake: string, knownMakes: string[]): string {
  const trimmed = rawMake.trim();
  if (!trimmed) return '';
  const match = knownMakes.find(
    (candidate) => candidate.toLowerCase() === trimmed.toLowerCase()
  );
  return match || trimmed;
}

export async function generateMetadata({
  searchParams,
}: InventoryPageProps): Promise<Metadata> {
  const rawParams = await searchParams;
  const rawMake = getParam(rawParams, 'make');
  const canonicalMake = resolveCanonicalMake(rawMake, [...QUICK_SEARCH_MAKES]);

  if (canonicalMake) {
    return {
      title: `Used ${canonicalMake} Vehicles for Sale in Surrey, BC`,
      description: `Browse inspected pre-owned ${canonicalMake} vehicles for sale at ${DEALERSHIP_CONFIG.brandName} in Surrey, BC. Serving Surrey, Delta, Langley, Richmond, Burnaby, and Vancouver.`,
      alternates: {
        canonical: `/inventory?make=${encodeURIComponent(canonicalMake)}`,
      },
    };
  }

  return {
    title: 'Pre-Owned Inventory in Surrey, BC',
    description:
      'Browse live in-stock pre-owned cars, SUVs, hybrids, and trucks for sale at Saif Canada Auto in Surrey, BC. Serving Surrey, Delta, Langley, Richmond, Burnaby, and Vancouver.',
    alternates: {
      canonical: '/inventory',
    },
  };
}

export default async function InventoryPage({
  searchParams,
}: InventoryPageProps) {
  const rawParams = await searchParams;
  const q = getParam(rawParams, 'q');
  const make = getParam(rawParams, 'make');
  const bodyStyle = getParam(rawParams, 'bodyStyle');
  const drivetrain = getParam(rawParams, 'drivetrain');
  const fuelType = getParam(rawParams, 'fuelType');
  const maxPriceRaw = getParam(rawParams, 'maxPrice');
  const statusParam = getParam(rawParams, 'status') || 'ACTIVE';
  const sortParam = (getParam(rawParams, 'sort') ||
    'newest') as InventoryQueryFilters['sort'];

  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;

  const statusFilter: InventoryQueryFilters['status'] =
    statusParam === 'InStock' ||
    statusParam === 'Pending' ||
    statusParam === 'SoldOut' ||
    statusParam === 'ALL'
      ? statusParam
      : 'ACTIVE';

  const [allVehicles, filteredVehicles] = await Promise.all([
    listVehicles({ status: 'ALL', sort: 'newest' }),
    listVehicles({
      q: q || undefined,
      make: make || undefined,
      bodyStyle: bodyStyle || undefined,
      drivetrain: drivetrain || undefined,
      fuelType: fuelType || undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      status: statusFilter,
      sort: sortParam,
    }),
  ]);

  const makePool = Array.from(
    new Set([...QUICK_SEARCH_MAKES, ...allVehicles.map((v) => v.make)])
  );
  const selectedMake = resolveCanonicalMake(make, makePool);
  const makes = Array.from(
    new Set(selectedMake ? [...makePool, selectedMake] : makePool)
  ).sort((a, b) => a.localeCompare(b));

  const hasActiveFilters = Boolean(
    q ||
      make ||
      bodyStyle ||
      drivetrain ||
      fuelType ||
      maxPriceRaw ||
      statusParam !== 'ACTIVE'
  );

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Inventory', path: '/inventory' },
  ]);
  const itemListSchema = buildInventoryItemListJsonLd(filteredVehicles);

  return (
    <div className="bg-[#070708] text-white">
      <JsonLd id="inventory-breadcrumb-jsonld" data={breadcrumbSchema} />
      <JsonLd id="inventory-itemlist-jsonld" data={itemListSchema} />

      {/* Fixed Parallax Inventory Header Banner with Smooth Bottom Fade */}
      <div
        className="parallax-surface relative overflow-hidden bg-[#0A0A0A] bg-cover bg-center bg-scroll pb-24 pt-12 sm:pb-28 sm:pt-16 md:bg-fixed"
        style={{
          backgroundImage: "url('/images/backgrounds/inventory-bg.png')",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070708] via-[#070708]/45 to-black/50"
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
                Inventory
              </li>
            </ol>
          </nav>

          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#E01A22]">
                <span aria-hidden="true" className="h-0.5 w-7 bg-[#C4161C]" />
                <span>
                  Surrey Showroom • {filteredVehicles.length}{' '}
                  {filteredVehicles.length === 1 ? 'Vehicle' : 'Vehicles'}
                </span>
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-5xl">
                {selectedMake
                  ? `Pre-Owned ${selectedMake} Inventory`
                  : 'Pre-Owned Inventory'}
              </h1>
              {selectedMake && (
                <div className="mt-3.5">
                  <Link
                    href="/inventory"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:border-[#C4161C] hover:bg-[#C4161C]"
                  >
                    <span>Make: {selectedMake}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="visually-hidden">Clear make filter</span>
                  </Link>
                </div>
              )}
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-200">
                Inspected pre-owned vehicles available at{' '}
                {DEALERSHIP_CONFIG.brandName} ({DEALERSHIP_CONFIG.address.streetAddress},
                Surrey, BC) with verified VINs and CarFax history access.
              </p>
            </div>

            <p className="text-xs text-zinc-300 sm:max-w-xs sm:text-right">
              {DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content — Dark Refine Inventory Card Sliding Over Parallax Header */}
      <div className="relative z-10 mx-auto -mt-14 max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {/* Semantic SSR Filter Bar */}
        <search>
          <form
            key={`${q}|${selectedMake}|${bodyStyle}|${drivetrain}|${fuelType}|${maxPriceRaw}|${statusFilter}|${sortParam}`}
            action="/inventory"
            method="GET"
            aria-label="Filter vehicle inventory"
            className="rounded-xl border border-white/15 bg-[#121215]/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-md sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
              <h2 className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
                <Filter className="h-4 w-4 text-[#C4161C]" aria-hidden="true" />
                <span>Refine Inventory</span>
              </h2>
              {hasActiveFilters && (
                <Link
                  href="/inventory"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E01A22] transition-colors hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset filters</span>
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <label
                  htmlFor="filter-q"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Keyword, Stock #, or VIN
                </label>
                <input
                  id="filter-q"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder="e.g. RAV4, Hybrid, SCA..."
                  enterKeyHint="search"
                  className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-sm text-white placeholder:text-zinc-400 transition-colors focus:border-[#C4161C]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="filter-make"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Make
                </label>
                <select
                  id="filter-make"
                  name="make"
                  defaultValue={selectedMake}
                  className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-sm text-white transition-colors focus:border-[#C4161C]"
                >
                  <option value="">All Makes</option>
                  {makes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="filter-body"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Body Style
                </label>
                <select
                  id="filter-body"
                  name="bodyStyle"
                  defaultValue={bodyStyle}
                  className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-sm text-white transition-colors focus:border-[#C4161C]"
                >
                  <option value="">All Body Styles</option>
                  {BODY_STYLE_OPTIONS.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="filter-drive"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Drivetrain
                </label>
                <select
                  id="filter-drive"
                  name="drivetrain"
                  defaultValue={drivetrain}
                  className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-sm text-white transition-colors focus:border-[#C4161C]"
                >
                  <option value="">All Drivetrains</option>
                  {DRIVETRAIN_OPTIONS.map((drive) => (
                    <option key={drive} value={drive}>
                      {drive}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="filter-fuel"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Fuel Type
                </label>
                <select
                  id="filter-fuel"
                  name="fuelType"
                  defaultValue={fuelType}
                  className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-sm text-white transition-colors focus:border-[#C4161C]"
                >
                  <option value="">All Fuel Types</option>
                  {FUEL_TYPE_OPTIONS.map((fuel) => (
                    <option key={fuel} value={fuel}>
                      {fuel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="filter-maxPrice"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Max Price (CAD)
                </label>
                <select
                  id="filter-maxPrice"
                  name="maxPrice"
                  defaultValue={maxPriceRaw}
                  className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-sm text-white transition-colors focus:border-[#C4161C]"
                >
                  <option value="">Any Budget</option>
                  <option value="20000">Under $20,000</option>
                  <option value="30000">Under $30,000</option>
                  <option value="40000">Under $40,000</option>
                  <option value="50000">Under $50,000</option>
                  <option value="75000">Under $75,000</option>
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="filter-status"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Availability
                </label>
                <select
                  id="filter-status"
                  name="status"
                  defaultValue={statusFilter}
                  className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-sm text-white transition-colors focus:border-[#C4161C]"
                >
                  <option value="ACTIVE">In Stock &amp; Pending</option>
                  <option value="InStock">In Stock Only</option>
                  <option value="Pending">Sale Pending</option>
                  <option value="SoldOut">Recently Sold</option>
                  <option value="ALL">All Vehicles</option>
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="filter-sort"
                  className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]"
                >
                  Sort By
                </label>
                <select
                  id="filter-sort"
                  name="sort"
                  defaultValue={sortParam}
                  className="form-control w-full rounded-md border border-white/15 bg-[#18181B] px-3 py-2 text-sm text-white transition-colors focus:border-[#C4161C]"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="mileage-asc">Mileage: Lowest First</option>
                  <option value="year-desc">Model Year: Newest</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end border-t border-white/10 pt-4">
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#C4161C] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#E01A22]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Apply Filters</span>
              </button>
            </div>
          </form>
        </search>

        {/* Inventory Grid */}
        {filteredVehicles.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#121215] p-12 text-center">
            <h2 className="font-display text-xl font-bold text-white">
              No Matching Vehicles Found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A1A1AA]">
              Try adjusting your filters or call our Surrey showroom at{' '}
              <a
                href={DEALERSHIP_CONFIG.phone.href}
                className="font-semibold text-[#E01A22] underline underline-offset-4 hover:text-white"
              >
                {DEALERSHIP_CONFIG.phone.display}
              </a>{' '}
              to inquire about upcoming inventory.
            </p>
            <div className="mt-5">
              <Link
                href="/inventory"
                className="inline-flex min-h-11 items-center rounded-md bg-[#C4161C] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#E01A22]"
              >
                View All Vehicles
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-9 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredVehicles.map((vehicle, index) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                isLcp={index === 0}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
