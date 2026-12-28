import { NextResponse } from 'next/server';
import { getAbsoluteUrl } from '@/config/dealership';
import { listVehicles } from '@/lib/vehicles/repository';

export const dynamic = 'force-dynamic';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export async function GET() {
  const vehicles = await listVehicles({ status: 'ACTIVE', sort: 'newest' });
  const nowIso = new Date().toISOString();
  const latestVehicleUpdate = vehicles[0]?.updatedAt || nowIso;

  const staticEntries: SitemapEntry[] = [
    {
      loc: getAbsoluteUrl('/'),
      lastmod: latestVehicleUpdate,
      changefreq: 'daily',
      priority: '1.0',
    },
    {
      loc: getAbsoluteUrl('/inventory'),
      lastmod: latestVehicleUpdate,
      changefreq: 'daily',
      priority: '0.9',
    },
    {
      loc: getAbsoluteUrl('/contact'),
      lastmod: nowIso,
      changefreq: 'monthly',
      priority: '0.7',
    },
  ];

  const vehicleEntries: SitemapEntry[] = vehicles.map((vehicle) => ({
    loc: getAbsoluteUrl(`/inventory/${vehicle.slug}`),
    lastmod: vehicle.updatedAt || nowIso,
    changefreq: 'daily',
    priority: vehicle.status === 'InStock' ? '0.8' : '0.6',
  }));

  const allEntries = [...staticEntries, ...vehicleEntries];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allEntries.map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
