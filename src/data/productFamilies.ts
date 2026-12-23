import { CatalogueRecord, getCatalogueById } from './catalogues';

export interface ProductFamilyDefinition {
  id: string;
  title: string;
  products: Array<{ id: string; title: string; sourceId: string }>;
}

const family = (
  id: string,
  title: string,
  products: Array<[string, string, string?]>
): ProductFamilyDefinition => ({
  id,
  title,
  products: products.map(([productId, productTitle, sourceId = productId]) => ({
    id: productId,
    title: productTitle,
    sourceId
  }))
});

export const productFamilyDefinitions: ProductFamilyDefinition[] = [
  family('ball-bearings', 'Ball Bearings', [
    ['deep-groove-ball-bearings', 'Deep Groove Ball Bearings'],
    ['miniature-ball-bearings', 'Miniature Ball Bearings'],
    ['precision-angular-contact-bearings', 'Angular Contact Ball Bearings'],
    ['self-aligning-ball-bearings', 'Self-Aligning Ball Bearings'],
    ['thrust-ball-bearings', 'Thrust Ball Bearings']
  ]),
  family('roller-bearings', 'Roller Bearings', [
    ['taper-roller-bearings', 'Taper Roller Bearings'],
    ['spherical-roller-bearings', 'Spherical Roller Bearings'],
    ['cylindrical-roller-bearings', 'Cylindrical Roller Bearings'],
    ['cylindrical-roller-thrust-bearings', 'Cylindrical Roller Thrust Bearings'],
    ['spherical-roller-thrust-bearings', 'Spherical Roller Thrust Bearings']
  ]),
  family('needle-bearings', 'Needle Bearings', [
    ['drawn-cup-needle-roller-bearings', 'Drawn Cup Needle Roller Bearings'],
    ['machined-type-needle-roller-bearings', 'Machined Needle Roller Bearings'],
    ['needle-roller-and-cage-assemblies', 'Needle Roller and Cage Assemblies'],
    ['flat-roller-cages', 'Flat Needle Roller Cages'],
    ['thrust-needle-roller-bearings', 'Thrust Needle Roller Bearings & Washers']
  ]),
  family('track-rollers-cam-followers', 'Track Rollers & Cam Followers', [
    ['stud-and-yoke-track-roller-bearings', 'Stud Type Track Rollers (Cam Followers)'],
    ['track-roller-bearings', 'Yoke Type Track Rollers']
  ]),
  family('pillow-blocks-housings', 'Pillow Blocks & Housings', [
    ['pillow-block-bearings', 'Pillow Block Bearings'],
    ['heavy-duty-pillow-block-bearings', 'XLF Heavy Duty Pillow Block Bearings'],
    ['thermoplastic-body-pillow-block-bearings', 'Thermoplastic Body Pillow Block Bearings'],
    ['insert-bearings', 'Insert Bearings'],
    ['pillow-block-housings', 'Pillow Block Housings']
  ]),
  family('linear-bushings-guides', 'Linear Bushings & Guides', [
    ['linear-motion-bearings', 'Linear Motion Bearings'],
    ['super-ball-bushings', 'Super Ball Bushings'],
    ['linear-bushing-housing-units', 'Linear Bushing Housing Units'],
    ['plastic-body-linear-motion-bushings', 'Plastic Body Linear Motion Bushings'],
    ['oilless-linear-bushings', 'Oilless Linear Bushings'],
    ['dual-shaft-guides', 'Dual Guides'],
    ['support-unit-for-ball-screw', 'Ball Screw Support Units']
  ]),
  family('linear-shafts-supports', 'Linear Shafts & Supports', [
    ['hard-chrome-shafts', 'Hard-Chrome Shafts'],
    ['hard-chrome-hollow-shafts', 'Hard Chrome Hollow Shafts'],
    ['soft-chrome-shafts', 'Soft Chrome Shafts'],
    ['shafts-with-support', 'Shafts with Aluminium Support'],
    ['shaft-supporting-units', 'Shaft Support Units'],
    ['shaft-custom-made', 'Custom Machined Shafts']
  ]),
  family('rod-ends-spherical-bearings', 'Rod Ends & Spherical Bearings', [
    ['rod-end-bearings', 'Rod End Bearings'],
    ['radial-spherical-plain-bearings', 'Radial Spherical Plain Bearings']
  ]),
  family('dry-bronze-bushes', 'Dry & Bronze Bushes', [
    ['self-lubricating-dry-bushes', 'Self-Lubricating Dry Bushes'],
    ['bronze-bushes', 'Bronze Bushes']
  ]),
  family('one-way-clutches', 'One Way Clutches', [
    ['one-way-clutch', 'One Way Clutch Bearings'],
    ['drawn-cup-needle-roller-clutches', 'Drawn Cup Needle Roller Clutches']
  ]),
  family('v-belts-timing-belts', 'V-Belts & Timing Belts', [
    ['classical-wrapped-v-belt', 'Classical Wrapped V-Belt'],
    ['wedge-cogged-v-belt', 'Wedge Cogged V-Belt'],
    ['poly-ribbed-v-belt', 'Poly-Ribbed V-Belt'],
    ['industrial-pu-timing-belt', 'Industrial PU Timing Belt'],
    ['industrial-rubber-timing-belt', 'Industrial Rubber Timing Belt']
  ])
];

export const productFamilies = productFamilyDefinitions.map((definition) => ({
  ...definition,
  products: definition.products.map((product) => {
    const source = getCatalogueById(product.sourceId);
    return {
      ...(source ?? { id: product.sourceId, sequence: 0, description: '', series: [] }),
      id: product.id,
      title: product.title,
      sourceId: product.sourceId,
      routeId: product.sourceId
    };
  })
}));

export const powerTransmissionLinks = [
  {
    id: 'v-belts',
    title: 'V-Belts',
    href: '/products?category=v-belts-timing-belts'
  },
  {
    id: 'timing-belts',
    title: 'Timing Belts',
    href: '/products?category=v-belts-timing-belts'
  }
];

export type ProductFamily = (typeof productFamilies)[number];
export type ProductFamilyProduct = ProductFamily['products'][number] & Partial<CatalogueRecord>;
