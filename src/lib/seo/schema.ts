import { DEALERSHIP_CONFIG, getAbsoluteUrl } from '@/config/dealership';
import { getVehicleDisplayTitle } from '@/lib/vehicles/slug';
import type { Drivetrain, Vehicle, VehicleStatus } from '@/types/vehicle';

const DRIVE_WHEEL_SCHEMA_MAP: Record<Drivetrain, string> = {
  AWD: 'https://schema.org/AllWheelDriveConfiguration',
  FWD: 'https://schema.org/FrontWheelDriveConfiguration',
  RWD: 'https://schema.org/RearWheelDriveConfiguration',
  '4WD': 'https://schema.org/FourWheelDriveConfiguration',
  '4x4': 'https://schema.org/FourWheelDriveConfiguration',
};

export function mapStatusToSchemaAvailability(status: VehicleStatus): string {
  switch (status) {
    case 'InStock':
      return 'https://schema.org/InStock';
    case 'Pending':
      return 'https://schema.org/LimitedAvailability';
    case 'SoldOut':
      return 'https://schema.org/SoldOut';
  }
}

function buildPostalAddressSchema() {
  return {
    '@type': 'PostalAddress',
    streetAddress: DEALERSHIP_CONFIG.address.streetAddress,
    addressLocality: DEALERSHIP_CONFIG.address.addressLocality,
    addressRegion: DEALERSHIP_CONFIG.address.addressRegion,
    postalCode: DEALERSHIP_CONFIG.address.postalCode,
    addressCountry: DEALERSHIP_CONFIG.address.addressCountry,
  };
}

function buildOpeningHoursSpecification() {
  return DEALERSHIP_CONFIG.hours
    .filter((entry) => entry.status === 'open' && entry.opens && entry.closes)
    .map((entry) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [...entry.days],
      opens: entry.opens,
      closes: entry.closes,
    }));
}

/**
 * Global AutoDealer JSON-LD entity for Saif Canada Auto.
 * Rendered in root layout and referenced as `seller` on every Vehicle Detail Page.
 */
export function buildAutoDealerJsonLd() {
  const areaServed = DEALERSHIP_CONFIG.serviceAreas.map((area) =>
    area.includes('Lower Mainland')
      ? { '@type': 'AdministrativeArea', name: area }
      : { '@type': 'City', name: `${area}, BC` }
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'AutoDealer',
    '@id': `${DEALERSHIP_CONFIG.domain}/#autodealer`,
    name: DEALERSHIP_CONFIG.brandName,
    legalName: DEALERSHIP_CONFIG.legalName,
    description: DEALERSHIP_CONFIG.description,
    url: DEALERSHIP_CONFIG.domain,
    telephone: DEALERSHIP_CONFIG.phone.schemaFormat,
    email: DEALERSHIP_CONFIG.email,
    image: getAbsoluteUrl(DEALERSHIP_CONFIG.heroImagePath),
    logo: getAbsoluteUrl(DEALERSHIP_CONFIG.logoPath),
    priceRange: DEALERSHIP_CONFIG.priceRange,
    currenciesAccepted: DEALERSHIP_CONFIG.currency,
    address: buildPostalAddressSchema(),
    openingHoursSpecification: buildOpeningHoursSpecification(),
    areaServed,
    identifier: {
      '@type': 'PropertyValue',
      name: DEALERSHIP_CONFIG.bcCompliance.dealerLicenseLabel,
      value: DEALERSHIP_CONFIG.dealerLicenseNumber,
    },
  };
}

/**
 * Schema.org/Vehicle JSON-LD wired strictly to a live Firestore Vehicle record.
 * Never emits hardcoded mock listings.
 */
export function buildVehicleJsonLd(vehicle: Vehicle) {
  const canonicalUrl = getAbsoluteUrl(`/inventory/${vehicle.slug}`);
  const title = getVehicleDisplayTitle(vehicle);
  const itemCondition =
    vehicle.condition === 'New'
      ? 'https://schema.org/NewCondition'
      : 'https://schema.org/UsedCondition';

  const resolvedImages = vehicle.images
    .map((img) =>
      img.url.startsWith('http://') || img.url.startsWith('https://')
        ? img.url
        : getAbsoluteUrl(img.url)
    )
    .filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'Vehicle',
    '@id': `${canonicalUrl}#vehicle`,
    url: canonicalUrl,
    name: title,
    description: vehicle.description,
    sku: vehicle.stockNumber,
    vehicleIdentificationNumber: vehicle.vin,
    brand: {
      '@type': 'Brand',
      name: vehicle.make,
    },
    manufacturer: {
      '@type': 'Organization',
      name: vehicle.make,
    },
    model: vehicle.model,
    vehicleConfiguration: vehicle.trim,
    vehicleModelDate: String(vehicle.year),
    bodyType: vehicle.bodyStyle,
    color: vehicle.exteriorColor,
    vehicleInteriorColor: vehicle.interiorColor,
    vehicleTransmission: vehicle.transmission,
    driveWheelConfiguration:
      DRIVE_WHEEL_SCHEMA_MAP[vehicle.drivetrain] || vehicle.drivetrain,
    fuelType: vehicle.fuelType,
    vehicleEngine: {
      '@type': 'EngineSpecification',
      name: vehicle.engine,
    },
    mileageFromOdometer: {
      '@type': 'QuantitativeValue',
      value: vehicle.mileage,
      unitCode: 'KMT',
    },
    itemCondition,
    ...(resolvedImages.length > 0 ? { image: resolvedImages } : {}),
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: DEALERSHIP_CONFIG.currency,
      price: vehicle.price,
      itemCondition,
      availability: mapStatusToSchemaAvailability(vehicle.status),
      seller: {
        '@type': 'AutoDealer',
        '@id': `${DEALERSHIP_CONFIG.domain}/#autodealer`,
        name: DEALERSHIP_CONFIG.brandName,
        legalName: DEALERSHIP_CONFIG.legalName,
        url: DEALERSHIP_CONFIG.domain,
        telephone: DEALERSHIP_CONFIG.phone.schemaFormat,
        address: buildPostalAddressSchema(),
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: getAbsoluteUrl(item.path),
    })),
  };
}

export function buildInventoryItemListJsonLd(vehicles: Vehicle[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${DEALERSHIP_CONFIG.brandName} Inventory`,
    numberOfItems: vehicles.length,
    itemListElement: vehicles.map((vehicle, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: getAbsoluteUrl(`/inventory/${vehicle.slug}`),
      name: getVehicleDisplayTitle(vehicle),
    })),
  };
}

/**
 * Safely serializes JSON-LD so script tags cannot be broken out of by user strings.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
