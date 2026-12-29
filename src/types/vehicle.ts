export const VEHICLE_STATUSES = ['InStock', 'Pending', 'SoldOut'] as const;
export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];

export const VEHICLE_CONDITIONS = ['Used', 'New'] as const;
export type VehicleCondition = (typeof VEHICLE_CONDITIONS)[number];

export const DRIVETRAIN_OPTIONS = ['AWD', 'FWD', 'RWD', '4WD', '4x4'] as const;
export type Drivetrain = (typeof DRIVETRAIN_OPTIONS)[number];

export const TRANSMISSION_OPTIONS = [
  'Automatic',
  'CVT',
  'Manual',
  'Dual-Clutch Automatic',
  'Single-Speed Automatic',
] as const;
export type Transmission = (typeof TRANSMISSION_OPTIONS)[number];

export const FUEL_TYPE_OPTIONS = [
  'Gasoline',
  'Hybrid',
  'Plug-in Hybrid',
  'Electric',
  'Diesel',
] as const;
export type FuelType = (typeof FUEL_TYPE_OPTIONS)[number];

export const BODY_STYLE_OPTIONS = [
  'SUV',
  'Sedan',
  'Truck',
  'Hatchback',
  'Coupe',
  'Minivan',
  'Wagon',
  'Convertible',
  'Van',
] as const;
export type BodyStyle = (typeof BODY_STYLE_OPTIONS)[number];

export interface VehicleImage {
  url: string;
  alt: string;
  storagePath?: string;
  width?: number;
  height?: number;
  isPrimary?: boolean;
}

export interface Vehicle {
  id: string;
  slug: string;
  previousSlugs: string[];
  year: number;
  make: string;
  model: string;
  trim: string;
  stockNumber: string;
  vin: string;
  price: number;
  mileage: number;
  exteriorColor: string;
  interiorColor: string;
  drivetrain: Drivetrain;
  transmission: Transmission;
  fuelType: FuelType;
  engine: string;
  bodyStyle: BodyStyle;
  condition: VehicleCondition;
  status: VehicleStatus;
  carfaxUrl: string;
  images: VehicleImage[];
  description: string;
  features: string[];
  createdAt: string;
  updatedAt: string;
}

export type VehicleCreateInput = Omit<
  Vehicle,
  'id' | 'slug' | 'previousSlugs' | 'createdAt' | 'updatedAt'
> & {
  slug?: string;
};

export type VehicleUpdateInput = Partial<VehicleCreateInput> & {
  regenerateSlug?: boolean;
};

export interface InventoryQueryFilters {
  q?: string;
  make?: string;
  bodyStyle?: string;
  drivetrain?: string;
  fuelType?: string;
  status?: VehicleStatus | 'ALL' | 'ACTIVE';
  maxPrice?: number;
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'mileage-asc' | 'year-desc';
}

export interface VehicleInquiry {
  id: string;
  vehicleId?: string;
  vehicleSlug?: string;
  vehicleTitle?: string;
  stockNumber?: string;
  inquiryType: 'general' | 'test-drive' | 'carfax' | 'financing' | 'trade-in';
  fullName: string;
  email: string;
  phone: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

export const STATUS_META: Record<
  VehicleStatus,
  {
    label: string;
    schemaUrl: string;
    badgeClass: string;
  }
> = {
  InStock: {
    label: 'In Stock',
    schemaUrl: 'https://schema.org/InStock',
    badgeClass: 'bg-emerald-950/90 text-emerald-200 border-emerald-500/40',
  },
  Pending: {
    label: 'Sale Pending',
    schemaUrl: 'https://schema.org/LimitedAvailability',
    badgeClass: 'bg-zinc-900/95 text-amber-200 border-amber-400/40',
  },
  SoldOut: {
    label: 'Sold',
    schemaUrl: 'https://schema.org/SoldOut',
    badgeClass: 'bg-[#C4161C] text-white border-[#E01A22]',
  },
};
