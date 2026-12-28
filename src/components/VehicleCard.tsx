import Link from 'next/link';
import { ArrowRight, FileCheck2 } from 'lucide-react';
import { formatCAD, formatKm } from '@/config/dealership';
import {
  generateVehicleImageAlt,
  getVehicleDisplayTitle,
} from '@/lib/vehicles/slug';
import { STATUS_META, type Vehicle } from '@/types/vehicle';

interface VehicleCardProps {
  vehicle: Vehicle;
  isLcp?: boolean;
}

export function VehicleCard({ vehicle, isLcp = false }: VehicleCardProps) {
  const fullTitle = getVehicleDisplayTitle(vehicle);
  const mainTitle = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const href = `/inventory/${vehicle.slug}`;
  const primaryImage = vehicle.images[0];
  const imgSrc = primaryImage?.url || '/vehicle-placeholder.svg';
  const imgAlt = primaryImage?.alt || generateVehicleImageAlt(vehicle, 0);
  const showStatusPill = vehicle.status === 'Pending' || vehicle.status === 'SoldOut';
  const statusInfo = STATUS_META[vehicle.status];

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-all duration-200 hover:border-zinc-300 hover:shadow-lg">
      {/* Edge-to-Edge 16:10 Showroom Image */}
      <Link
        href={href}
        className="relative block aspect-[16/10] overflow-hidden bg-[#F4F4F5]"
      >
        <img
          src={imgSrc}
          alt={imgAlt}
          width={1600}
          height={1000}
          fetchPriority={isLcp ? 'high' : undefined}
          loading={isLcp ? 'eager' : 'lazy'}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {showStatusPill && (
          <span
            className={`absolute left-3.5 top-3.5 inline-flex items-center rounded border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] shadow-xs ${statusInfo.badgeClass}`}
          >
            {statusInfo.label}
          </span>
        )}
      </Link>

      {/* Clean Typographic Specs Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-[#0A0A0A] group-hover:text-[#C4161C] transition-colors">
              <Link href={href}>{mainTitle}</Link>
            </h3>
            <p className="mt-0.5 truncate text-sm text-[#52525B]">
              {vehicle.trim}
            </p>
          </div>
          {vehicle.carfaxUrl && (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded border border-zinc-200 bg-[#F7F7F8] px-2 py-0.5 text-[11px] font-medium text-[#18181B]"
              title="CarFax Canada history available"
            >
              <FileCheck2
                className="h-3 w-3 text-[#C4161C]"
                aria-hidden="true"
              />
              <span>CarFax</span>
            </span>
          )}
        </div>

        {/* Prominent Tabular Price */}
        <div className="mt-4 flex items-baseline justify-between gap-2">
          <p className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A] tabular-nums">
            {formatCAD(vehicle.price)}
          </p>
          <span className="text-[11px] font-medium text-[#52525B]">
            + taxes &amp; fees
          </span>
        </div>

        {/* Key Specs Separated by Thin Vertical Dividers */}
        <dl className="mt-4 grid grid-cols-3 divide-x divide-zinc-200 border-t border-zinc-100 pt-3.5 text-xs">
          <div className="pr-2">
            <dt className="visually-hidden">Mileage</dt>
            <dd className="font-semibold text-[#18181B] tabular-nums truncate">
              {formatKm(vehicle.mileage)}
            </dd>
          </div>
          <div className="px-2.5">
            <dt className="visually-hidden">Drivetrain</dt>
            <dd className="font-medium text-[#52525B] truncate">
              {vehicle.drivetrain}
            </dd>
          </div>
          <div className="pl-2.5">
            <dt className="visually-hidden">Transmission</dt>
            <dd className="font-medium text-[#52525B] truncate">
              {vehicle.transmission}
            </dd>
          </div>
        </dl>
      </div>

      {/* Full-Width Subtle Action Strip */}
      <Link
        href={href}
        className="mt-auto flex min-h-11 items-center justify-between border-t border-[#E5E7EB] bg-[#F7F7F8] px-5 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A] transition-colors group-hover:border-[#C4161C] group-hover:bg-[#C4161C] group-hover:text-white"
      >
        <span>
          View Details
          <span className="visually-hidden"> for {fullTitle}</span>
        </span>
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </article>
  );
}
