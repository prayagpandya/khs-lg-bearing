export type BrandCategory = {
  name: string;
  description: string;
  image: string;
};

export type BrandFeature = {
  title: string;
  description: string;
};

export type BrandDefinition = {
  slug: string;
  name: string;
  company: string;
  country: string;
  tag: string;
  partnershipRole?: string;
  accent: string;
  accentSoft: string;
  category: string;
  summary: string;
  heroHeading: string[];
  heroDescription: string;
  aboutHeading: string;
  about: string[];
  categoriesHeading: string;
  categories: BrandCategory[];
  whyHeading: string;
  features: BrandFeature[];
  applicationsHeading: string;
  applications: string[];
  applicationImage: string;
  ctaHeading: string;
  ctaDescription: string;
  productLabel: string;
  productImage: string;
  logo: string;
};

export const brands: BrandDefinition[] = [
  {
    slug: 'iko',
    name: 'IKO',
    company: 'Nippon Thompson',
    country: 'Japan',
    tag: 'IKO – JAPAN',
    partnershipRole: 'KHS Innovation & Engineering LLP · Star Distributor of IKO',
    accent: '#d84d4d',
    accentSoft: 'rgba(216, 77, 77, 0.16)',
    logo: '/assets/brands/iko-logo.webp',
    category: 'Needle roller bearings, cam followers, roller followers, linear motion guides and C-Lube self-lubricating technology',
    summary: 'KHS Innovation & Engineering LLP is a Star Distributor of IKO — Japanese needle roller bearings and linear motion technology.',
    heroHeading: ['IKO', 'Japan.'],
    heroDescription: 'Established in 1950, Nippon Thompson (IKO) is a Japanese pioneer in needle roller bearings and precision linear motion technology. As a Star Distributor of IKO, KHS Innovation & Engineering LLP brings advanced Japanese bearing and linear motion technology to Indian industries.',
    aboutHeading: 'IKO – Japan · Star Distributor',
    about: [
      'Established in 1950, Nippon Thompson, known globally under the IKO brand, is a Japanese pioneer in needle roller bearings and precision linear motion technology. IKO is recognised for its innovative engineering, compact product designs, high load-bearing capacity and exceptional precision.',
      'As a Star Distributor of IKO, KHS Innovation & Engineering LLP brings advanced Japanese bearing and linear motion technology to Indian industries.',
      'Speciality: Needle roller bearings, cam followers, roller followers, linear motion guides and C-Lube self-lubricating technology.'
    ],
    categoriesHeading: 'IKO product categories',
    categories: [
      { name: 'Needle roller bearings', description: 'Compact rolling solutions for applications with limited radial space.', image: '/assets/products/iko/iko-machined-needle-roller-bearing.webp' },
      { name: 'Cam & roller followers', description: 'Track-running components for controlled linear or oscillating motion.', image: '/assets/products/iko/iko-cam-follower-stud.webp' },
      { name: 'Spherical plain bearings', description: 'Articulating bearing solutions for alignment and oscillating movement.', image: '/assets/products/iko/iko-spherical-bushing.webp' },
      { name: 'Linear motion bearings', description: 'Guided movement components for precise machine travel.', image: '/assets/products/iko/iko-linear-bushing.webp' },
      { name: 'Rod end bearings', description: 'Compact joint components for linkages and adjustable mechanisms.', image: '/assets/products/iko/iko-rod-end-bearings.webp' },
      { name: 'Cylindrical roller bearings', description: 'Radial load support for demanding industrial assemblies.', image: '/assets/products/iko/iko-thrust-roller-bearing.webp' }
    ],
    whyHeading: 'Why IKO?',
    features: [
      { title: 'High-precision engineering', description: 'Precision-focused components for demanding motion applications.' },
      { title: 'Compact design', description: 'Bearing and motion solutions designed for space-conscious machinery.' },
      { title: 'High load capability', description: 'Solutions designed for demanding industrial loads depending on product series.' },
      { title: 'Smooth motion', description: 'Products for controlled rotary and linear movement.' },
      { title: 'Long service life', description: 'Engineered for dependable operation when correctly selected and maintained.' },
      { title: 'Industrial application range', description: 'Suitable product families for automation, machinery and precision equipment.' }
    ],
    applicationsHeading: 'IKO applications',
    applications: ['Automation', 'Robotics', 'Machine tools', 'Packaging machinery', 'Semiconductor equipment', 'Medical equipment', 'Printing machinery', 'Precision machinery'],
    applicationImage: '/assets/products/iko/iko-linear-guideway-rails.webp',
    ctaHeading: 'Looking for an IKO product or series?',
    ctaDescription: 'Send us the IKO part number or your application requirement and our team can help you identify the appropriate product or series.',
    productLabel: 'Needle roller / linear motion',
    productImage: '/assets/products/iko/iko-combined-needle-roller-bearing.webp'
  },
  {
    slug: 'won',
    name: 'WON ST',
    company: 'WON Linear Motion',
    country: 'South Korea',
    tag: 'WON – SOUTH KOREA',
    partnershipRole: 'KHS Innovation & Engineering LLP · Star Distributor of WON',
    accent: '#4c9fd7',
    accentSoft: 'rgba(76, 159, 215, 0.16)',
    logo: '/assets/brands/won-logo.webp',
    category: 'Linear guides, super linear bushings, ball splines, ball screws and crossed roller bearings',
    summary: 'KHS Innovation & Engineering LLP is a Star Distributor of WON — high-precision South Korean linear and rotary motion technology.',
    heroHeading: ['WON ST', 'South Korea.'],
    heroDescription: 'WON ST is a leading South Korean manufacturer specialising in high-precision linear and rotary motion technology. As a Star Distributor of WON, KHS Innovation & Engineering LLP offers advanced linear motion solutions for diverse industrial requirements.',
    aboutHeading: 'WON – South Korea · Star Distributor',
    about: [
      'WON ST is a leading South Korean manufacturer specialising in high-precision linear and rotary motion technology. Its products are engineered to deliver smooth movement, high rigidity, positioning accuracy and operational reliability across industrial automation and precision machinery.',
      'As a Star Distributor of WON, KHS Innovation & Engineering LLP offers advanced linear motion solutions for diverse industrial requirements.',
      'Speciality: Linear guides, super linear bushings, ball splines, ball screws and crossed roller bearings.'
    ],
    categoriesHeading: 'WON product categories',
    categories: [
      { name: 'Super ball bush', description: 'Recirculating ball bushing assemblies for guided linear travel.', image: '/assets/products/won/won-super-ball-bushing.webp' },
      { name: 'Linear motion shafts', description: 'Precision shafts designed to work with linear bearing systems.', image: '/assets/products/linear-motion-shaft.webp' },
      { name: 'Slide units', description: 'Ready-to-integrate units for compact guided movement.', image: '/assets/products/dual-shaft-guide.webp' },
      { name: 'Cross roller guideways', description: 'Rigid guidance for accurate positioning and controlled travel.', image: '/assets/products/won/won-cross-roller-guides.webp' },
      { name: 'Linear ball bushings', description: 'Low-friction linear supports for automation equipment.', image: '/assets/products/won/won-lm-series-bushing.webp' },
      { name: 'TR guide ways', description: 'Guided motion components for precision machinery assemblies.', image: '/assets/products/linear-motion-shaft-with-support.webp' },
      { name: 'Compact ball splines', description: 'Linear and rotary motion capability in a compact profile.', image: '/assets/products/won/won-ball-spline.webp' },
      { name: 'Housing type ball bushings', description: 'Housed linear bearings for simplified machine integration.', image: '/assets/products/won/won-lm-series-bushing.webp' }
    ],
    whyHeading: 'Why WON?',
    features: [
      { title: 'High-precision linear motion', description: 'Components developed for controlled and repeatable machine travel.' },
      { title: 'Smooth movement', description: 'Guidance solutions for consistent linear operation.' },
      { title: 'High rigidity', description: 'Product families suited to applications where stiffness is important.' },
      { title: 'Low friction', description: 'Rolling-element guidance designed to support efficient movement.' },
      { title: 'Long service life', description: 'Dependable operation when the component is correctly selected and maintained.' },
      { title: 'Automation-ready solutions', description: 'Linear motion formats suited to automation and precision machinery.' }
    ],
    applicationsHeading: 'WON applications',
    applications: ['Automation', 'Robotics', 'Machine tools', 'Packaging machinery', 'Semiconductor equipment', 'Electronics manufacturing', 'Medical equipment', 'Precision machinery'],
    applicationImage: '/assets/products/won/won-cross-roller-guides.webp',
    ctaHeading: 'Looking for a WON product or series?',
    ctaDescription: 'Send us the WON part number, shaft size or application requirement and our team can help identify the appropriate product or series.',
    productLabel: 'Linear motion guide',
    productImage: '/assets/products/won/won-super-ball-bushing.webp'
  },
  {
    slug: 'stieber',
    name: 'STIEBER',
    company: 'Stieber Clutch',
    country: 'Germany',
    tag: 'STIEBER – GERMANY',
    partnershipRole: 'KHS Innovation & Engineering LLP · Sole Distributor in India',
    accent: '#4fae8b',
    accentSoft: 'rgba(79, 174, 139, 0.16)',
    logo: '/assets/brands/stieber-logo.webp',
    category: 'Freewheels, sprag clutches, overrunning clutches and backstops',
    summary: 'KHS Innovation & Engineering LLP is the Sole Distributor of STIEBER in India — German freewheels, overrunning clutches and backstops.',
    heroHeading: ['STIEBER', 'Germany.'],
    heroDescription: 'Established in 1937, STIEBER (Regal Rexnord Group) is a globally recognised German manufacturer specialising in freewheels, overrunning clutches and backstops. KHS Innovation & Engineering LLP is the sole distributor of STIEBER in India.',
    aboutHeading: 'STIEBER – Germany · Sole Distributor in India',
    about: [
      'Established in 1937, STIEBER is a globally recognised German manufacturer specialising in freewheels, overrunning clutches and backstops. Part of the Regal Rexnord Group, STIEBER is renowned for its advanced engineering, reliable torque transmission and reverse rotation prevention solutions.',
      'KHS Innovation & Engineering LLP is the sole distributor of STIEBER in India, providing specialised products, technical expertise and application-specific solutions to Indian industries.',
      'Speciality: Freewheels, sprag clutches, overrunning clutches and backstops.'
    ],
    categoriesHeading: 'STIEBER product series',
    categories: [
      { name: 'ASNU series', description: 'Overrunning clutch solutions for controlled one-way torque transmission.', image: '/assets/products/stieber/stieber-asnu-series.webp' },
      { name: 'AS series', description: 'Freewheel components for industrial drive and indexing applications.', image: '/assets/products/stieber/stieber-as-series.webp' },
      { name: 'CSK series', description: 'Compact clutch formats for integrated machine arrangements.', image: '/assets/products/stieber/stieber-csk-series.webp' },
      { name: 'CSK P series', description: 'Protected freewheel configurations for selected drive applications.', image: '/assets/products/stieber/stieber-csk-series.webp' },
      { name: 'CSK PP series', description: 'Sealed options for applications requiring additional protection.', image: '/assets/products/stieber/stieber-csk-series.webp' },
      { name: 'DC series', description: 'Industrial clutch solutions for demanding torque transmission requirements.', image: '/assets/products/permaglide-dry-bush.webp' }
    ],
    whyHeading: 'Why STIEBER?',
    features: [
      { title: 'German engineering', description: 'Engineering heritage focused on dependable industrial drive components.' },
      { title: 'Reliable torque transmission', description: 'Freewheel and clutch solutions for controlled drive behavior.' },
      { title: 'High load and torque capability', description: 'Performance depends on the selected series and application conditions.' },
      { title: 'Long service life', description: 'Designed for dependable operation when correctly specified and maintained.' },
      { title: 'Robust industrial construction', description: 'Product families built around demanding drive-system requirements.' },
      { title: 'Demanding drive systems', description: 'Suitable solutions for selected conveyors, gearboxes and industrial drives.' }
    ],
    applicationsHeading: 'STIEBER applications',
    applications: ['Conveyors', 'Gearboxes', 'Industrial drives', 'Material handling', 'Mining equipment', 'Packaging machinery', 'Machine tools', 'Fans & blowers', 'Heavy machinery', 'Automation systems'],
    applicationImage: '/assets/products/stieber/stieber-as-series.webp',
    ctaHeading: 'Looking for a STIEBER product or series?',
    ctaDescription: 'Send us the Stieber part number, torque requirement or application details and our team can help identify the appropriate product or series.',
    productLabel: 'Freewheel / clutch',
    productImage: '/assets/products/stieber/stieber-asnu-series.webp'
  },
  {
    slug: 'tpi',
    name: 'TPI',
    company: 'Tung Pei Industrial Co., Ltd.',
    country: 'Taiwan',
    tag: 'TPI – TAIWAN',
    partnershipRole: 'KHS Innovation & Engineering LLP · Precision Bearing Technology',
    accent: '#2B8FD4',
    accentSoft: 'rgba(43, 143, 212, 0.16)',
    logo: '/assets/brands/tpi-logo.webp',
    category: 'Deep groove ball bearings, angular contact ball bearings, precision spindle bearings and ball screw support bearings',
    summary: 'KHS Innovation & Engineering LLP offers TPI products through its established group network — Precision Bearing Technology from Taiwan.',
    heroHeading: ['TPI', 'Taiwan.'],
    heroDescription: 'Established in 1966, Tung Pei Industrial (TPI) is a renowned Taiwanese bearing manufacturer with a history of technical collaboration with Japan\'s NTN Corporation. KHS Innovation & Engineering LLP offers TPI products through its established group network.',
    aboutHeading: 'TPI – Taiwan · Precision Bearing Technology',
    about: [
      "Established in 1966, Tung Pei Industrial (TPI) is a renowned Taiwanese bearing manufacturer with a history of technical collaboration with Japan's NTN Corporation. TPI is recognised for its precision engineering, advanced manufacturing capabilities and high-performance bearing solutions for demanding industrial applications.",
      'KHS Innovation & Engineering LLP offers TPI products through its established group network, complementing its comprehensive bearing portfolio.',
      'Speciality: Deep groove ball bearings, angular contact ball bearings, precision spindle bearings and ball screw support bearings.'
    ],
    categoriesHeading: 'TPI product categories',
    categories: [
      { name: 'Deep groove ball bearings', description: 'Versatile rolling bearings supporting radial and light axial loads at high speeds.', image: '/assets/products/deep-groove-ball-bearing.webp' },
      { name: 'Miniature ball bearings', description: 'Compact precision bearings for small motors, instruments, and precision drives.', image: '/assets/products/deep-groove-ball-bearing.webp' },
      { name: 'Shielded & sealed bearings', description: 'Pre-lubricated bearings with rubber seals or steel shields for maintenance-free life.', image: '/assets/products/deep-groove-ball-bearing.webp' },
      { name: 'Angular contact bearings', description: 'Combined radial and axial load capacity for high-speed machine spindles.', image: '/assets/products/precision-angular-contact-bearing.webp' },
      { name: 'Self-aligning ball bearings', description: 'Accommodates shaft deflection and mounting misalignments smoothly.', image: '/assets/products/self-aligning-ball-bearing.webp' },
      { name: 'EMQ electric motor bearings', description: 'Specially tested for whisper-quiet vibration levels and motor reliability.', image: '/assets/products/deep-groove-ball-bearing.webp' }
    ],
    whyHeading: 'Why TPI?',
    features: [
      { title: 'Ultra-low vibration & noise', description: 'Electric Motor Quality (EMQ) tested for quiet, smooth running.' },
      { title: 'High-speed rotational capability', description: 'Precision-ground raceways support demanding high-RPM duties.' },
      { title: 'Premium vacuum-degassed steel', description: 'High purity steel composition ensures extended fatigue life.' },
      { title: 'Advanced sealing options', description: 'Non-contact, contact, and labyrinth seal configurations.' },
      { title: 'Pre-lubricated maintenance-free', description: 'Factory greased with high-performance synthetic lubricants.' },
      { title: 'Global automotive quality', description: 'Manufactured under stringent IATF 16949 and ISO 9001 standards.' }
    ],
    applicationsHeading: 'TPI applications',
    applications: ['Electric Motors', 'Automotive Alternators & Starters', 'Motorcycles & Two-Wheelers', 'Industrial Fans & Blowers', 'Power Tools', 'Pumps & Compressors', 'Home Appliances', 'Agricultural Equipment'],
    applicationImage: '/assets/products/tpi/tpi-deep-groove-ball-bearing.webp',
    ctaHeading: 'Looking for a TPI bearing specification?',
    ctaDescription: 'Send us the TPI part number or dimensional requirement (bore, OD, width) and our technical team will quote competitive prices with prompt delivery.',
    productLabel: 'Deep groove ball bearing',
    productImage: '/assets/products/tpi/tpi-deep-groove-ball-bearing.webp'
  },
  {
    slug: 'hiwin',
    name: 'HIWIN',
    company: 'HIWIN Technologies Corp.',
    country: 'Taiwan',
    tag: 'HIWIN – TAIWAN',
    partnershipRole: 'KHS Innovation & Engineering LLP · Advanced Motion Control Technology',
    accent: '#009E44',
    accentSoft: 'rgba(0, 158, 68, 0.16)',
    logo: '/assets/brands/hiwin-logo.webp',
    category: 'Linear guideways, ball screws, linear actuators and precision motion control systems',
    summary: 'KHS Innovation & Engineering LLP complements its linear motion portfolio with HIWIN products through its established group network.',
    heroHeading: ['HIWIN', 'Taiwan.'],
    heroDescription: 'Established in 1989, HIWIN is a globally recognised manufacturer of precision linear motion and motion control solutions. KHS Innovation & Engineering LLP complements its linear motion portfolio with HIWIN products through its established group network.',
    aboutHeading: 'HIWIN – Taiwan · Advanced Motion Control Technology',
    about: [
      'Established in 1989, HIWIN is a globally recognised manufacturer of precision linear motion and motion control solutions. Its advanced engineering and innovative technologies support industrial automation, CNC machinery, robotics and high-precision manufacturing applications worldwide.',
      'KHS Innovation & Engineering LLP complements its linear motion portfolio with HIWIN products through its established group network.',
      'Speciality: Linear guideways, ball screws, linear actuators and precision motion control systems.'
    ],
    categoriesHeading: 'HIWIN product categories',
    categories: [
      { name: 'Heavy load linear guides (HG)', description: 'Four-row circular-arc groove design with high rigidity and high load ratings.', image: '/assets/products/dual-shaft-guide.webp' },
      { name: 'Low profile linear guides (EG)', description: 'Compact low assembly height for space-constrained automated machinery.', image: '/assets/products/dual-shaft-guide.webp' },
      { name: 'Miniature linear guides (MG)', description: 'Compact Gothic-arch contact linear rails for medical and semiconductor equipment.', image: '/assets/products/dual-shaft-guide.webp' },
      { name: 'Precision ground ballscrews', description: 'High-lead ground ballscrews for high-speed, high-precision positioning.', image: '/assets/products/linear-motion-shaft.webp' },
      { name: 'Rolled ballscrews', description: 'Cost-effective high-efficiency ballscrew assemblies for general automation.', image: '/assets/products/linear-motion-shaft.webp' },
      { name: 'Linear motion blocks & carriages', description: 'Interchangeable block designs with flange and square block formats.', image: '/assets/products/linear-motion-bearing.webp' }
    ],
    whyHeading: 'Why HIWIN?',
    features: [
      { title: 'Equal four-directional load ratings', description: 'Engineered to withstand loads from radial, reverse-radial and lateral directions.' },
      { title: 'Self-aligning capability', description: 'Absorbs installation error smoothly even with slight surface irregularities.' },
      { title: 'High positioning accuracy', description: 'Rolling motion friction coefficient is only 1/50th of conventional sliding guides.' },
      { title: 'Interchangeable rails and blocks', description: 'Enables quick replacement and convenient modular field assembly.' },
      { title: 'SynchMotion quiet technology', description: 'Ball separator design dampens noise and retains grease lubrication.' },
      { title: 'Extensive global stock', description: 'Widely specified across leading machine tool builders worldwide.' }
    ],
    applicationsHeading: 'HIWIN applications',
    applications: ['CNC Machine Tools', 'Industrial Automation', 'Semiconductor Assembly', 'Robotics & Pick-and-Place', 'Packaging Machinery', 'Medical Equipment', 'Laser Cutting Machines', '3D Printing'],
    applicationImage: '/assets/products/hiwin/hiwin-linear-guideway.webp',
    ctaHeading: 'Need HIWIN rails, blocks, or ballscrews?',
    ctaDescription: 'Share your HIWIN block/rail model (e.g., HGH, HGW, EGH, MGN) or travel stroke length and our team will provide prompt pricing and availability.',
    productLabel: 'Linear guideway & block',
    productImage: '/assets/products/hiwin/hiwin-linear-guideway.webp'
  }
];

export const getBrand = (slug?: string) => brands.find((brand) => brand.slug === slug);
