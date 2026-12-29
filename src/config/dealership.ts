/**
 * Canonical dealership entity, NAP, hours, service areas, and BC VSA compliance profile
 * for Saif Canada Auto (Surrey, British Columbia).
 *
 * Single source of truth consumed by the UI, Metadata API, JSON-LD schema builders,
 * /llms.txt, /sitemap.xml, and /api/inventory.json.
 */

export const DEALER_LICENSE_NUMBER =
  process.env.NEXT_PUBLIC_DEALER_LICENSE_NUMBER?.trim() || 'DL# PENDING';

function normalizeSiteUrl(raw: string | undefined): string {
  const trimmed = raw?.trim();
  if (!trimmed) return 'https://saifcanadaauto.com';
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  return withProtocol.replace(/\/+$/, '');
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export interface OperatingHourEntry {
  readonly label: string;
  readonly days: readonly string[];
  readonly hoursDisplay: string;
  readonly opens?: string;
  readonly closes?: string;
  readonly status: 'open' | 'closed' | 'appointment';
}

export const DEALERSHIP_CONFIG = {
  brandName: 'Saif Canada Auto',
  legalName: 'Saif Canada Auto Sales Ltd.',
  domain: SITE_URL,
  tagline: 'Quality Pre-Owned Vehicles in Surrey & the Lower Mainland, BC',
  description:
    'Saif Canada Auto (Saif Canada Auto Sales Ltd.) is a licensed BC used car dealership in Surrey serving Surrey, Delta, Langley, Richmond, Burnaby, Vancouver, and the Lower Mainland. Open Monday to Friday 9:00 AM – 6:00 PM, Saturday closed, and Sunday by appointment.',
  dealerLicenseNumber: DEALER_LICENSE_NUMBER,
  bcCompliance: {
    regulator: 'Vehicle Sales Authority of British Columbia (VSA)',
    dealerLicenseLabel: 'BC VSA Dealer Licence',
    dealerLicenseNumber: DEALER_LICENSE_NUMBER,
    pricingDisclosure:
      'Price does not include taxes, licensing, documentation, or preparation fees.',
    carfaxNote:
      'Vehicle history (CarFax Canada) reports are available for review prior to purchase.',
  },
  address: {
    streetAddress: '12361 Industrial Rd',
    addressLocality: 'Surrey',
    addressRegion: 'BC',
    postalCode: 'V3V 3S4',
    addressCountry: 'CA',
    countryName: 'Canada',
    fullAddress: '12361 Industrial Rd, Surrey, BC V3V 3S4, Canada',
    googleMapsQueryUrl:
      'https://www.google.com/maps/search/?api=1&query=12361+Industrial+Rd+Surrey+BC+V3V+3S4+Canada',
  },
  phone: {
    display: '+1 (778) 892-2660',
    schemaFormat: '+1-778-892-2660',
    e164: '+17788922660',
    href: 'tel:+17788922660',
  },
  email: process.env.NEXT_PUBLIC_DEALER_EMAIL?.trim() || 'sales@saifcanadaauto.com',
  hours: [
    {
      label: 'Monday – Friday',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      hoursDisplay: '9:00 AM – 6:00 PM',
      opens: '09:00',
      closes: '18:00',
      status: 'open',
    },
    {
      label: 'Saturday',
      days: ['Saturday'],
      hoursDisplay: 'Closed',
      status: 'closed',
    },
    {
      label: 'Sunday',
      days: ['Sunday'],
      hoursDisplay: 'By Appointment',
      status: 'appointment',
    },
  ] as readonly OperatingHourEntry[],
  hoursSummary:
    'Monday–Friday: 9:00 AM – 6:00 PM | Saturday: Closed | Sunday: By Appointment',
  serviceAreas: [
    'Surrey',
    'Delta',
    'Langley',
    'Richmond',
    'Burnaby',
    'Vancouver',
    'Lower Mainland, BC',
  ] as const,
  currency: 'CAD' as const,
  locale: 'en-CA' as const,
  priceRange: '$$-$$$',
  logoPath: '/images/logo.png',
  logoDarkPath: '/images/logo-dark.png',
  logoHorizontalPath: '/images/logo-horizontal.png',
  logoHorizontalDarkPath: '/images/logo-horizontal-dark.png',
  logoMarkPath: '/images/logo-mark.png',
  heroImagePath: '/images/hero-corvette.jpg',
} as const;

export function getAbsoluteUrl(path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${DEALERSHIP_CONFIG.domain}${normalized}`;
}

export function formatCAD(amount: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatKm(kilometers: number): string {
  return `${new Intl.NumberFormat('en-CA', {
    maximumFractionDigits: 0,
  }).format(kilometers)} km`;
}
