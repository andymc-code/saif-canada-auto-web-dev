'use client';

import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUp,
  ImagePlus,
  Link2,
  RefreshCw,
  Save,
  Star,
  Trash2,
} from 'lucide-react';
import {
  buildVehicleSlug,
  generateVehicleImageAlt,
} from '@/lib/vehicles/slug';
import {
  BODY_STYLE_OPTIONS,
  DRIVETRAIN_OPTIONS,
  FUEL_TYPE_OPTIONS,
  TRANSMISSION_OPTIONS,
  VEHICLE_CONDITIONS,
  VEHICLE_STATUSES,
  type BodyStyle,
  type Drivetrain,
  type FuelType,
  type Transmission,
  type Vehicle,
  type VehicleCondition,
  type VehicleImage,
  type VehicleStatus,
} from '@/types/vehicle';

interface VehicleFormProps {
  mode: 'create' | 'edit';
  initialVehicle?: Vehicle;
}

export function VehicleForm({ mode, initialVehicle }: VehicleFormProps) {
  const router = useRouter();

  const [year, setYear] = useState<string>(
    String(initialVehicle?.year ?? new Date().getFullYear())
  );
  const [make, setMake] = useState(initialVehicle?.make ?? '');
  const [model, setModel] = useState(initialVehicle?.model ?? '');
  const [trim, setTrim] = useState(initialVehicle?.trim ?? '');
  const [stockNumber, setStockNumber] = useState(
    initialVehicle?.stockNumber ?? ''
  );
  const [vin, setVin] = useState(initialVehicle?.vin ?? '');
  const [price, setPrice] = useState<string>(
    initialVehicle ? String(initialVehicle.price) : ''
  );
  const [mileage, setMileage] = useState<string>(
    initialVehicle ? String(initialVehicle.mileage) : ''
  );
  const [exteriorColor, setExteriorColor] = useState(
    initialVehicle?.exteriorColor ?? ''
  );
  const [interiorColor, setInteriorColor] = useState(
    initialVehicle?.interiorColor ?? ''
  );
  const [drivetrain, setDrivetrain] = useState<Drivetrain>(
    initialVehicle?.drivetrain ?? 'AWD'
  );
  const [transmission, setTransmission] = useState<Transmission>(
    initialVehicle?.transmission ?? 'Automatic'
  );
  const [fuelType, setFuelType] = useState<FuelType>(
    initialVehicle?.fuelType ?? 'Gasoline'
  );
  const [engine, setEngine] = useState(initialVehicle?.engine ?? '');
  const [bodyStyle, setBodyStyle] = useState<BodyStyle>(
    initialVehicle?.bodyStyle ?? 'SUV'
  );
  const [condition, setCondition] = useState<VehicleCondition>(
    initialVehicle?.condition ?? 'Used'
  );
  const [status, setStatus] = useState<VehicleStatus>(
    initialVehicle?.status ?? 'InStock'
  );
  const [carfaxUrl, setCarfaxUrl] = useState(initialVehicle?.carfaxUrl ?? '');
  const [description, setDescription] = useState(
    initialVehicle?.description ?? ''
  );
  const [featuresText, setFeaturesText] = useState(
    initialVehicle?.features?.join('\n') ?? ''
  );
  const [images, setImages] = useState<VehicleImage[]>(
    initialVehicle?.images ?? []
  );
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [regenerateSlug, setRegenerateSlug] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [uploadNotice, setUploadNotice] = useState<string>('');

  const previewSlug = useMemo(() => {
    if (mode === 'edit' && !regenerateSlug && initialVehicle?.slug) {
      return initialVehicle.slug;
    }
    return (
      buildVehicleSlug({
        year: Number(year) || new Date().getFullYear(),
        make: make || 'make',
        model: model || 'model',
        trim: trim || 'trim',
        stockNumber: stockNumber || 'stock',
      }) || 'year-make-model-trim-stock'
    );
  }, [mode, regenerateSlug, initialVehicle?.slug, year, make, model, trim, stockNumber]);

  function regenerateAllAltTags() {
    const vehicleParts = {
      year: Number(year) || new Date().getFullYear(),
      make: make || 'Vehicle',
      model: model || '',
      trim: trim || '',
    };
    setImages((prev) =>
      prev.map((img, idx) => ({
        ...img,
        alt: generateVehicleImageAlt(vehicleParts, idx),
        isPrimary: idx === 0,
      }))
    );
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);
    setUploadNotice('');

    try {
      const uploaded: VehicleImage[] = [];
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('year', year);
        formData.append('make', make || 'Vehicle');
        formData.append('model', model);
        formData.append('trim', trim);
        formData.append('stockNumber', stockNumber || 'draft');
        formData.append('index', String(images.length + i));

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || `Failed uploading ${file.name}`);
        }
        uploaded.push({
          url: data.url,
          storagePath: data.storagePath,
          alt: data.alt,
          width: data.width,
          height: data.height,
          isPrimary: images.length === 0 && i === 0,
        });
      }

      setImages((prev) => [...prev, ...uploaded]);
      setUploadNotice(
        `Uploaded ${uploaded.length} photo${uploaded.length === 1 ? '' : 's'} to Firebase Storage with auto-generated SEO alt tags.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  function handleAddImageUrl() {
    const url = imageUrlInput.trim();
    if (!url) return;
    const nextIndex = images.length;
    const alt = generateVehicleImageAlt(
      {
        year: Number(year) || new Date().getFullYear(),
        make: make || 'Vehicle',
        model,
        trim,
      },
      nextIndex
    );
    setImages((prev) => [
      ...prev,
      { url, alt, width: 1200, height: 800, isPrimary: prev.length === 0 },
    ]);
    setImageUrlInput('');
  }

  function setPrimaryImage(index: number) {
    setImages((prev) => {
      const next = [...prev];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return next.map((img, idx) => ({ ...img, isPrimary: idx === 0 }));
    });
  }

  function moveImageUp(index: number) {
    if (index <= 0) return;
    setImages((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next.map((img, idx) => ({ ...img, isPrimary: idx === 0 }));
    });
  }

  function removeImage(index: number) {
    setImages((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((img, idx) => ({ ...img, isPrimary: idx === 0 }))
    );
  }

  function updateImageAlt(index: number, nextAlt: string) {
    setImages((prev) =>
      prev.map((img, idx) => (idx === index ? { ...img, alt: nextAlt } : img))
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const form = event.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      form.reportValidity();
      return;
    }

    setSaving(true);
    try {
      const features = featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        year: Number(year),
        make: make.trim(),
        model: model.trim(),
        trim: trim.trim(),
        stockNumber: stockNumber.trim().toUpperCase(),
        vin: vin.trim().toUpperCase(),
        price: Number(price),
        mileage: Number(mileage),
        exteriorColor: exteriorColor.trim(),
        interiorColor: interiorColor.trim(),
        drivetrain,
        transmission,
        fuelType,
        engine: engine.trim(),
        bodyStyle,
        condition,
        status,
        carfaxUrl: carfaxUrl.trim(),
        images,
        description: description.trim(),
        features,
        ...(mode === 'edit' ? { regenerateSlug } : {}),
      };

      const endpoint =
        mode === 'create'
          ? '/api/admin/vehicles'
          : `/api/admin/vehicles/${initialVehicle?.id}`;
      const method = mode === 'create' ? 'POST' : 'PUT';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not save vehicle listing.');
        if (data?.details) {
          setFieldErrors(data.details);
        }
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error saving vehicle. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#C4161C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Inventory Dashboard</span>
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-950">
            {mode === 'create' ? 'Add New Vehicle' : 'Edit Vehicle Listing'}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Canonical SEO URL:{' '}
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-slate-900">
              /inventory/{previewSlug}
            </code>
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 space-y-1"
        >
          <p className="font-semibold">{error}</p>
          {Object.keys(fieldErrors).length > 0 && (
            <ul className="list-disc pl-5 text-xs">
              {Object.entries(fieldErrors).map(([field, messages]) => (
                <li key={field}>
                  <strong>{field}:</strong> {messages.join(', ')}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        {/* 1. Core Vehicle Identity */}
        <fieldset className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <legend className="px-2 font-display text-lg font-bold text-slate-950">
            1. Vehicle Identity &amp; Status
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label htmlFor="v-year" className="block text-sm font-semibold text-slate-800">
                Year <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <input
                id="v-year"
                name="year"
                type="text"
                inputMode="numeric"
                pattern="(19[8-9][0-9]|20[0-3][0-9])"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 tabular-nums"
              />
              <p className="field-error-msg">Error: Enter a 4-digit year (1980–2030).</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-make" className="block text-sm font-semibold text-slate-800">
                Make <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <input
                id="v-make"
                name="make"
                type="text"
                required
                placeholder="e.g. Toyota"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              />
              <p className="field-error-msg">Error: Enter the vehicle make.</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-model" className="block text-sm font-semibold text-slate-800">
                Model <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <input
                id="v-model"
                name="model"
                type="text"
                required
                placeholder="e.g. RAV4"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              />
              <p className="field-error-msg">Error: Enter the vehicle model.</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-trim" className="block text-sm font-semibold text-slate-800">
                Trim <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <input
                id="v-trim"
                name="trim"
                type="text"
                required
                placeholder="e.g. XLE AWD"
                value={trim}
                onChange={(e) => setTrim(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              />
              <p className="field-error-msg">Error: Enter the trim level.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label htmlFor="v-stock" className="block text-sm font-semibold text-slate-800">
                Stock # <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <p id="v-stock-hint" className="text-xs text-slate-500">
                Unique dealer stock ID
              </p>
              <input
                id="v-stock"
                name="stockNumber"
                type="text"
                required
                minLength={2}
                spellCheck={false}
                aria-describedby="v-stock-hint"
                placeholder="SCA-2401"
                value={stockNumber}
                onChange={(e) => setStockNumber(e.target.value.toUpperCase())}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm uppercase text-slate-950"
              />
              <p className="field-error-msg">Error: Stock # is required.</p>
            </div>

            <div className="space-y-1 lg:col-span-2">
              <label htmlFor="v-vin" className="block text-sm font-semibold text-slate-800">
                VIN (17 Characters) <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <p id="v-vin-hint" className="text-xs text-slate-500">
                17 uppercase alphanumeric characters (excludes I, O, Q)
              </p>
              <input
                id="v-vin"
                name="vin"
                type="text"
                required
                minLength={17}
                maxLength={17}
                pattern="[A-HJ-NPR-Za-hj-npr-z0-9]{17}"
                spellCheck={false}
                aria-describedby="v-vin-hint"
                placeholder="2T3R1RFV5RC123456"
                value={vin}
                onChange={(e) => setVin(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm uppercase text-slate-950"
              />
              <p className="field-error-msg">
                Error: VIN must be exactly 17 valid characters (no I, O, or Q).
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-status" className="block text-sm font-semibold text-slate-800">
                Listing Status <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <p id="v-status-hint" className="text-xs text-slate-500">
                Maps directly to Schema.org availability
              </p>
              <select
                id="v-status"
                name="status"
                aria-describedby="v-status-hint"
                value={status}
                onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              >
                {VEHICLE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {mode === 'edit' && (
            <div className="flex items-center gap-2.5 pt-1">
              <input
                id="v-regenerate-slug"
                type="checkbox"
                checked={regenerateSlug}
                onChange={(e) => setRegenerateSlug(e.target.checked)}
                className="h-4 w-4 accent-[#C4161C]"
              />
              <label htmlFor="v-regenerate-slug" className="text-xs text-slate-700">
                Regenerate URL slug from updated Year/Make/Model/Trim/Stock (keeps
                old slug as automatic 301 permanent redirect)
              </label>
            </div>
          )}
        </fieldset>

        {/* 2. Pricing, Odometer & Mechanical Specifications */}
        <fieldset className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <legend className="px-2 font-display text-lg font-bold text-slate-950">
            2. Pricing, Mileage &amp; Mechanical Specs
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="v-price" className="block text-sm font-semibold text-slate-800">
                Price (CAD) <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <p id="v-price-hint" className="text-xs text-slate-500">
                Whole dollar amount before BC taxes &amp; fees
              </p>
              <input
                id="v-price"
                name="price"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{3,7}"
                required
                aria-describedby="v-price-hint"
                placeholder="36995"
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ''))}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 tabular-nums"
              />
              <p className="field-error-msg">Error: Enter a valid CAD price.</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-mileage" className="block text-sm font-semibold text-slate-800">
                Mileage (km) <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <p id="v-mileage-hint" className="text-xs text-slate-500">
                Exported in Schema.org KMT unitCode
              </p>
              <input
                id="v-mileage"
                name="mileage"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{1,7}"
                required
                aria-describedby="v-mileage-hint"
                placeholder="28450"
                value={mileage}
                onChange={(e) => setMileage(e.target.value.replace(/[^\d]/g, ''))}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 tabular-nums"
              />
              <p className="field-error-msg">Error: Enter odometer reading in km.</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-condition" className="block text-sm font-semibold text-slate-800">
                Condition
              </label>
              <p id="v-condition-hint" className="text-xs text-slate-500">
                Used or New vehicle
              </p>
              <select
                id="v-condition"
                name="condition"
                aria-describedby="v-condition-hint"
                value={condition}
                onChange={(e) => setCondition(e.target.value as VehicleCondition)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              >
                {VEHICLE_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label htmlFor="v-bodyStyle" className="block text-sm font-semibold text-slate-800">
                Body Style
              </label>
              <select
                id="v-bodyStyle"
                name="bodyStyle"
                value={bodyStyle}
                onChange={(e) => setBodyStyle(e.target.value as BodyStyle)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              >
                {BODY_STYLE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-drivetrain" className="block text-sm font-semibold text-slate-800">
                Drivetrain
              </label>
              <select
                id="v-drivetrain"
                name="drivetrain"
                value={drivetrain}
                onChange={(e) => setDrivetrain(e.target.value as Drivetrain)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              >
                {DRIVETRAIN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-transmission" className="block text-sm font-semibold text-slate-800">
                Transmission
              </label>
              <select
                id="v-transmission"
                name="transmission"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as Transmission)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              >
                {TRANSMISSION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-fuelType" className="block text-sm font-semibold text-slate-800">
                Fuel Type
              </label>
              <select
                id="v-fuelType"
                name="fuelType"
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as FuelType)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              >
                {FUEL_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="v-engine" className="block text-sm font-semibold text-slate-800">
                Engine <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <input
                id="v-engine"
                name="engine"
                type="text"
                required
                placeholder="e.g. 2.5L 4-Cylinder Hybrid"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              />
              <p className="field-error-msg">Error: Enter engine specifications.</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-extColor" className="block text-sm font-semibold text-slate-800">
                Exterior Color <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <input
                id="v-extColor"
                name="exteriorColor"
                type="text"
                required
                placeholder="e.g. Wind Chill Pearl"
                value={exteriorColor}
                onChange={(e) => setExteriorColor(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              />
              <p className="field-error-msg">Error: Enter exterior color.</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="v-intColor" className="block text-sm font-semibold text-slate-800">
                Interior Color <span aria-hidden="true" className="text-red-700">*</span>
              </label>
              <input
                id="v-intColor"
                name="interiorColor"
                type="text"
                required
                placeholder="e.g. Black SofTex"
                value={interiorColor}
                onChange={(e) => setInteriorColor(e.target.value)}
                className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
              />
              <p className="field-error-msg">Error: Enter interior color.</p>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="v-carfax" className="block text-sm font-semibold text-slate-800">
              CarFax Canada Report URL (optional)
            </label>
            <p id="v-carfax-hint" className="text-xs text-slate-500">
              Paste full https://vhr.carfax.ca/... link to activate the CarFax button on the VDP
            </p>
            <input
              id="v-carfax"
              name="carfaxUrl"
              type="url"
              spellCheck={false}
              aria-describedby="v-carfax-hint"
              placeholder="https://vhr.carfax.ca/..."
              value={carfaxUrl}
              onChange={(e) => setCarfaxUrl(e.target.value)}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950"
            />
            <p className="field-error-msg">Error: Enter a valid https:// URL.</p>
          </div>
        </fieldset>

        {/* 3. Image Gallery & Auto-Generated Local SEO Alt Tags */}
        <fieldset className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <legend className="px-2 font-display text-lg font-bold text-slate-950">
            3. Vehicle Photo Gallery (Firebase Storage)
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <label
                htmlFor="v-photo-upload"
                className="flex items-center gap-2 text-sm font-semibold text-slate-900"
              >
                <ImagePlus className="h-4 w-4 text-[#C4161C]" aria-hidden="true" />
                <span>Upload Photos to Firebase Storage</span>
              </label>
              <p className="text-xs text-slate-600">
                JPEG, PNG, WebP, or AVIF (max 10 MB each). Auto-generates alt tags
                like <code>{year || '2026'} {make || '[Make]'} {model || '[Model]'} {trim || '[Trim]'} - Surrey BC</code>.
              </p>
              <input
                id="v-photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                disabled={uploading}
                onChange={handleFileUpload}
                className="block w-full text-xs text-zinc-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#0A0A0A] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#C4161C]"
              />
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label
                htmlFor="v-photo-url"
                className="flex items-center gap-2 text-sm font-semibold text-slate-900"
              >
                <Link2 className="h-4 w-4 text-[#C4161C]" aria-hidden="true" />
                <span>Or Add Image by URL</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="v-photo-url"
                  type="url"
                  spellCheck={false}
                  placeholder="https://..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="form-control flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="inline-flex min-h-11 shrink-0 items-center rounded-md bg-[#0A0A0A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#C4161C]"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {uploadNotice && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
            >
              {uploadNotice}
            </p>
          )}

          {images.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">
                  {images.length} Gallery {images.length === 1 ? 'Photo' : 'Photos'} (First photo is primary hero image)
                </p>
                <button
                  type="button"
                  onClick={regenerateAllAltTags}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Regenerate SEO Alt Tags</span>
                </button>
              </div>

              <ul className="space-y-3">
                {images.map((img, idx) => (
                  <li
                    key={`${img.url}-${idx}`}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center"
                  >
                    <img
                      src={img.url}
                      alt={img.alt}
                      width={120}
                      height={80}
                      className="h-20 w-28 shrink-0 rounded-lg object-cover bg-slate-900"
                    />
                    <div className="flex-1 space-y-1">
                      <label
                        htmlFor={`img-alt-${idx}`}
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Photo #{idx + 1} SEO Alt Text {idx === 0 && '(Primary)'}
                      </label>
                      <input
                        id={`img-alt-${idx}`}
                        type="text"
                        value={img.alt}
                        onChange={(e) => updateImageAlt(idx, e.target.value)}
                        className="form-control w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {idx > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPrimaryImage(idx)}
                            aria-label={`Set photo ${idx + 1} as primary`}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Star className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Primary</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImageUp(idx)}
                            aria-label={`Move photo ${idx + 1} earlier`}
                            className="inline-flex min-h-9 items-center rounded-lg border border-slate-300 p-2 text-slate-700 hover:bg-slate-100"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        aria-label={`Remove photo ${idx + 1}`}
                        className="inline-flex min-h-9 items-center rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </fieldset>

        {/* 4. Description & Key Features */}
        <fieldset className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <legend className="px-2 font-display text-lg font-bold text-slate-950">
            4. SEO Description &amp; Equipment Highlights
          </legend>

          <div className="space-y-1">
            <label
              htmlFor="v-description"
              className="block text-sm font-semibold text-slate-800"
            >
              Vehicle Description <span aria-hidden="true" className="text-red-700">*</span>
            </label>
            <p id="v-desc-hint" className="text-xs text-slate-500">
              Minimum 20 characters. Rendered directly in server HTML, JSON-LD, and /llms.txt.
            </p>
            <textarea
              id="v-description"
              name="description"
              rows={5}
              required
              minLength={20}
              aria-describedby="v-desc-hint"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-950"
            />
            <p className="field-error-msg">
              Error: Provide at least 20 characters describing the vehicle.
            </p>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="v-features"
              className="block text-sm font-semibold text-slate-800"
            >
              Key Features (one per line, optional)
            </label>
            <textarea
              id="v-features"
              name="features"
              rows={4}
              placeholder={'Heated Front Seats\nApple CarPlay & Android Auto\nBackup Camera\nBlind Spot Monitoring'}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="form-control w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-950"
            />
          </div>
        </fieldset>

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link
            href="/admin"
            className="inline-flex min-h-12 items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#C4161C] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-xs hover:bg-[#9E1116] disabled:opacity-60 transition-colors"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>
              {saving
                ? 'Saving Listing…'
                : mode === 'create'
                  ? 'Publish Vehicle Listing'
                  : 'Save Changes'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
