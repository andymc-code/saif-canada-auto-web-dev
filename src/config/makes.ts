export const QUICK_SEARCH_MAKES = [
  'Mitsubishi',
  'Chevrolet',
  'Volkswagen',
  'Nissan',
  'Toyota',
  'GMC',
  'Ford',
  'Honda',
  'Ram',
  'Dodge',
  'Jeep',
  'Subaru',
  'Hyundai',
  'Kia',
  'BMW',
  'Mercedes-Benz',
  'Audi',
  'Mazda',
  'Lexus',
] as const;

export type QuickSearchMake = (typeof QUICK_SEARCH_MAKES)[number];
