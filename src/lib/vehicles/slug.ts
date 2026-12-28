import type { Vehicle, VehicleImage } from '@/types/vehicle';

export interface SlugParts {
  year: number;
  make: string;
  model: string;
  trim: string;
  stockNumber: string;
}

function slugifySegment(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/**
 * Enforces clean, permanent SEO URL slugs in the exact format:
 * [year]-[make]-[model]-[trim]-[stock]
 *
 * Example: 2024-toyota-rav4-xle-awd-sca2401
 */
export function buildVehicleSlug(parts: SlugParts): string {
  const segments = [
    String(parts.year),
    slugifySegment(parts.make),
    slugifySegment(parts.model),
    slugifySegment(parts.trim),
    slugifySegment(parts.stockNumber),
  ].filter(Boolean);

  return segments.join('-');
}

export function getVehicleDisplayTitle(
  vehicle: Pick<Vehicle, 'year' | 'make' | 'model' | 'trim'>
): string {
  return [vehicle.year, vehicle.make, vehicle.model, vehicle.trim]
    .map((part) => String(part).trim())
    .filter(Boolean)
    .join(' ');
}

/**
 * Generates descriptive local-SEO alt tags for vehicle gallery photos.
 * Primary photo:  "2026 Toyota RAV4 XLE AWD - Surrey BC"
 * Secondary views: "2026 Toyota RAV4 XLE AWD - Photo 2 - Surrey BC"
 */
export function generateVehicleImageAlt(
  vehicle: Pick<Vehicle, 'year' | 'make' | 'model' | 'trim'>,
  index = 0
): string {
  const title = getVehicleDisplayTitle(vehicle);
  if (index === 0) {
    return `${title} - Surrey BC`;
  }
  return `${title} - Photo ${index + 1} - Surrey BC`;
}

export function normalizeVehicleImages(
  images: VehicleImage[],
  vehicle: Pick<Vehicle, 'year' | 'make' | 'model' | 'trim'>
): VehicleImage[] {
  const cleaned = images
    .filter((img) => Boolean(img?.url?.trim()))
    .map((img, index) => ({
      url: img.url.trim(),
      alt: img.alt?.trim() || generateVehicleImageAlt(vehicle, index),
      ...(img.storagePath ? { storagePath: img.storagePath } : {}),
      width: img.width && img.width > 0 ? Math.round(img.width) : 1200,
      height: img.height && img.height > 0 ? Math.round(img.height) : 800,
      isPrimary: index === 0,
    }));

  const primaryIndex = images.findIndex((img) => img.isPrimary);
  if (primaryIndex > 0 && primaryIndex < cleaned.length) {
    const [primary] = cleaned.splice(primaryIndex, 1);
    cleaned.unshift(primary);
  }

  return cleaned.map((img, index) => ({
    ...img,
    alt: img.alt || generateVehicleImageAlt(vehicle, index),
    isPrimary: index === 0,
  }));
}
