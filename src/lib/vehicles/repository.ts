import type { DocumentSnapshot, QueryDocumentSnapshot } from 'firebase-admin/firestore';
import {
  getAdminFirestore,
  isFirebaseAdminConfigured,
} from '@/lib/firebase/admin';
import {
  buildVehicleSlug,
  normalizeVehicleImages,
} from '@/lib/vehicles/slug';
import type {
  InventoryQueryFilters,
  Vehicle,
  VehicleCreateInput,
  VehicleInquiry,
  VehicleStatus,
  VehicleUpdateInput,
} from '@/types/vehicle';

const VEHICLES_COLLECTION = 'vehicles';
const INQUIRIES_COLLECTION = 'inquiries';

function normalizeTimestamp(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function docToVehicle(
  snap: DocumentSnapshot | QueryDocumentSnapshot
): Vehicle | null {
  if (!snap.exists) return null;
  const data = snap.data();
  if (!data) return null;

  const year = Number(data.year);
  const make = String(data.make || '');
  const model = String(data.model || '');
  const trim = String(data.trim || '');
  const stockNumber = String(data.stockNumber || '');
  const slug =
    typeof data.slug === 'string' && data.slug.trim()
      ? data.slug.trim()
      : buildVehicleSlug({ year, make, model, trim, stockNumber });

  const rawImages = Array.isArray(data.images) ? data.images : [];

  return {
    id: snap.id,
    slug,
    previousSlugs: Array.isArray(data.previousSlugs)
      ? data.previousSlugs.filter((s): s is string => typeof s === 'string')
      : [],
    year,
    make,
    model,
    trim,
    stockNumber,
    vin: String(data.vin || ''),
    price: Number(data.price || 0),
    mileage: Number(data.mileage || 0),
    exteriorColor: String(data.exteriorColor || ''),
    interiorColor: String(data.interiorColor || ''),
    drivetrain: data.drivetrain || 'FWD',
    transmission: data.transmission || 'Automatic',
    fuelType: data.fuelType || 'Gasoline',
    engine: String(data.engine || ''),
    bodyStyle: data.bodyStyle || 'SUV',
    condition: data.condition === 'New' ? 'New' : 'Used',
    status:
      data.status === 'Pending' || data.status === 'SoldOut'
        ? data.status
        : 'InStock',
    carfaxUrl: typeof data.carfaxUrl === 'string' ? data.carfaxUrl : '',
    images: normalizeVehicleImages(rawImages, { year, make, model, trim }),
    description: String(data.description || ''),
    features: Array.isArray(data.features)
      ? data.features.filter((f): f is string => typeof f === 'string')
      : [],
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
  };
}

/**
 * Lists live vehicles directly from Firestore with deterministic sorting & filtering.
 */
export async function listVehicles(
  filters: InventoryQueryFilters = {}
): Promise<Vehicle[]> {
  if (!isFirebaseAdminConfigured()) {
    console.warn(
      '[Saif Canada Auto] Firebase Admin credentials are not configured yet. Add production Firebase env vars in Vercel to load live Firestore inventory.'
    );
    return [];
  }

  const db = getAdminFirestore();
  const snapshot = await db
    .collection(VEHICLES_COLLECTION)
    .orderBy('createdAt', 'desc')
    .get();

  let vehicles = snapshot.docs
    .map((doc) => docToVehicle(doc))
    .filter((v): v is Vehicle => v !== null);

  // Status filter
  if (filters.status && filters.status !== 'ALL') {
    if (filters.status === 'ACTIVE') {
      vehicles = vehicles.filter(
        (v) => v.status === 'InStock' || v.status === 'Pending'
      );
    } else {
      vehicles = vehicles.filter((v) => v.status === filters.status);
    }
  }

  // Facet filters
  if (filters.make) {
    const targetMake = filters.make.trim().toLowerCase();
    vehicles = vehicles.filter((v) => v.make.toLowerCase() === targetMake);
  }
  if (filters.bodyStyle) {
    const targetBody = filters.bodyStyle.trim().toLowerCase();
    vehicles = vehicles.filter((v) => v.bodyStyle.toLowerCase() === targetBody);
  }
  if (filters.drivetrain) {
    const targetDrive = filters.drivetrain.trim().toLowerCase();
    vehicles = vehicles.filter(
      (v) => v.drivetrain.toLowerCase() === targetDrive
    );
  }
  if (filters.fuelType) {
    const targetFuel = filters.fuelType.trim().toLowerCase();
    vehicles = vehicles.filter((v) => v.fuelType.toLowerCase() === targetFuel);
  }
  if (
    typeof filters.maxPrice === 'number' &&
    Number.isFinite(filters.maxPrice) &&
    filters.maxPrice > 0
  ) {
    vehicles = vehicles.filter((v) => v.price <= filters.maxPrice!);
  }

  // Full-text keyword filter across structured fields
  if (filters.q?.trim()) {
    const terms = filters.q.trim().toLowerCase().split(/\s+/);
    vehicles = vehicles.filter((v) => {
      const haystack = [
        v.year,
        v.make,
        v.model,
        v.trim,
        v.stockNumber,
        v.vin,
        v.bodyStyle,
        v.drivetrain,
        v.fuelType,
        v.exteriorColor,
        v.engine,
        v.description,
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }

  // Sort
  switch (filters.sort) {
    case 'price-asc':
      vehicles.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      vehicles.sort((a, b) => b.price - a.price);
      break;
    case 'mileage-asc':
      vehicles.sort((a, b) => a.mileage - b.mileage);
      break;
    case 'year-desc':
      vehicles.sort((a, b) => b.year - a.year || b.price - a.price);
      break;
    case 'newest':
    default:
      vehicles.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
  }

  return vehicles;
}

export async function getVehicleById(id: string): Promise<Vehicle | null> {
  if (!isFirebaseAdminConfigured()) return null;
  const db = getAdminFirestore();
  const snap = await db.collection(VEHICLES_COLLECTION).doc(id).get();
  return docToVehicle(snap);
}

/**
 * Resolves a vehicle by its canonical slug or any historical slug (for 301 SEO redirects).
 */
export async function getVehicleBySlug(slug: string): Promise<{
  vehicle: Vehicle;
  isRedirect: boolean;
} | null> {
  if (!isFirebaseAdminConfigured()) return null;
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) return null;

  const db = getAdminFirestore();

  // Direct canonical slug lookup
  const exactSnap = await db
    .collection(VEHICLES_COLLECTION)
    .where('slug', '==', normalizedSlug)
    .limit(1)
    .get();

  if (!exactSnap.empty) {
    const vehicle = docToVehicle(exactSnap.docs[0]);
    if (vehicle) {
      return { vehicle, isRedirect: false };
    }
  }

  // Fallback lookup on historical slugs to preserve SEO equity
  const redirectSnap = await db
    .collection(VEHICLES_COLLECTION)
    .where('previousSlugs', 'array-contains', normalizedSlug)
    .limit(1)
    .get();

  if (!redirectSnap.empty) {
    const vehicle = docToVehicle(redirectSnap.docs[0]);
    if (vehicle) {
      return { vehicle, isRedirect: true };
    }
  }

  return null;
}

export async function createVehicle(
  input: VehicleCreateInput
): Promise<Vehicle> {
  if (!isFirebaseAdminConfigured()) {
    throw new Error('FIREBASE_NOT_CONFIGURED: Production Firebase Admin credentials are not set.');
  }
  const db = getAdminFirestore();
  const col = db.collection(VEHICLES_COLLECTION);

  const normalizedStock = input.stockNumber.trim().toUpperCase();
  const normalizedVin = input.vin.trim().toUpperCase();

  // Enforce unique Stock # and VIN
  const [stockDup, vinDup] = await Promise.all([
    col.where('stockNumber', '==', normalizedStock).limit(1).get(),
    col.where('vin', '==', normalizedVin).limit(1).get(),
  ]);

  if (!stockDup.empty) {
    throw new Error(`DUPLICATE_STOCK: Stock # ${normalizedStock} already exists.`);
  }
  if (!vinDup.empty) {
    throw new Error(`DUPLICATE_VIN: VIN ${normalizedVin} already exists.`);
  }

  const baseSlug = buildVehicleSlug({
    year: input.year,
    make: input.make,
    model: input.model,
    trim: input.trim,
    stockNumber: normalizedStock,
  });

  // Verify slug uniqueness
  const slugDup = await col.where('slug', '==', baseSlug).limit(1).get();
  const slug = slugDup.empty
    ? baseSlug
    : `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

  const now = new Date().toISOString();
  const normalizedImages = normalizeVehicleImages(input.images || [], {
    year: input.year,
    make: input.make,
    model: input.model,
    trim: input.trim,
  });

  const record: Omit<Vehicle, 'id'> = {
    slug,
    previousSlugs: [],
    year: input.year,
    make: input.make.trim(),
    model: input.model.trim(),
    trim: input.trim.trim(),
    stockNumber: normalizedStock,
    vin: normalizedVin,
    price: Math.round(input.price),
    mileage: Math.round(input.mileage),
    exteriorColor: input.exteriorColor.trim(),
    interiorColor: input.interiorColor.trim(),
    drivetrain: input.drivetrain,
    transmission: input.transmission,
    fuelType: input.fuelType,
    engine: input.engine.trim(),
    bodyStyle: input.bodyStyle,
    condition: input.condition || 'Used',
    status: input.status || 'InStock',
    carfaxUrl: (input.carfaxUrl || '').trim(),
    images: normalizedImages,
    description: input.description.trim(),
    features: (input.features || []).map((f) => f.trim()).filter(Boolean),
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await col.add(record);
  return { id: docRef.id, ...record };
}

export async function updateVehicle(
  id: string,
  input: VehicleUpdateInput
): Promise<Vehicle> {
  if (!isFirebaseAdminConfigured()) {
    throw new Error('FIREBASE_NOT_CONFIGURED: Production Firebase Admin credentials are not set.');
  }
  const db = getAdminFirestore();
  const col = db.collection(VEHICLES_COLLECTION);
  const docRef = col.doc(id);
  const existingSnap = await docRef.get();
  const existing = docToVehicle(existingSnap);

  if (!existing) {
    throw new Error('NOT_FOUND: Vehicle does not exist.');
  }

  const nextStock =
    input.stockNumber !== undefined
      ? input.stockNumber.trim().toUpperCase()
      : existing.stockNumber;
  const nextVin =
    input.vin !== undefined ? input.vin.trim().toUpperCase() : existing.vin;

  if (nextStock !== existing.stockNumber) {
    const dup = await col.where('stockNumber', '==', nextStock).limit(1).get();
    if (!dup.empty && dup.docs[0].id !== id) {
      throw new Error(`DUPLICATE_STOCK: Stock # ${nextStock} already exists.`);
    }
  }
  if (nextVin !== existing.vin) {
    const dup = await col.where('vin', '==', nextVin).limit(1).get();
    if (!dup.empty && dup.docs[0].id !== id) {
      throw new Error(`DUPLICATE_VIN: VIN ${nextVin} already exists.`);
    }
  }

  const nextYear = input.year ?? existing.year;
  const nextMake = input.make?.trim() ?? existing.make;
  const nextModel = input.model?.trim() ?? existing.model;
  const nextTrim = input.trim?.trim() ?? existing.trim;

  // Preserve permanent SEO slug unless explicitly regenerated (saving old slug for 301 redirect)
  let nextSlug = existing.slug;
  const nextPreviousSlugs = [...existing.previousSlugs];

  if (input.regenerateSlug) {
    const candidate = buildVehicleSlug({
      year: nextYear,
      make: nextMake,
      model: nextModel,
      trim: nextTrim,
      stockNumber: nextStock,
    });
    if (candidate && candidate !== existing.slug) {
      if (!nextPreviousSlugs.includes(existing.slug)) {
        nextPreviousSlugs.push(existing.slug);
      }
      nextSlug = candidate;
    }
  }

  const nextImages = normalizeVehicleImages(input.images ?? existing.images, {
    year: nextYear,
    make: nextMake,
    model: nextModel,
    trim: nextTrim,
  });

  const now = new Date().toISOString();
  const updated: Omit<Vehicle, 'id'> = {
    slug: nextSlug,
    previousSlugs: nextPreviousSlugs,
    year: nextYear,
    make: nextMake,
    model: nextModel,
    trim: nextTrim,
    stockNumber: nextStock,
    vin: nextVin,
    price: input.price !== undefined ? Math.round(input.price) : existing.price,
    mileage:
      input.mileage !== undefined ? Math.round(input.mileage) : existing.mileage,
    exteriorColor: input.exteriorColor?.trim() ?? existing.exteriorColor,
    interiorColor: input.interiorColor?.trim() ?? existing.interiorColor,
    drivetrain: input.drivetrain ?? existing.drivetrain,
    transmission: input.transmission ?? existing.transmission,
    fuelType: input.fuelType ?? existing.fuelType,
    engine: input.engine?.trim() ?? existing.engine,
    bodyStyle: input.bodyStyle ?? existing.bodyStyle,
    condition: input.condition ?? existing.condition,
    status: input.status ?? existing.status,
    carfaxUrl:
      input.carfaxUrl !== undefined ? input.carfaxUrl.trim() : existing.carfaxUrl,
    images: nextImages,
    description: input.description?.trim() ?? existing.description,
    features:
      input.features !== undefined
        ? input.features.map((f) => f.trim()).filter(Boolean)
        : existing.features,
    createdAt: existing.createdAt,
    updatedAt: now,
  };

  await docRef.set(updated);
  return { id, ...updated };
}

export async function updateVehicleStatus(
  id: string,
  status: VehicleStatus
): Promise<Vehicle> {
  return updateVehicle(id, { status });
}

export async function deleteVehicle(id: string): Promise<Vehicle | null> {
  if (!isFirebaseAdminConfigured()) {
    throw new Error('FIREBASE_NOT_CONFIGURED: Production Firebase Admin credentials are not set.');
  }
  const db = getAdminFirestore();
  const docRef = db.collection(VEHICLES_COLLECTION).doc(id);
  const existingSnap = await docRef.get();
  const existing = docToVehicle(existingSnap);
  if (!existing) return null;

  await docRef.delete();
  return existing;
}

export async function createInquiry(
  input: Omit<VehicleInquiry, 'id' | 'status' | 'createdAt'>
): Promise<VehicleInquiry> {
  if (!isFirebaseAdminConfigured()) {
    throw new Error('FIREBASE_NOT_CONFIGURED: Production Firebase Admin credentials are not set.');
  }
  const db = getAdminFirestore();
  const now = new Date().toISOString();
  const payload = {
    ...input,
    status: 'new' as const,
    createdAt: now,
  };
  const ref = await db.collection(INQUIRIES_COLLECTION).add(payload);
  return { id: ref.id, ...payload };
}

export async function listInquiries(limitCount = 50): Promise<VehicleInquiry[]> {
  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminFirestore();
  const snap = await db
    .collection(INQUIRIES_COLLECTION)
    .orderBy('createdAt', 'desc')
    .limit(limitCount)
    .get();

  return snap.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      vehicleId: data.vehicleId || undefined,
      vehicleSlug: data.vehicleSlug || undefined,
      vehicleTitle: data.vehicleTitle || undefined,
      stockNumber: data.stockNumber || undefined,
      inquiryType: data.inquiryType || 'general',
      fullName: String(data.fullName || ''),
      email: String(data.email || ''),
      phone: String(data.phone || ''),
      message: String(data.message || ''),
      status: data.status || 'new',
      createdAt: normalizeTimestamp(data.createdAt),
    };
  });
}
