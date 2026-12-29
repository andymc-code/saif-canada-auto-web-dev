export interface QuickSearchMakeItem {
  readonly name: string;
  readonly slug: string;
  readonly logoSrc: string;
  readonly width: number;
  readonly height: number;
}

export const QUICK_SEARCH_MAKE_CATALOG = [
  { name: 'Mitsubishi', slug: 'mitsubishi', logoSrc: '/images/makes/mitsubishi.png', width: 163, height: 208 },
  { name: 'Chevrolet', slug: 'chevrolet', logoSrc: '/images/makes/chevrolet.png', width: 388, height: 176 },
  { name: 'Volkswagen', slug: 'volkswagen', logoSrc: '/images/makes/volkswagen.png', width: 208, height: 208 },
  { name: 'Nissan', slug: 'nissan', logoSrc: '/images/makes/nissan.png', width: 247, height: 208 },
  { name: 'Toyota', slug: 'toyota', logoSrc: '/images/makes/toyota.png', width: 317, height: 208 },
  { name: 'GMC', slug: 'gmc', logoSrc: '/images/makes/gmc.png', width: 388, height: 94 },
  { name: 'Ford', slug: 'ford', logoSrc: '/images/makes/ford.png', width: 388, height: 151 },
  { name: 'Honda', slug: 'honda', logoSrc: '/images/makes/honda.png', width: 315, height: 208 },
  { name: 'Ram', slug: 'ram', logoSrc: '/images/makes/ram.png', width: 191, height: 208 },
  { name: 'Dodge', slug: 'dodge', logoSrc: '/images/makes/dodge.png', width: 388, height: 61 },
  { name: 'Jeep', slug: 'jeep', logoSrc: '/images/makes/jeep.png', width: 388, height: 161 },
  { name: 'Subaru', slug: 'subaru', logoSrc: '/images/makes/subaru.png', width: 347, height: 208 },
  { name: 'Hyundai', slug: 'hyundai', logoSrc: '/images/makes/hyundai.png', width: 328, height: 208 },
  { name: 'Kia', slug: 'kia', logoSrc: '/images/makes/kia.png', width: 388, height: 98 },
  { name: 'BMW', slug: 'bmw', logoSrc: '/images/makes/bmw.png', width: 208, height: 208 },
  { name: 'Mercedes-Benz', slug: 'mercedes-benz', logoSrc: '/images/makes/mercedes-benz.png', width: 355, height: 208 },
  { name: 'Audi', slug: 'audi', logoSrc: '/images/makes/audi.png', width: 388, height: 143 },
  { name: 'Mazda', slug: 'mazda', logoSrc: '/images/makes/mazda.png', width: 226, height: 208 },
  { name: 'Lexus', slug: 'lexus', logoSrc: '/images/makes/lexus.png', width: 388, height: 166 },
] as const satisfies readonly QuickSearchMakeItem[];

export const QUICK_SEARCH_MAKES = QUICK_SEARCH_MAKE_CATALOG.map(
  (item) => item.name
);

export type QuickSearchMake = (typeof QUICK_SEARCH_MAKE_CATALOG)[number]['name'];
