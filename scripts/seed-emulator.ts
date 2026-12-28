import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { buildVehicleSlug, normalizeVehicleImages } from '../src/lib/vehicles/slug';
import type { Vehicle } from '../src/types/vehicle';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'demo-saif-canada-auto';

if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  console.error(
    'Refusing to seed: FIRESTORE_EMULATOR_HOST and FIREBASE_AUTH_EMULATOR_HOST must be set so production data is never touched.'
  );
  process.exit(1);
}

const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        projectId: PROJECT_ID,
        storageBucket: `${PROJECT_ID}.firebasestorage.app`,
      });

const auth = getAuth(app);
const db = getFirestore(app);

async function ensureUser(
  email: string,
  password: string,
  displayName: string,
  isAdmin: boolean
) {
  let user;
  try {
    user = await auth.getUserByEmail(email);
  } catch {
    user = await auth.createUser({
      email,
      password,
      displayName,
      emailVerified: true,
    });
  }

  await auth.setCustomUserClaims(user.uid, isAdmin ? { admin: true } : {});

  if (isAdmin) {
    await db.collection('admins').doc(user.uid).set({
      email,
      displayName,
      role: 'owner',
      active: true,
      updatedAt: new Date().toISOString(),
    });
  }

  return user;
}

const SAMPLE_INVENTORY: Array<
  Omit<Vehicle, 'id' | 'slug' | 'previousSlugs' | 'createdAt' | 'updatedAt'>
> = [
  {
    year: 2024,
    make: 'Toyota',
    model: 'RAV4',
    trim: 'XLE AWD',
    stockNumber: 'SCA-2401',
    vin: '2T3R1RFV5RC123456',
    price: 38995,
    mileage: 24800,
    exteriorColor: 'Magnetic Grey Metallic',
    interiorColor: 'Black Cloth',
    drivetrain: 'AWD',
    transmission: 'Automatic',
    fuelType: 'Gasoline',
    engine: '2.5L 4-Cylinder Dynamic Force',
    bodyStyle: 'SUV',
    condition: 'Used',
    status: 'InStock',
    carfaxUrl: 'https://vhr.carfax.ca/?id=sample-sca-2401',
    images: [
      {
        url: '/vehicle-placeholder.svg',
        alt: '2024 Toyota RAV4 XLE AWD - Surrey BC',
        width: 1200,
        height: 800,
        isPrimary: true,
      },
    ],
    description:
      'Local BC one-owner 2024 Toyota RAV4 XLE AWD inspected and ready for Lower Mainland driving. Equipped with Toyota Safety Sense, heated front seats, heated steering wheel, power moonroof, blind spot monitoring, and dual-zone automatic climate control.',
    features: [
      'All-Wheel Drive (AWD)',
      'Power Moonroof',
      'Heated Front Seats & Steering Wheel',
      'Toyota Safety Sense 2.5',
      'Apple CarPlay & Android Auto',
      'Power Rear Liftgate',
    ],
  },
  {
    year: 2023,
    make: 'Honda',
    model: 'CR-V',
    trim: 'Touring Hybrid AWD',
    stockNumber: 'SCA-2318',
    vin: '2HKRS6H92PH204567',
    price: 43495,
    mileage: 31250,
    exteriorColor: 'Platinum White Pearl',
    interiorColor: 'Black Leather',
    drivetrain: 'AWD',
    transmission: 'CVT',
    fuelType: 'Hybrid',
    engine: '2.0L 4-Cylinder Two-Motor Hybrid',
    bodyStyle: 'SUV',
    condition: 'Used',
    status: 'InStock',
    carfaxUrl: 'https://vhr.carfax.ca/?id=sample-sca-2318',
    images: [
      {
        url: '/vehicle-placeholder.svg',
        alt: '2023 Honda CR-V Touring Hybrid AWD - Surrey BC',
        width: 1200,
        height: 800,
        isPrimary: true,
      },
    ],
    description:
      'Fuel-efficient 2023 Honda CR-V Touring Hybrid AWD with full leather interior, BOSE premium audio, built-in navigation, wireless Apple CarPlay, hands-free power tailgate, and Honda Sensing driver assistance suite. Clean BC history.',
    features: [
      '2.0L Hybrid Powertrain with AWD',
      'BOSE 12-Speaker Premium Audio',
      'Leather-Trimmed Heated Front & Rear Seats',
      '9-Inch Touchscreen with Navigation',
      'Wireless Phone Charger',
      'Hands-Free Power Tailgate',
    ],
  },
  {
    year: 2022,
    make: 'Mazda',
    model: 'CX-5',
    trim: 'GT AWD',
    stockNumber: 'SCA-2209',
    vin: 'JM3KFBDM9N0567890',
    price: 31800,
    mileage: 46100,
    exteriorColor: 'Soul Red Crystal Metallic',
    interiorColor: 'Black Leather',
    drivetrain: 'AWD',
    transmission: 'Automatic',
    fuelType: 'Gasoline',
    engine: '2.5L Skyactiv-G 4-Cylinder',
    bodyStyle: 'SUV',
    condition: 'Used',
    status: 'Pending',
    carfaxUrl: '',
    images: [
      {
        url: '/vehicle-placeholder.svg',
        alt: '2022 Mazda CX-5 GT AWD - Surrey BC',
        width: 1200,
        height: 800,
        isPrimary: true,
      },
    ],
    description:
      'Well-maintained 2022 Mazda CX-5 GT AWD featuring ventilated front seats, head-up display, adaptive cruise control, BOSE audio, and i-Activ AWD. Currently sale pending — contact our Surrey showroom for similar arrivals.',
    features: [
      'i-Activ AWD',
      'Ventilated & Heated Leather Seats',
      'Active Driving Display (HUD)',
      'Adaptive Front-Lighting System',
    ],
  },
  {
    year: 2021,
    make: 'Ford',
    model: 'F-150',
    trim: 'XLT SuperCrew 4x4',
    stockNumber: 'SCA-2104',
    vin: '1FTEW1EP4MFA89012',
    price: 41900,
    mileage: 62400,
    exteriorColor: 'Oxford White',
    interiorColor: 'Dark Slate Cloth',
    drivetrain: '4x4',
    transmission: 'Automatic',
    fuelType: 'Gasoline',
    engine: '2.7L EcoBoost V6',
    bodyStyle: 'Truck',
    condition: 'Used',
    status: 'SoldOut',
    carfaxUrl: 'https://vhr.carfax.ca/?id=sample-sca-2104',
    images: [
      {
        url: '/vehicle-placeholder.svg',
        alt: '2021 Ford F-150 XLT SuperCrew 4x4 - Surrey BC',
        width: 1200,
        height: 800,
        isPrimary: true,
      },
    ],
    description:
      'Recently sold 2021 Ford F-150 XLT SuperCrew 4x4 with 2.7L EcoBoost V6, trailer tow package, SYNC 4 touchscreen, and spray-in bedliner. Contact Saif Canada Auto in Surrey for upcoming 4x4 trucks.',
    features: [
      '2.7L EcoBoost V6 Engine',
      '4x4 Electronic Shift-On-The-Fly',
      'Trailer Tow Package',
      'SYNC 4 12-Inch Display',
    ],
  },
];

