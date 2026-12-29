'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import {
  ExternalLink,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { DEALERSHIP_CONFIG, formatCAD, formatKm } from '@/config/dealership';
import { getFirebaseClientServices } from '@/lib/firebase/client';
import { getVehicleDisplayTitle } from '@/lib/vehicles/slug';
import {
  STATUS_META,
  VEHICLE_STATUSES,
  type Vehicle,
  type VehicleInquiry,
  type VehicleStatus,
} from '@/types/vehicle';

interface AdminInventoryDashboardProps {
  initialVehicles: Vehicle[];
  inquiries: VehicleInquiry[];
  adminEmail: string;
}

export function AdminInventoryDashboard({
  initialVehicles,
  inquiries,
  adminEmail,
}: AdminInventoryDashboardProps) {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | 'ALL'>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);

  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogTitleId = useId();
  const tableCaptionId = useId();

  useEffect(() => {
    setVehicles(initialVehicles);
  }, [initialVehicles]);

  const counts = useMemo(() => {
    return {
      total: vehicles.length,
      inStock: vehicles.filter((v) => v.status === 'InStock').length,
      pending: vehicles.filter((v) => v.status === 'Pending').length,
      soldOut: vehicles.filter((v) => v.status === 'SoldOut').length,
    };
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return vehicles.filter((v) => {
      if (statusFilter !== 'ALL' && v.status !== statusFilter) return false;
      if (terms.length === 0) return true;
      const haystack = [
        v.year,
        v.make,
        v.model,
        v.trim,
        v.stockNumber,
        v.vin,
        v.exteriorColor,
        v.bodyStyle,
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [vehicles, query, statusFilter]);

  async function handleStatusChange(vehicle: Vehicle, nextStatus: VehicleStatus) {
    setBusyId(vehicle.id);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const res = await fetch(`/api/admin/vehicles/${vehicle.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setErrorMessage(payload?.error || 'Could not update vehicle status.');
        return;
      }

      setVehicles((prev) =>
        prev.map((item) => (item.id === vehicle.id ? payload.vehicle : item))
      );
      setStatusMessage(
        `Updated ${getVehicleDisplayTitle(vehicle)} to ${STATUS_META[nextStatus].label}. Public SSR pages and feeds refreshed.`
      );
      router.refresh();
    } catch {
      setErrorMessage('Network error updating status.');
    } finally {
      setBusyId(null);
    }
  }

  function requestDelete(vehicle: Vehicle) {
    setDeleteTarget(vehicle);
    const dialog = deleteDialogRef.current;
    if (dialog && !dialog.open) {
      dialog.returnValue = '';
      dialog.showModal();
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    deleteDialogRef.current?.close('delete');
    setBusyId(target.id);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const res = await fetch(`/api/admin/vehicles/${target.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        setErrorMessage(payload?.error || 'Could not delete vehicle.');
        return;
      }

      setVehicles((prev) => prev.filter((item) => item.id !== target.id));
      setStatusMessage(
        `Deleted ${getVehicleDisplayTitle(target)} (Stock #${target.stockNumber}).`
      );
      router.refresh();
    } catch {
      setErrorMessage('Network error deleting vehicle.');
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  }

  async function handleSignOut() {
    try {
      await fetch('/api/admin/session', { method: 'DELETE' });
      const { auth } = getFirebaseClientServices();
      await signOut(auth).catch(() => {});
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header & Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src={DEALERSHIP_CONFIG.logoMarkPath}
            alt={DEALERSHIP_CONFIG.brandName}
            width={512}
            height={512}
            className="h-12 w-12 shrink-0 object-contain"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C4161C]">
              Saif Canada Auto • Inventory Management
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-slate-950">
              Dealership Admin Portal
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Signed in as <span className="font-semibold text-slate-900">{adminEmail}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/vehicles/new"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#C4161C] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white shadow-xs hover:bg-[#9E1116] transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add New Vehicle</span>
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Listings</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {counts.total}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-xs font-medium text-emerald-800">In Stock</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-950 tabular-nums">
            {counts.inStock}
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
          <p className="text-xs font-medium text-amber-800">Sale Pending</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-950 tabular-nums">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Sold Out</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-700 tabular-nums">
            {counts.soldOut}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-slate-500">Recent Inquiries</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
            {inquiries.length}
          </p>
        </div>
      </div>

      {/* Live Status / Error Announcements */}
      <div role="status" aria-live="polite" className="min-h-0">
        {statusMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            {statusMessage}
          </div>
        )}
      </div>
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
        >
          {errorMessage}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 space-y-1">
          <label
            htmlFor="admin-search"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Quick Search Inventory
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by year, make, model, stock #, or VIN..."
              className="form-control w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-950"
            />
          </div>
        </div>

        <div className="w-full space-y-1 sm:w-52">
          <label
            htmlFor="admin-status-filter"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Status Filter
          </label>
          <select
            id="admin-status-filter"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as VehicleStatus | 'ALL')
            }
            className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
          >
            <option value="ALL">All Statuses ({counts.total})</option>
            <option value="InStock">In Stock ({counts.inStock})</option>
            <option value="Pending">Pending ({counts.pending})</option>
            <option value="SoldOut">Sold Out ({counts.soldOut})</option>
          </select>
        </div>
      </div>

      {/* Responsive Inventory Data Table (Container Query + Sticky Headers) */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={tableCaptionId}
        className="admin-table-wrapper"
      >
        <table className="admin-table">
          <caption id={tableCaptionId} className="visually-hidden">
            Saif Canada Auto vehicle inventory management table
          </caption>
          <thead>
            <tr>
              <th scope="col">Vehicle</th>
              <th scope="col">Stock / VIN</th>
              <th scope="col">Price (CAD)</th>
              <th scope="col">Mileage</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVehicles.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500">
                  No vehicles match your current filter. Click{' '}
                  <strong>Add New Vehicle</strong> to publish a listing.
                </td>
              </tr>
            ) : (
              filteredVehicles.map((vehicle) => {
                const title = getVehicleDisplayTitle(vehicle);
                const isBusy = busyId === vehicle.id;

                return (
                  <tr key={vehicle.id}>
                    <th scope="row">
                      <div className="flex items-center gap-3">
                        <img
                          src={vehicle.images[0]?.url || '/vehicle-placeholder.svg'}
                          alt=""
                          width={72}
                          height={48}
                          loading="lazy"
                          className="h-12 w-18 shrink-0 rounded-md border border-slate-200 object-cover bg-slate-900"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-950">{title}</p>
                          <p className="text-xs text-slate-500 truncate">
                            /inventory/{vehicle.slug}
                          </p>
                        </div>
                      </div>
                    </th>
                    <td data-label="Stock / VIN">
                      <div className="font-mono text-xs">
                        <p className="font-semibold text-slate-900">
                          {vehicle.stockNumber}
                        </p>
                        <p className="text-slate-500">{vehicle.vin}</p>
                      </div>
                    </td>
                    <td data-label="Price (CAD)" className="font-semibold tabular-nums">
                      {formatCAD(vehicle.price)}
                    </td>
                    <td data-label="Mileage" className="tabular-nums text-slate-700">
                      {formatKm(vehicle.mileage)}
                    </td>
                    <td data-label="Status">
                      <label
                        htmlFor={`status-${vehicle.id}`}
                        className="visually-hidden"
                      >
                        Status for {title}
                      </label>
                      <select
                        id={`status-${vehicle.id}`}
                        value={vehicle.status}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleStatusChange(
                            vehicle,
                            e.target.value as VehicleStatus
                          )
                        }
                        className={`min-h-9 rounded-lg border px-2.5 py-1 text-xs font-semibold ${STATUS_META[vehicle.status].badgeClass}`}
                      >
                        {VEHICLE_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_META[status].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td data-label="Actions">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/inventory/${vehicle.slug}`}
                          target="_blank"
                          aria-label={`View live VDP for ${title}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Live</span>
                        </Link>

                        <Link
                          href={`/admin/vehicles/${vehicle.id}/edit`}
                          aria-label={`Edit ${title}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => requestDelete(vehicle)}
                          aria-label={`Delete ${title}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Customer Inquiries Panel */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-950">
            <MessageSquare className="h-5 w-5 text-[#C4161C]" aria-hidden="true" />
            <span>Recent Buyer Inquiries ({inquiries.length})</span>
          </h2>
        </div>

        {inquiries.length === 0 ? (
          <p className="text-sm text-slate-500">
            No customer inquiries submitted yet. Leads from Vehicle Detail Pages
            and the Contact page appear here automatically.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {inquiries.map((inq) => (
              <li key={inq.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-950">
                    {inq.fullName}{' '}
                    <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {inq.inquiryType}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {new Date(inq.createdAt).toLocaleString('en-CA')}
                  </p>
                </div>
                {inq.vehicleTitle && (
                  <p className="text-xs font-semibold text-[#C4161C]">
                    Vehicle: {inq.vehicleTitle}{' '}
                    {inq.stockNumber ? `(Stock #${inq.stockNumber})` : ''}
                  </p>
                )}
                <p className="text-xs text-slate-600">
                  {inq.email} • {inq.phone}
                </p>
                <p className="text-sm text-slate-700">{inq.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Native Modal <dialog> for Destructive Delete Confirmation */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby={deleteDialogTitleId}
        onClose={() => {
          if (deleteDialogRef.current) {
            deleteDialogRef.current.returnValue = '';
          }
        }}
        className="bg-white text-slate-950"
      >
        <div className="p-6 space-y-4">
          <h1
            id={deleteDialogTitleId}
            className="font-display text-xl font-bold text-slate-950"
          >
            Delete vehicle listing?
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            {deleteTarget ? (
              <>
                This will permanently remove{' '}
                <strong className="text-slate-950">
                  {getVehicleDisplayTitle(deleteTarget)}
                </strong>{' '}
                (Stock #{deleteTarget.stockNumber}) from Firestore, the public
                VDP, sitemap, and AI feeds. If the vehicle was sold, consider
                marking it <strong>Sold Out</strong> instead to keep its SEO
                page live.
              </>
            ) : (
              'Are you sure you want to delete this vehicle?'
            )}
          </p>

          <form
            method="dialog"
            className="flex flex-wrap justify-end gap-3 pt-2"
          >
            <button
              type="submit"
              value="cancel"
              autoFocus
              className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="inline-flex min-h-10 items-center rounded-md bg-[#C4161C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#9E1116]"
            >
              Delete Listing
            </button>
          </form>
        </div>
      </dialog>
    </div>
  );
}
