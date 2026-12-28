import { NextResponse } from 'next/server';
import {
  DEALERSHIP_CONFIG,
  DEALER_LICENSE_NUMBER,
  formatCAD,
  formatKm,
  getAbsoluteUrl,
} from '@/config/dealership';
import { listVehicles } from '@/lib/vehicles/repository';
import { getVehicleDisplayTitle } from '@/lib/vehicles/slug';

export const dynamic = 'force-dynamic';

export async function GET() {
  const inStockVehicles = await listVehicles({
    status: 'InStock',
    sort: 'newest',
  });

  const generatedAt = new Date().toISOString();

  const lines: string[] = [
    `# ${DEALERSHIP_CONFIG.brandName}`,
    '',
    `> ${DEALERSHIP_CONFIG.legalName} — Licensed British Columbia pre-owned automotive dealership located in Surrey, BC, serving ${DEALERSHIP_CONFIG.serviceAreas.join(', ')}.`,
    '',
    '## Dealership Information',
    `- **Business Name:** ${DEALERSHIP_CONFIG.brandName} (${DEALERSHIP_CONFIG.legalName})`,
    `- **Website:** ${DEALERSHIP_CONFIG.domain}`,
    `- **Address:** ${DEALERSHIP_CONFIG.address.fullAddress}`,
    `- **Phone:** ${DEALERSHIP_CONFIG.phone.display}`,
    `- **Email:** ${DEALERSHIP_CONFIG.email}`,
    `- **Hours:** ${DEALERSHIP_CONFIG.hoursSummary}`,
    `- **Service Areas:** ${DEALERSHIP_CONFIG.serviceAreas.join(', ')}`,
    '',
    '## British Columbia VSA Compliance & Disclosures',
    `- **${DEALERSHIP_CONFIG.bcCompliance.dealerLicenseLabel}:** ${DEALER_LICENSE_NUMBER}`,
    `- **Regulator:** ${DEALERSHIP_CONFIG.bcCompliance.regulator}`,
    `- **Pricing Disclosure:** ${DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure}`,
    `- **Vehicle History:** ${DEALERSHIP_CONFIG.bcCompliance.carfaxNote}`,
    '',
    '## Key Endpoints & Feeds',
    `- [Homepage](${getAbsoluteUrl('/')})`,
    `- [Live Inventory](${getAbsoluteUrl('/inventory')})`,
    `- [Contact & Directions](${getAbsoluteUrl('/contact')})`,
    `- [Public Inventory JSON Feed](${getAbsoluteUrl('/api/inventory.json')})`,
    `- [XML Sitemap](${getAbsoluteUrl('/sitemap.xml')})`,
    '',
    `## Current In-Stock Inventory (${inStockVehicles.length} vehicles)`,
    `_Last updated from live database: ${generatedAt}_`,
    '',
  ];

  if (inStockVehicles.length === 0) {
    lines.push(
      `No vehicles are currently listed as In Stock. Call ${DEALERSHIP_CONFIG.phone.display} or check [Inventory](${getAbsoluteUrl('/inventory')}) for incoming arrivals.`
    );
  } else {
    for (const vehicle of inStockVehicles) {
      const title = getVehicleDisplayTitle(vehicle);
      const url = getAbsoluteUrl(`/inventory/${vehicle.slug}`);
      const summary = vehicle.description.replace(/\s+/g, ' ').trim();
      const shortSummary =
        summary.length > 260 ? `${summary.slice(0, 257)}...` : summary;

      lines.push(`### [${title}](${url})`);
      lines.push(
        `- **Price:** ${formatCAD(vehicle.price)} CAD (${DEALERSHIP_CONFIG.bcCompliance.pricingDisclosure})`
      );
      lines.push(`- **Mileage:** ${formatKm(vehicle.mileage)}`);
      lines.push(`- **Stock #:** ${vehicle.stockNumber} | **VIN:** ${vehicle.vin}`);
      lines.push(
        `- **Powertrain & Body:** ${vehicle.bodyStyle} | ${vehicle.drivetrain} | ${vehicle.transmission} | ${vehicle.fuelType} | ${vehicle.engine}`
      );
      lines.push(
        `- **Colors:** Exterior: ${vehicle.exteriorColor} | Interior: ${vehicle.interiorColor}`
      );
      lines.push(`- **Availability:** InStock (https://schema.org/InStock)`);
      if (vehicle.carfaxUrl) {
        lines.push(`- **CarFax Report:** ${vehicle.carfaxUrl}`);
      }
      lines.push(`- **Overview:** ${shortSummary}`);
      lines.push('');
    }
  }

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