async function run() {
  console.log(`Seeding Firebase Emulator project: ${PROJECT_ID}`);

  const adminUser = await ensureUser(
    'admin@saifcanadaauto.com',
    'SaifAdmin2026!',
    'Saif Dealership Admin',
    true
  );
  console.log(`✓ Admin account ready: ${adminUser.email} (uid=${adminUser.uid})`);

  const nonAdminUser = await ensureUser(
    'shopper@example.com',
    'ShopperPass123!',
    'Public Shopper Test',
    false
  );
  console.log(`✓ Non-admin test user ready: ${nonAdminUser.email} (uid=${nonAdminUser.uid})`);

  const col = db.collection('vehicles');
  for (const item of SAMPLE_INVENTORY) {
    const existing = await col
      .where('stockNumber', '==', item.stockNumber)
      .limit(1)
      .get();

    if (!existing.empty) {
      console.log(`• Skipping existing stock #${item.stockNumber}`);
      continue;
    }

    const now = new Date().toISOString();
    const slug = buildVehicleSlug({
      year: item.year,
      make: item.make,
      model: item.model,
      trim: item.trim,
      stockNumber: item.stockNumber,
    });

    await col.add({
      ...item,
      slug,
      previousSlugs: [],
      images: normalizeVehicleImages(item.images, item),
      createdAt: now,
      updatedAt: now,
    });
    console.log(`✓ Seeded ${item.year} ${item.make} ${item.model} (${item.status}) -> /inventory/${slug}`);
  }

  console.log('Emulator seed complete.');
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
