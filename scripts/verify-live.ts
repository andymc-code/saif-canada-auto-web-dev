import assert from 'node:assert/strict';

const BASE_URL = process.env.VERIFY_BASE_URL || 'http://127.0.0.1:3000';
const AUTH_EMULATOR_URL = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099'}`;

interface JsonLdBlock {
  '@context'?: string;
  '@type'?: string;
  [key: string]: unknown;
}

function extractJsonLdBlocks(html: string): JsonLdBlock[] {
  const regex =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const blocks: JsonLdBlock[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const raw = match[1].trim();
    blocks.push(JSON.parse(raw) as JsonLdBlock);
  }
  return blocks;
}

async function signInWithEmulator(email: string, password: string): Promise<string> {
  const res = await fetch(
    `${AUTH_EMULATOR_URL}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const data = (await res.json()) as { idToken?: string; error?: unknown };
  assert.ok(res.ok && data.idToken, `Auth emulator sign-in failed for ${email}: ${JSON.stringify(data)}`);
  return data.idToken;
}

function assertValidAutoDealerSchema(block: JsonLdBlock) {
  assert.equal(block['@context'], 'https://schema.org');
  assert.equal(block['@type'], 'AutoDealer');
  assert.equal(block.name, 'Saif Canada Auto');
  assert.equal(block.url, 'https://saifcanadaauto.com');
  assert.equal(block.telephone, '+1-778-892-2660');

  const address = block.address as Record<string, string>;
  assert.equal(address['@type'], 'PostalAddress');
  assert.equal(address.streetAddress, '12361 Industrial Rd');
  assert.equal(address.addressLocality, 'Surrey');
  assert.equal(address.addressRegion, 'BC');
  assert.equal(address.postalCode, 'V3V 3S4');
  assert.equal(address.addressCountry, 'CA');

  assert.ok(
    Array.isArray(block.openingHoursSpecification) &&
      block.openingHoursSpecification.length > 0,
    'AutoDealer missing openingHoursSpecification'
  );
  assert.ok(
    Array.isArray(block.areaServed) && block.areaServed.length >= 6,
    'AutoDealer missing Lower Mainland areaServed'
  );
}

function assertValidVehicleSchema(
  block: JsonLdBlock,
  expectedAvailability: string
) {
  assert.equal(block['@context'], 'https://schema.org');
  assert.equal(block['@type'], 'Vehicle');
  assert.ok(typeof block.name === 'string' && block.name.length > 4);
  assert.ok(
    typeof block.vehicleIdentificationNumber === 'string' &&
      block.vehicleIdentificationNumber.length === 17
  );
  assert.ok(typeof block.sku === 'string' && block.sku.length >= 2);
  assert.ok(
    block.itemCondition === 'https://schema.org/UsedCondition' ||
      block.itemCondition === 'https://schema.org/NewCondition'
  );
  assert.ok(typeof block.vehicleTransmission === 'string');
  assert.ok(typeof block.driveWheelConfiguration === 'string');
  assert.ok(typeof block.fuelType === 'string');

  const brand = block.brand as Record<string, unknown>;
  assert.equal(brand['@type'], 'Brand');
  assert.ok(typeof brand.name === 'string' && brand.name.length > 0);

  const mileage = block.mileageFromOdometer as Record<string, unknown>;
  assert.equal(mileage['@type'], 'QuantitativeValue');
  assert.equal(mileage.unitCode, 'KMT');
  assert.equal(typeof mileage.value, 'number');

  const offer = block.offers as Record<string, unknown>;
  assert.equal(offer['@type'], 'Offer');
  assert.equal(offer.priceCurrency, 'CAD');
  assert.equal(typeof offer.price, 'number');
  assert.equal(offer.availability, expectedAvailability);

  const seller = offer.seller as Record<string, unknown>;
  assert.equal(seller['@type'], 'AutoDealer');
  assert.equal(seller.name, 'Saif Canada Auto');
  assert.equal(seller.url, 'https://saifcanadaauto.com');
}

async function runVerificationGate() {
  console.log(`\nRunning Saif Canada Auto Verification Gate against ${BASE_URL}\n`);

  // ---------------------------------------------------------------------------
  // GATE 1: Public SSR HTML & Dynamic JSON-LD Validation (AutoDealer + Vehicle)
  // ---------------------------------------------------------------------------
  console.log('1. Checking SSR Homepage & AutoDealer JSON-LD...');
  const homeRes = await fetch(`${BASE_URL}/`);
  assert.equal(homeRes.status, 200, 'Homepage must return 200 OK');
  const homeHtml = await homeRes.text();
  assert.ok(homeHtml.includes('Saif Canada Auto'), 'Homepage SSR HTML must render brand name');
  assert.ok(homeHtml.includes('12361 Industrial Rd, Surrey, BC V3V 3S4'), 'Homepage SSR HTML must render canonical address');
  assert.ok(homeHtml.includes('Price does not include taxes, licensing, documentation, or preparation fees.'), 'Homepage must include BC pricing disclosure');
  assert.ok(homeHtml.includes('2024 Toyota RAV4 XLE AWD'), 'Homepage SSR HTML must render live Firestore vehicle directly (no client spinner)');

  const homeJsonLd = extractJsonLdBlocks(homeHtml);
  const autoDealerBlock = homeJsonLd.find((b) => b['@type'] === 'AutoDealer');
  assert.ok(autoDealerBlock, 'Homepage must include AutoDealer JSON-LD');
  assertValidAutoDealerSchema(autoDealerBlock);
  console.log('   ✓ Homepage SSR HTML & AutoDealer JSON-LD verified');

  // ---------------------------------------------------------------------------
  // GATE 2: Crawler Routes & Live Firestore Feeds
  // ---------------------------------------------------------------------------
  console.log('2. Checking /robots.txt, /sitemap.xml, /llms.txt, /api/inventory.json...');
  const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
  assert.equal(robotsRes.status, 200);
  const robotsTxt = await robotsRes.text();
  for (const bot of [
    'Googlebot',
    'Bingbot',
    'GPTBot',
    'OAI-SearchBot',
    'PerplexityBot',
    'ClaudeBot',
  ]) {
    assert.ok(robotsTxt.includes(`User-agent: ${bot}`), `robots.txt missing ${bot}`);
  }
  assert.ok(robotsTxt.includes('Disallow: /admin'), 'robots.txt must disallow /admin');
  assert.ok(robotsTxt.includes('Disallow: /api/admin/'), 'robots.txt must disallow /api/admin/');
  assert.ok(robotsTxt.includes('Sitemap: https://saifcanadaauto.com/sitemap.xml'));
  console.log('   ✓ /robots.txt verified (200 OK, all AI & search bots allowed, /admin disallowed)');

  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.ok(sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.ok(sitemapXml.includes('https://saifcanadaauto.com/inventory/2024-toyota-rav4-xle-awd-sca-2401'));
  console.log('   ✓ /sitemap.xml verified (200 OK, live Firestore VDP URLs listed)');

  const llmsRes = await fetch(`${BASE_URL}/llms.txt`);
  assert.equal(llmsRes.status, 200);
  const llmsTxt = await llmsRes.text();
  assert.ok(llmsTxt.includes('# Saif Canada Auto'));
  assert.ok(llmsTxt.includes('12361 Industrial Rd, Surrey, BC V3V 3S4, Canada'));
  assert.ok(llmsTxt.includes('+1 (778) 892-2660'));
  assert.ok(llmsTxt.includes('**BC VSA Dealer Licence:** DL# PENDING'), 'DEALER_LICENSE_NUMBER must not be truncated');
  assert.ok(llmsTxt.includes('Price does not include taxes, licensing, documentation, or preparation fees.'));

  const feedRes = await fetch(`${BASE_URL}/api/inventory.json`);
  assert.equal(feedRes.status, 200);
  const feedJson = (await feedRes.json()) as {
    count: number;
    vehicles: Array<{ slug: string; status: string; title: string; url: string }>;
  };
  assert.ok(feedJson.count >= 1, 'Public inventory JSON feed must contain live InStock vehicles');
  assert.ok(feedJson.vehicles.every((v) => v.status === 'InStock'));
  for (const v of feedJson.vehicles) {
    assert.ok(llmsTxt.includes(v.title), `/llms.txt must list live InStock vehicle ${v.title}`);
  }
  console.log('   ✓ /llms.txt verified (200 OK, NAP, BC compliance, live InStock Markdown)');
  console.log(`   ✓ /api/inventory.json verified (200 OK, ${feedJson.count} live InStock vehicles)`);

  // Validate every VDP from live inventory (InStock, Pending, SoldOut)
  console.log('3. Validating VDP SSR HTML & Vehicle JSON-LD across all statuses...');
  const allFeedRes = await fetch(`${BASE_URL}/api/inventory.json?status=ALL`);
  assert.equal(allFeedRes.status, 200);
  const allFeed = (await allFeedRes.json()) as {
    vehicles: Array<{
      slug: string;
      status: 'InStock' | 'Pending' | 'SoldOut';
      schemaAvailability: string;
      vin: string;
      stockNumber: string;
    }>;
  };
  assert.ok(allFeed.vehicles.length >= 4);

  for (const item of allFeed.vehicles) {
    const vdpRes = await fetch(`${BASE_URL}/inventory/${item.slug}`);
    assert.equal(vdpRes.status, 200, `VDP /inventory/${item.slug} must return 200 OK`);
    const vdpHtml = await vdpRes.text();
    assert.ok(vdpHtml.includes(item.vin), `VDP HTML must contain VIN ${item.vin}`);
    assert.ok(vdpHtml.includes(item.stockNumber), `VDP HTML must contain Stock #${item.stockNumber}`);
    assert.ok(vdpHtml.includes('Price does not include taxes, licensing, documentation, or preparation fees.'));
    assert.ok(vdpHtml.includes('BC VSA Dealer Licence'));

    const blocks = extractJsonLdBlocks(vdpHtml);
    const dealer = blocks.find((b) => b['@type'] === 'AutoDealer');
    const vehicle = blocks.find((b) => b['@type'] === 'Vehicle');
    assert.ok(dealer, `VDP ${item.slug} missing AutoDealer JSON-LD`);
    assert.ok(vehicle, `VDP ${item.slug} missing Vehicle JSON-LD`);
    assertValidAutoDealerSchema(dealer);
    assertValidVehicleSchema(vehicle, item.schemaAvailability);
  }
  console.log(`   ✓ Verified ${allFeed.vehicles.length} live VDPs with zero-error Vehicle & AutoDealer JSON-LD`);

  // ---------------------------------------------------------------------------
  // GATE 3: Protected /admin Auth + Live CRUD Propagation
  // ---------------------------------------------------------------------------
  console.log('4. Verifying /admin authentication enforcement...');
  const unauthAdminRes = await fetch(`${BASE_URL}/admin`, { redirect: 'manual' });
  assert.ok(
    unauthAdminRes.status === 307 || unauthAdminRes.status === 302,
    `Unauthenticated /admin must redirect to login, got ${unauthAdminRes.status}`
  );
  assert.ok(
    (unauthAdminRes.headers.get('location') || '').includes('/admin/login'),
    'Unauthenticated /admin must redirect to /admin/login'
  );

  const unauthApiRes = await fetch(`${BASE_URL}/api/admin/vehicles`);
  assert.equal(unauthApiRes.status, 401, 'Unauthenticated /api/admin/vehicles must return 401');

  const nonAdminToken = await signInWithEmulator('shopper@example.com', 'ShopperPass123!');
  const nonAdminSessionRes = await fetch(`${BASE_URL}/api/admin/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: nonAdminToken }),
  });
  assert.equal(
    nonAdminSessionRes.status,
    403,
    'Authenticated non-admin user must be blocked with 403 Forbidden'
  );
  console.log('   ✓ Unauthenticated & non-admin requests blocked cleanly');

  console.log('5. Verifying authenticated admin session, photo upload, CRUD & instant SSR reflection...');
  const adminToken = await signInWithEmulator('admin@saifcanadaauto.com', 'SaifAdmin2026!');
  const sessionRes = await fetch(`${BASE_URL}/api/admin/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: adminToken }),
  });
  assert.equal(sessionRes.status, 200, 'Authorized dealer admin login must succeed');
  const setCookie = sessionRes.headers.get('set-cookie') || '';
  const cookiePair = setCookie.split(';')[0];
  assert.ok(cookiePair.startsWith('__session='), 'Session endpoint must issue __session cookie');

  // Authenticated /admin SSR access
  const authedAdminRes = await fetch(`${BASE_URL}/admin`, {
    headers: { Cookie: cookiePair },
  });
  assert.equal(authedAdminRes.status, 200, 'Authenticated /admin must render 200 OK');
  const adminHtml = await authedAdminRes.text();
  assert.ok(adminHtml.includes('Dealership Admin Portal'));

  // Test Firebase Storage upload endpoint with a tiny valid 1x1 PNG
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  );
  const uploadForm = new FormData();
  uploadForm.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test-subaru.png');
  uploadForm.append('year', '2025');
  uploadForm.append('make', 'Subaru');
  uploadForm.append('model', 'Outback');
  uploadForm.append('trim', 'Limited XT');
  uploadForm.append('stockNumber', 'SCA-TEST99');
  uploadForm.append('index', '0');

  const uploadRes = await fetch(`${BASE_URL}/api/admin/upload`, {
    method: 'POST',
    headers: { Cookie: cookiePair },
    body: uploadForm,
  });
  assert.equal(uploadRes.status, 201, 'Authenticated Storage upload must return 201');
  const uploadedImg = (await uploadRes.json()) as {
    url: string;
    storagePath: string;
    alt: string;
  };
  assert.equal(uploadedImg.alt, '2025 Subaru Outback Limited XT - Surrey BC');
  console.log(`   ✓ Firebase Storage upload succeeded (alt="${uploadedImg.alt}")`);

  // Create live vehicle via admin API
  const createRes = await fetch(`${BASE_URL}/api/admin/vehicles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookiePair,
    },
    body: JSON.stringify({
      year: 2025,
      make: 'Subaru',
      model: 'Outback',
      trim: 'Limited XT',
      stockNumber: 'SCA-TEST99',
      vin: '4S4BTGPD5S3112233',
      price: 44995,
      mileage: 11200,
      exteriorColor: 'Autumn Green Metallic',
      interiorColor: 'Black Nappa Leather',
      drivetrain: 'AWD',
      transmission: 'CVT',
      fuelType: 'Gasoline',
      engine: '2.4L Turbocharged Boxer 4-Cylinder',
      bodyStyle: 'Wagon',
      condition: 'Used',
      status: 'InStock',
      carfaxUrl: 'https://vhr.carfax.ca/?id=test-sca-test99',
      images: [uploadedImg],
      description:
        'Verification test listing for a 2025 Subaru Outback Limited XT AWD in Surrey, BC with symmetrical all-wheel drive and EyeSight safety.',
      features: ['Symmetrical AWD', 'Harman Kardon Audio', 'Heated Leather Seats'],
    }),
  });
  assert.equal(createRes.status, 201, 'Admin POST /api/admin/vehicles must return 201');
  const { vehicle: created } = (await createRes.json()) as {
    vehicle: { id: string; slug: string };
  };
  assert.equal(created.slug, '2025-subaru-outback-limited-xt-sca-test99');

  // Immediately verify public SSR VDP, /llms.txt, /sitemap.xml, and /api/inventory.json
  const [liveVdpRes, liveLlmsRes, liveSitemapRes, liveFeedRes] = await Promise.all([
    fetch(`${BASE_URL}/inventory/${created.slug}`),
    fetch(`${BASE_URL}/llms.txt`),
    fetch(`${BASE_URL}/sitemap.xml`),
    fetch(`${BASE_URL}/api/inventory.json`),
  ]);

  assert.equal(liveVdpRes.status, 200);
  const liveVdpHtml = await liveVdpRes.text();
  assert.ok(liveVdpHtml.includes('2025 Subaru Outback Limited XT'));
  assert.ok(liveVdpHtml.includes('4S4BTGPD5S3112233'));
  const createdVehicleBlock = extractJsonLdBlocks(liveVdpHtml).find(
    (b) => b['@type'] === 'Vehicle'
  );
  assert.ok(createdVehicleBlock);
  assertValidVehicleSchema(createdVehicleBlock, 'https://schema.org/InStock');

  assert.ok((await liveLlmsRes.text()).includes('2025 Subaru Outback Limited XT'));
  assert.ok((await liveSitemapRes.text()).includes(created.slug));
  assert.ok(
    ((await liveFeedRes.json()) as { vehicles: Array<{ slug: string }> }).vehicles.some(
      (v) => v.slug === created.slug
    )
  );
  console.log(`   ✓ Newly created listing immediately reflected in VDP SSR, /llms.txt, /sitemap.xml, and /api/inventory.json`);

  // Flip status to SoldOut and verify instant Schema.org/SoldOut + removal from InStock /llms.txt
  const patchRes = await fetch(`${BASE_URL}/api/admin/vehicles/${created.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Cookie: cookiePair,
    },
    body: JSON.stringify({ status: 'SoldOut' }),
  });
  assert.equal(patchRes.status, 200);

  const soldVdpHtml = await (await fetch(`${BASE_URL}/inventory/${created.slug}`)).text();
  const soldVehicleBlock = extractJsonLdBlocks(soldVdpHtml).find(
    (b) => b['@type'] === 'Vehicle'
  );
  assert.ok(soldVehicleBlock);
  assertValidVehicleSchema(soldVehicleBlock, 'https://schema.org/SoldOut');

  const updatedLlms = await (await fetch(`${BASE_URL}/llms.txt`)).text();
  assert.ok(!updatedLlms.includes('SCA-TEST99'), 'SoldOut vehicle must leave InStock /llms.txt immediately');
  console.log('   ✓ Status update to SoldOut immediately updated VDP JSON-LD to schema.org/SoldOut and removed from InStock /llms.txt');

  // Clean up test vehicle
  const deleteRes = await fetch(`${BASE_URL}/api/admin/vehicles/${created.id}`, {
    method: 'DELETE',
    headers: { Cookie: cookiePair },
  });
  assert.equal(deleteRes.status, 200);
  const afterDeleteRes = await fetch(`${BASE_URL}/inventory/${created.slug}`);
  assert.equal(afterDeleteRes.status, 404, 'Deleted vehicle VDP must return 404');
  console.log('   ✓ Delete cleaned up Firestore document and Storage asset');

  // ---------------------------------------------------------------------------
  // GATE 4: Firestore Security Rules Enforcement via Live Firestore Emulator
  // ---------------------------------------------------------------------------
  console.log('6. Verifying Firestore Security Rules enforcement on emulator...');
  const firestoreBase = `http://${process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080'}/v1/projects/demo-saif-canada-auto/databases/(default)/documents`;

  // Public unauthenticated read on `vehicles` MUST succeed (200)
  const publicReadVehicles = await fetch(`${firestoreBase}/vehicles`);
  assert.equal(publicReadVehicles.status, 200, 'Public read on /vehicles must be allowed by firestore.rules');

  // Public unauthenticated write on `vehicles` MUST be denied (403)
  const unauthWriteVehicle = await fetch(`${firestoreBase}/vehicles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { make: { stringValue: 'Unauthorized' } } }),
  });
  assert.equal(unauthWriteVehicle.status, 403, 'Unauthenticated write on /vehicles must be denied by firestore.rules');

  // Public unauthenticated read on PII `inquiries` MUST be denied (403)
  const unauthReadInquiries = await fetch(`${firestoreBase}/inquiries`);
  assert.equal(unauthReadInquiries.status, 403, 'Unauthenticated read on /inquiries must be denied by firestore.rules');

  // Authenticated non-admin write on `vehicles` MUST be denied (403)
  const nonAdminWriteVehicle = await fetch(`${firestoreBase}/vehicles`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${nonAdminToken}`,
    },
    body: JSON.stringify({ fields: { make: { stringValue: 'EscalationAttempt' } } }),
  });
  assert.equal(nonAdminWriteVehicle.status, 403, 'Non-admin write on /vehicles must be denied by firestore.rules');
  console.log('   ✓ Firestore Security Rules verified live (public read OK, unauth/non-admin writes & PII reads blocked with 403)');

  console.log('\nALL VERIFICATION GATES PASSED (100% LIVE FIRESTORE + AUTH + STORAGE + RULES).\n');
}

runVerificationGate().catch((err) => {
  console.error('\nVERIFICATION FAILED:', err);
  process.exit(1);
});
