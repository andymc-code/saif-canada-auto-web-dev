import { NextResponse } from 'next/server';
import { DEALERSHIP_CONFIG, getAbsoluteUrl } from '@/config/dealership';

export const dynamic = 'force-dynamic';

const EXPLICIT_ALLOWED_BOTS = [
  'Googlebot',
  'Bingbot',
  'GPTBot',
  'OAI-SearchBot',
  'PerplexityBot',
  'ClaudeBot',
] as const;

export async function GET() {
  const blocks = EXPLICIT_ALLOWED_BOTS.map((bot) =>
    [
      `User-agent: ${bot}`,
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /admin/',
      'Disallow: /api/admin/',
    ].join('\n')
  );

  const body = [
    `# robots.txt for ${DEALERSHIP_CONFIG.brandName} (${DEALERSHIP_CONFIG.domain})`,
    `# AI Markdown Inventory Summary: ${getAbsoluteUrl('/llms.txt')}`,
    `# Public JSON Inventory Feed: ${getAbsoluteUrl('/api/inventory.json')}`,
    '',
    ...blocks.flatMap((block) => [block, '']),
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /api/admin/',
    '',
    `Sitemap: ${getAbsoluteUrl('/sitemap.xml')}`,
    '',
  ].join('\n');

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
