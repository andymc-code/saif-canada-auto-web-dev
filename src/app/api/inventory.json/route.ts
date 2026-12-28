import { NextRequest, NextResponse } from 'next/server';
import {
  DEALERSHIP_CONFIG,
  DEALER_LICENSE_NUMBER,
  getAbsoluteUrl,
} from '@/config/dealership';
import { mapStatusToSchemaAvailability } from '@/lib/seo/schema';
import { listVehicles } from '@/lib/vehicles/repository';
import { getVehicleDisplayTitle } from '@/lib/vehicles/slug';
import type { VehicleStatus } from '@/types/vehicle';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const statusParam = request.nextUrl.searchParams.get('status');
  const includeAll = request.nextUrl.searchParams.get('includeAll') === 'true';

  let statusFilter: VehicleStatus | 'ALL' | 'ACTIVE' = 'InStock';
  if (includeAll || statusParam === 'ALL') {
    statusFilter = 'ALL';
  } else if (statusParam === 'ACTIVE') {
    statusFilter = 'ACTIVE';
  } else if (
    statusParam === 'InStock' ||
    statusParam === 'Pending' ||
    statusParam === 'SoldOut'
  ) {
    statusFilter = statusParam;
  }

  const vehicles = await listVehicles({ status: statusFilter, sort: 'newest' });

  const payload = {
    schemaVersion: '1.0',
    generatedAt: new Date().toISOString(),
    dealership: {
      name: DEALERSHIP_CONFIG.brandName,
      legalName: DEALERSHIP_CONFIG.legalName,
      url: DEALERSHIP_CONFIG.domain,
      phone: DEALERSHIP_CONFIG.phone.display,
      email: DEALERSHIP_CONFIG.email,
      address: DEALERSHIP_CONFIG.address,
      hours: DEALERSHIP_CONFIG.hoursSummary,
      serviceAreas: DEALERSHIP_CONFIG.serviceAreas,
      bcCompliance: {
        dealerLicenseNumber: DEALER_LICENSE_NUMBER,
        regulator: DEALERSHIP_CONFIG.bcCompliance.regulator,
        pricingDisclosure: DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure,
      },
    },
    filter: statusFilter,
    count: vehicles.length,
    vehicles: vehicles.map((vehicle) => ({
      id: vehicle.id,
      slug: vehicle.slug,
      url: getAbsoluteUrl(`/inventory/${vehicle.slug}`),
      title: getVehicleDisplayTitle(vehicle),
      year: vehicle.year,
      make: vehicle.make,
      model: vehicle.model,
      trim: vehicle.trim,
      stockNumber: vehicle.stockNumber,
      vin: vehicle.vin,
      priceCad: vehicle.price,
      currency: DEALERSHIP_CONFIG.currency,
      pricingDisclosure: DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure,
      mileageKm: vehicle.mileage,
      exteriorColor: vehicle.exteriorColor,
      interiorColor: vehicle.interiorColor,
      drivetrain: vehicle.drivetrain,
      transmission: vehicle.transmission,
      fuelType: vehicle.fuelType,
      engine: vehicle.engine,
      bodyStyle: vehicle.bodyStyle,
      condition: vehicle.condition,
      status: vehicle.status,
      schemaAvailability: mapStatusToSchemaAvailability(vehicle.status),
      carfaxUrl: vehicle.carfaxUrl || null,
      images: vehicle.images.map((img) => ({
        url:
          img.url.startsWith('http://') || img.url.startsWith('https://')
            ? img.url
            : getAbsoluteUrl(img.url),
        alt: img.alt,
        isPrimary: Boolean(img.isPrimary),
      })),
      description: vehicle.description,
      features: vehicle.features,
      updatedAt: vehicle.updatedAt,
    })),
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
