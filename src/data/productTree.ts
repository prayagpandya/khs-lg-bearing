import { bearingImages } from './catalogues';

export interface TreeProduct {
  id: string;
  name: string;
  code: string;
  brand?: string;
  categoryId: string;
  categoryName: string;
  subcategoryId: string;
  subcategoryName: string;
  short: string;
  description: string;
  motion: string;
  applications: string[];
  features: string[];
  series: string[];
  image: string;
  pdfUrl: string | null;
  pdfFileName: string | null;
  pdfTitle: string | null;
  qualityStandard?: string;
  availability?: string;
}

export interface TreeSubcategory {
  id: string;
  name: string;
  code?: string;
  description: string;
  products: TreeProduct[];
}

export interface TreeCategory {
  id: string;
  name: string;
  code: string;
  description: string;
  subcategories: TreeSubcategory[];
}

export const PRODUCT_CATEGORIES_TREE: TreeCategory[] = [
  {
    id: 'ball-bearings',
    name: 'Ball Bearings',
    code: '01',
    description:
      'Deep groove, miniature, angular contact, self-aligning, and thrust ball bearings for smooth, low-friction industrial motion.',
    subcategories: [
      {
        id: 'ball-bearings-sub',
        name: 'Ball Bearings',
        description:
          'Deep groove, miniature, angular contact, self-aligning and thrust ball bearings for smooth, low-friction operation.',
        products: [
          {
            id: 'deep-groove-ball-bearings',
            name: 'Deep Groove Ball Bearings',
            code: 'DGBB',
            categoryId: 'ball-bearings',
            categoryName: 'Ball Bearings',
            subcategoryId: 'ball-bearings-sub',
            subcategoryName: 'Ball Bearings',
            short: 'The most widely used bearing type in motion systems.',
            description:
              'Deep groove ball bearings are the most widely used bearing type, running quietly at speed while handling radial and moderate axial loads. Supplied in open and sealed executions.',
            motion: 'High Speed Rotation',
            applications: [
              'Electric motors',
              'Automobile alternators & gearboxes',
              'Pumps & compressors'
            ],
            features: [
              'Radial and moderate axial load capacity',
              'Low friction torque and quiet running',
              'Available with ZZ/2RS rubber seals'
            ],
            series: [
              '62 series',
              '60 series',
              '63 series',
              '68 series (thin section)',
              '69 series (thin section)',
              '619 series',
              '160 series',
              '618 series',
              '64 series',
              '622 series (wide)',
              '42 (double row)',
              '67 / 618 / 619 thin section & 63800',
              '69100',
              '623 series (wide)',
              '60/.. & 62/.. (special bore)',
              'Special sizes',
              '43 (double row)',
              '630 series (wide)',
              '161 series',
              'RLS (inch)',
              '620 series (wide)'
            ],
            image: bearingImages['deep-groove-ball-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1hoytD11IgAScSTfV8NqDpn2gr14SJDXG/view?usp=sharing',
            pdfFileName: '10. Deep Groove Ball Bearing_V7_1.pdf',
            pdfTitle: 'KHS-LG Deep Groove Ball Bearings Technical Catalogue'
          },
          {
            id: 'miniature-ball-bearings',
            name: 'Miniature Ball Bearings',
            code: 'MBB',
            categoryId: 'ball-bearings',
            categoryName: 'Ball Bearings',
            subcategoryId: 'ball-bearings-sub',
            subcategoryName: 'Ball Bearings',
            short: 'Small envelope, ultra-precision motion.',
            description:
              'Miniature ball bearings deliver precise motion inside compact assemblies where space is limited, supporting instrumentation, miniature motors, optical drives and dental tools.',
            motion: 'Micro Precision',
            applications: [
              'Instrumentation & encoders',
              'Miniature electric motors',
              'Robotics & automation'
            ],
            features: [
              'Compact envelope with bore down to 1mm',
              'High rotational precision (ABEC 5/7)',
              'Stainless steel and chrome steel options'
            ],
            series: [
              '60 (miniature)',
              '62 (miniature)',
              '63 (miniature)',
              '68 (miniature)',
              'R',
              '61 (miniature)',
              '69 (miniature)',
              'MR',
              'F68',
              'F69',
              '67 (miniature)',
              'F60',
              'F67',
              '12x / EL inch miniature',
              'F62',
              'FL flanged',
              'FR',
              'F63'
            ],
            image: bearingImages['miniature-ball-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1hoytD11IgAScSTfV8NqDpn2gr14SJDXG/view?usp=sharing',
            pdfFileName: '10. Deep Groove Ball Bearing_V7_1.pdf',
            pdfTitle: 'KHS-LG Miniature & Deep Groove Ball Bearings Catalogue'
          },
          {
            id: 'precision-angular-contact-bearings',
            name: 'Angular Contact Ball Bearings',
            code: 'ACBB',
            categoryId: 'ball-bearings',
            categoryName: 'Ball Bearings',
            subcategoryId: 'ball-bearings-sub',
            subcategoryName: 'Ball Bearings',
            short: 'High-speed precision support for combined loads.',
            description:
              'Angular contact ball bearings carry combined radial and heavy unidirectional axial loads with contact angles optimized for high-speed machine tool spindles and ball screw support drives.',
            motion: 'High-Speed Combined',
            applications: [
              'CNC machine tool spindles',
              'Centrifugal pumps',
              'High-speed gear drives'
            ],
            features: [
              '15°, 25°, and 40° contact angles',
              'Universal matching in DB, DF, DT arrangements',
              'Phenolic resin or machined brass cages'
            ],
            series: [
              '70, 72, 73, 78 series (single row)',
              '32, 33, 52, 53, DAC (double row)',
              'TAC (ball screw support bearings)'
            ],
            image: bearingImages['precision-angular-contact-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1S9LSF3mcw-hVhakGM-nm2PF6twv6evJ7/view?usp=sharing',
            pdfFileName: 'Angular Contact Ball Bearing_V7.pdf',
            pdfTitle: 'KHS-LG Angular Contact Ball Bearings Catalogue'
          },
          {
            id: 'self-aligning-ball-bearings',
            name: 'Self-Aligning Ball Bearings',
            code: 'SABB',
            categoryId: 'ball-bearings',
            categoryName: 'Ball Bearings',
            subcategoryId: 'ball-bearings-sub',
            subcategoryName: 'Ball Bearings',
            short: 'Compensate for shaft deflection and mounting error.',
            description:
              'Two rows of balls running in a common spherical outer raceway allow self-alignment, accommodating shaft deflection and misalignment without increasing stress.',
            motion: 'Self-Aligning',
            applications: [
              'Agricultural machinery',
              'Long drive shafts',
              'Textile spinning frames'
            ],
            features: [
              'Automatic alignment compensation up to 3°',
              'Lowest friction of all rolling bearings',
              'Available with cylindrical or tapered bores'
            ],
            series: [
              '12 series',
              '22 series',
              '13 series',
              '23 series',
              '112 (extended inner ring)'
            ],
            image: bearingImages['self-aligning-ball-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1fn4cNetmIGzMhX2O-VAdrp5Zau_dZa49/view?usp=sharing',
            pdfFileName: 'Self-aligning Ball Bearing_V3.pdf',
            pdfTitle: 'KHS-LG Self-Aligning Ball Bearings Catalogue'
          },
          {
            id: 'thrust-ball-bearings',
            name: 'Thrust Ball Bearings',
            code: 'TBB',
            categoryId: 'ball-bearings',
            categoryName: 'Ball Bearings',
            subcategoryId: 'ball-bearings-sub',
            subcategoryName: 'Ball Bearings',
            short: 'Dedicated unidirectional axial load support.',
            description:
              'Designed exclusively to accommodate axial loads at moderate speeds. Available in single-direction and double-direction configurations with flat or spherical seating washers.',
            motion: 'Axial Thrust',
            applications: [
              'Crane hooks & jacks',
              'Vertical centrifuge drives',
              'Automotive steering pivots'
            ],
            features: [
              'Separable shaft and housing washers',
              'Heavy axial load rating',
              'Single and double direction executions'
            ],
            series: ['511', '512', '513', '514', '522', '521', '534'],
            image: bearingImages['thrust-ball-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1WAQKT69sj6tDY12vXLj4rn1dfzDXorDw/view?usp=sharing',
            pdfFileName: '11 Thurst Ball Bearing.pdf',
            pdfTitle: 'KHS-LG Thrust Ball Bearings Technical Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'roller-bearings',
    name: 'Roller Bearings',
    code: '02',
    description:
      'Taper, spherical, cylindrical, and roller thrust bearings engineered for heavy radial, shock, and axial forces.',
    subcategories: [
      {
        id: 'roller-bearings-sub',
        name: 'Roller Bearings',
        description:
          'Taper, spherical and cylindrical roller bearings engineered for heavy radial, shock and axial forces.',
        products: [
          {
            id: 'taper-roller-bearings',
            name: 'Taper Roller Bearings',
            code: 'TRB',
            categoryId: 'roller-bearings',
            categoryName: 'Roller Bearings',
            subcategoryId: 'roller-bearings-sub',
            subcategoryName: 'Roller Bearings',
            short: 'Combined radial and axial loads in one robust geometry.',
            description:
              'Taper roller bearings use tapered rollers running on conical raceways to carry combined radial and thrust loads. A core solution for automotive wheel hubs, differentials, and industrial gearboxes.',
            motion: 'Combined Heavy Load',
            applications: [
              'Automobile wheel hubs & axles',
              'Heavy industrial gearboxes',
              'Mining machinery'
            ],
            features: [
              'Separable cone and cup design',
              'Carries heavy simultaneous radial & thrust loads',
              'Available in metric and inch sizes'
            ],
            series: [
              '320 series',
              '322 series',
              '302 series',
              '303 series',
              '330 series',
              '331 series',
              '329 series',
              '332 series',
              '313 series',
              '323 series',
              'Inch (cone / cup)'
            ],
            image: bearingImages['taper-roller-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/17jS8fVNbbfaFIx7wLd1mO0N9Yx3wk-Ce/view?usp=sharing',
            pdfFileName: 'TRB_V4.pdf',
            pdfTitle: 'KHS-LG Taper Roller Bearings Technical Catalogue'
          },
          {
            id: 'spherical-roller-bearings',
            name: 'Spherical Roller Bearings',
            code: 'SRB',
            categoryId: 'roller-bearings',
            categoryName: 'Roller Bearings',
            subcategoryId: 'roller-bearings-sub',
            subcategoryName: 'Roller Bearings',
            short: 'Self-aligning heavy-duty motion under harsh conditions.',
            description:
              'Spherical roller bearings accommodate heavy radial and axial loads with inherent self-alignment, forgiving severe shaft deflection and housing misalignment in steel mills, cement plants, and vibratory screens.',
            motion: 'Self-Aligning Heavy Load',
            applications: [
              'Cement kilns & ball mills',
              'Steel rolling mills & continuous casters',
              'Vibrating screens & crushers'
            ],
            features: [
              'Inherent self-alignment up to 2°',
              'High dynamic load rating for shock environments',
              'Available with brass (MB) or pressed steel (CC) cages'
            ],
            series: [
              '222 series',
              '223 series',
              '230 series',
              '232 series',
              '231 series',
              '240 series',
              '213 series',
              '241 series'
            ],
            image: bearingImages['spherical-roller-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/10QIf-QatdL28s90RiswOqehk4GpCGtna/view?usp=sharing',
            pdfFileName: 'SRB_V3.pdf',
            pdfTitle: 'KHS-LG Spherical Roller Bearings Technical Catalogue'
          },
          {
            id: 'cylindrical-roller-bearings',
            name: 'Cylindrical Roller Bearings',
            code: 'CRB',
            categoryId: 'roller-bearings',
            categoryName: 'Roller Bearings',
            subcategoryId: 'roller-bearings-sub',
            subcategoryName: 'Roller Bearings',
            short: 'High radial capacity through line contact.',
            description:
              'Featuring modified line contact between cylindrical rollers and raceways, these bearings provide maximum radial capacity and high-speed capability in electric motors and gear transmissions.',
            motion: 'Heavy Radial',
            applications: [
              'Heavy electric traction motors',
              'Industrial power transmissions',
              'Machine tool drives'
            ],
            features: [
              'Line contact for extreme radial capacity',
              'Accommodates axial shaft expansion in NU/N types',
              'High rigidity under dynamic load'
            ],
            series: [
              'NU, NJ, N, NUP, NCL, RN (10, 2, 22, 23, 29, 3, 30, 33, 4 series)',
              'NN, NNF, SL01, SL04, SL18 (double row / full complement)'
            ],
            image: bearingImages['cylindrical-roller-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/19ONQ5qq-HcOjY2T0rZxWWCmMoKknELE2/view?usp=sharing',
            pdfFileName: 'CRB_V7.pdf',
            pdfTitle: 'KHS-LG Cylindrical Roller Bearings Technical Catalogue'
          },
          {
            id: 'cylindrical-roller-thrust-bearings',
            name: 'Cylindrical Roller Thrust Bearings',
            code: 'CRTB',
            categoryId: 'roller-bearings',
            categoryName: 'Roller Bearings',
            subcategoryId: 'roller-bearings-sub',
            subcategoryName: 'Roller Bearings',
            short: 'High axial load carrying capacity with high rigidity.',
            description:
              'Comprising cylindrical roller cage assemblies and shaft/housing washers, designed for assemblies with heavy one-directional axial forces and minimal axial envelope space.',
            motion: 'Heavy Axial Thrust',
            applications: [
              'Extruder gearboxes',
              'Drilling rigs',
              'Oil & gas swivel heads'
            ],
            features: [
              'Exceptional axial rigidity',
              'Compact axial footprint',
              'Precision machined cages'
            ],
            series: [
              '811 (complete bearing, cage & roller assembly, shaft & housing washer)',
              '812 (complete bearing, cage & roller assembly, shaft & housing washer)'
            ],
            image: bearingImages['cylindrical-roller-thrust-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1wxUPyB9dqmJ8PQAEICGHj5sk7ZkCs8rm/view?usp=sharing',
            pdfFileName: 'Cylindrical Roller Thrust Bearing_V6.pdf',
            pdfTitle: 'KHS-LG Cylindrical Roller Thrust Bearings Catalogue'
          },
          {
            id: 'spherical-roller-thrust-bearings',
            name: 'Spherical Roller Thrust Bearings',
            code: 'SRTB',
            categoryId: 'roller-bearings',
            categoryName: 'Roller Bearings',
            subcategoryId: 'roller-bearings-sub',
            subcategoryName: 'Roller Bearings',
            short: 'Heavy axial load with self-aligning capability.',
            description:
              'Barrel-shaped rollers inclined relative to the bearing axis allow these bearings to support very high axial loads alongside moderate simultaneous radial loads, accommodating shaft deflection.',
            motion: 'Heavy Axial & Radial',
            applications: [
              'Hydroelectric generators',
              'Marine thrusters',
              'Pulverizer mills'
            ],
            features: [
              'Self-aligning spherical raceway',
              'Simultaneous heavy axial and radial load capacity',
              'Oil-lubricated high-reliability designs'
            ],
            series: ['293', '294'],
            image: bearingImages['spherical-roller-thrust-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/11315zprBTocPdC4hK8HzAAnM7P6oSMsi/view?usp=sharing',
            pdfFileName: 'Spherical Roller Thrust Bearing_V3.pdf',
            pdfTitle: 'KHS-LG Spherical Roller Thrust Bearings Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'needle-bearings',
    name: 'Needle Bearings',
    code: '03',
    description:
      'Ultra-compact high-capacity needle rollers, machined rings, thrust cages and flat needle roller assemblies.',
    subcategories: [
      {
        id: 'needle-bearings-sub',
        name: 'Needle Bearings',
        description:
          'Compact radial and thrust needle assemblies designed for minimal cross-section machine envelopes.',
        products: [
          {
            id: 'drawn-cup-needle-roller-bearings',
            name: 'Drawn Cup Needle Roller Bearings',
            code: 'DCNB',
            categoryId: 'needle-bearings',
            categoryName: 'Needle Bearings',
            subcategoryId: 'needle-bearings-sub',
            subcategoryName: 'Needle Bearings',
            short: 'Thin-walled pressed outer ring for economical compact mounting.',
            description:
              'Manufactured with deep-drawn thin-walled sheet steel outer rings, pressed into housing bores without needing axial location shoulders.',
            motion: 'Compact Cost-Effective Radial',
            applications: [
              'Automotive power steering',
              'Household appliances',
              'Small engine starters'
            ],
            features: [
              'Economical high-volume production design',
              'Press-fit installation without snap rings',
              'Available with open or closed end'
            ],
            series: ['HK', 'BA', 'BK', 'DL', 'BHA', 'JL', 'TA', 'BAM', 'B (inch)'],
            image: bearingImages['drawn-cup-needle-roller-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/18Nx72MlYM_ElnRkhPK_qo8bEhOJbkZUl/view?usp=sharing',
            pdfFileName: 'DRAWN CUP ROLLER CLUTCHES_V2.pdf',
            pdfTitle: 'KHS-LG Drawn Cup Needle Roller Bearings Catalogue'
          },
          {
            id: 'machined-type-needle-roller-bearings',
            name: 'Machined Needle Roller Bearings',
            code: 'MNRB',
            categoryId: 'needle-bearings',
            categoryName: 'Needle Bearings',
            subcategoryId: 'needle-bearings-sub',
            subcategoryName: 'Needle Bearings',
            short: 'High radial capacity in compact precision housings.',
            description:
              'Manufactured with high-rigidity machined outer rings and needle roller complements. Available with or without inner rings, combined needle-thrust units, and precision IR/LRT inner rings.',
            motion: 'Heavy Compact Radial',
            applications: [
              'Machine tool gearboxes',
              'Construction machinery drives',
              'Industrial printing cylinders'
            ],
            features: [
              'High dynamic load ratings',
              'Available with integral oil holes and grooves',
              'Available with combined thrust & inner ring options'
            ],
            series: [
              'NK, NKS, NKI, NKIS',
              'NA48, NA49, NA69, NA22',
              'RNA48, RNA49, RNA69',
              'BR, NAF, NJA, PNA, RPNA, TR',
              'Combined: NKX, NKXR, NKIA, NKIB, NX, NKRX, ZARN',
              'Inner rings: IR, LRT'
            ],
            image: bearingImages['machined-type-needle-roller-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1Hx3hJDXsRAidqsy8WdclZ21NLR2UF_fe/view?usp=sharing',
            pdfFileName: 'MACHINED NEEDLE ROLLER BEARINGS_V2.pdf',
            pdfTitle: 'KHS-LG Machined Needle Roller Bearings Catalogue'
          },
          {
            id: 'needle-roller-and-cage-assemblies',
            name: 'Needle Roller and Cage Assemblies',
            code: 'NRCA',
            categoryId: 'needle-bearings',
            categoryName: 'Needle Bearings',
            subcategoryId: 'needle-bearings-sub',
            subcategoryName: 'Needle Bearings',
            short: 'Low-section rolling elements for compact shaft arrangements.',
            description:
              'Comprising precision needle rollers retained in lightweight synthetic resin or steel cages. Utilizes the shaft and housing bore as raceways for minimum radial space and maximum load capacity.',
            motion: 'Minimal Cross-Section Radial',
            applications: [
              'Automobile connecting rods & gearboxes',
              'Motorcycle crankpins',
              'Compressors & textile spindles'
            ],
            features: [
              'Smallest radial section of all rolling bearings',
              'High rotational speed capability',
              'High load capacity in limited space'
            ],
            series: ['K'],
            image: bearingImages['needle-roller-and-cage-assemblies'],
            pdfUrl:
              'https://drive.google.com/file/d/1Hx3hJDXsRAidqsy8WdclZ21NLR2UF_fe/view?usp=sharing',
            pdfFileName: 'MACHINED NEEDLE ROLLER BEARINGS_V2.pdf',
            pdfTitle: 'KHS-LG Needle Roller Bearings Technical Catalogue'
          },
          {
            id: 'flat-roller-cages',
            name: 'Flat Needle Roller Cages',
            code: 'FNRC',
            categoryId: 'needle-bearings',
            categoryName: 'Needle Bearings',
            subcategoryId: 'needle-bearings-sub',
            subcategoryName: 'Needle Bearings',
            short: 'Precision flat needle roller guides for linear ways.',
            description:
              'Flat cage linear rolling elements used between precision machine slideways, delivering high accuracy and high load carrying capacity.',
            motion: 'Linear Slideway Guidance',
            applications: [
              'Machine tool ways',
              'Measuring equipment slides',
              'Press tool dies'
            ],
            features: [
              'High rigidity in flat profile',
              'Smooth travel without backlash',
              'Available in single and double row configurations'
            ],
            series: ['FF', 'FF..ZW (double row)'],
            image: bearingImages['flat-roller-cages'],
            pdfUrl:
              'https://drive.google.com/file/d/1NWrpNZ0kb8Py4LCy7p25nRZrVfEExmh9/view?usp=sharing',
            pdfFileName: 'FLAT NEEDLE ROLLER CAGES_V2.pdf',
            pdfTitle: 'KHS-LG Flat Needle Roller Cages Catalogue'
          },
          {
            id: 'thrust-needle-roller-bearings',
            name: 'Thrust Needle Roller Bearings & Washers',
            code: 'TNRB',
            categoryId: 'needle-bearings',
            categoryName: 'Needle Bearings',
            subcategoryId: 'needle-bearings-sub',
            subcategoryName: 'Needle Bearings',
            short: 'Compact axial-load support for constrained assemblies.',
            description:
              'Needle roller thrust assemblies and hardened raceway washers designed to fit in spaces no thicker than a conventional washer while supporting high axial thrust forces.',
            motion: 'High-Capacity Axial Thrust',
            applications: [
              'Automotive automatic transmissions',
              'Hydraulic pumps & motors',
              'Variable displacement actuators'
            ],
            features: [
              'Very compact axial section (from 2mm thickness)',
              'High axial rigidity',
              'Combined with AS/LS/NTA raceway washers'
            ],
            series: ['AXK', 'AS', 'LS', 'NTA'],
            image: bearingImages['thrust-needle-roller-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1rcdtDTlqXtHR1HjtPBR0kKhea2pqgYRD/view?usp=sharing',
            pdfFileName: 'Thrust needle roller bearings_V1 (1).pdf',
            pdfTitle: 'KHS-LG Thrust Needle Roller Bearings & Washers Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'track-rollers-cam-followers',
    name: 'Track Rollers & Cam Followers',
    code: '04',
    description:
      'Stud type cam followers and yoke type track rollers engineered for heavy track, cam lobe, and conveyor guide motion.',
    subcategories: [
      {
        id: 'track-rollers-cam-followers-sub',
        name: 'Track Rollers & Cam Followers',
        description:
          'Stud and yoke track rollers running on flat tracks, cam lobes, and conveyor guide rails.',
        products: [
          {
            id: 'stud-and-yoke-track-roller-bearings',
            name: 'Stud Type Track Rollers (Cam Followers)',
            code: 'STTR',
            categoryId: 'track-rollers-cam-followers',
            categoryName: 'Track Rollers & Cam Followers',
            subcategoryId: 'track-rollers-cam-followers-sub',
            subcategoryName: 'Track Rollers & Cam Followers',
            short: 'Track-running stud cam followers for cam, guide and conveyor motion.',
            description:
              'Featuring heavy-walled outer rings and integral threaded mounting studs designed to roll directly on steel tracks, cam mechanisms and conveyor guides.',
            motion: 'Track Guidance & Cam Motion',
            applications: [
              'Cam mechanisms & indexing units',
              'Pallet conveyor lines',
              'Packaging machine transfer arms'
            ],
            features: [
              'Thick-walled outer ring withstands track shock loads',
              'Crowned outer ring prevents edge loading',
              'Integral threaded stud for rapid cantilever mounting'
            ],
            series: ['CF', 'CFE', 'CFH', 'CCFH', 'CR', 'MCF', 'NUKR'],
            image: bearingImages['stud-and-yoke-track-roller-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1rrwTfk_XtuRC55CLDcnkArsmZKPa3SVC/view?usp=sharing',
            pdfFileName: 'Stud-yoke-type-track-roller-bearings_V4 (1).pdf',
            pdfTitle: 'KHS-LG Stud Type Track Rollers (Cam Followers) Catalogue'
          },
          {
            id: 'track-roller-bearings',
            name: 'Yoke Type Track Rollers',
            code: 'YTTR',
            categoryId: 'track-rollers-cam-followers',
            categoryName: 'Track Rollers & Cam Followers',
            subcategoryId: 'track-rollers-cam-followers-sub',
            subcategoryName: 'Track Rollers & Cam Followers',
            short: 'Yoke type roller followers for pin and clevis mounting.',
            description:
              'Non-stud roller followers designed to mount over support pins or shafts. Features heavy duty needle, cylindrical, or ball roller complements and lateral guide rings.',
            motion: 'Yoke Track Rolling',
            applications: [
              'Steel mill transfer cars',
              'Overhead crane guide rollers',
              'Conveyor chain guides'
            ],
            features: [
              'Yoke type pin mounting',
              'Withstands heavy radial and moment forces',
              'Available in needle, cylindrical, and ball roller types'
            ],
            series: [
              'NATV, NAST, RNAST, NUTR, NART, MCYR',
              'Ball type: LR, LFR'
            ],
            image: bearingImages['track-roller-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1Irk-v9HJeS4QwI8oZGMd1L5zmZtsgJMs/view?usp=sharing',
            pdfFileName: 'TRACK ROLLER BEARINGS_V2(1).pdf',
            pdfTitle: 'KHS-LG Yoke Type Track Rollers Technical Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'pillow-blocks-housings',
    name: 'Pillow Blocks & Housings',
    code: '05',
    description:
      'Cast iron, heavy-duty XLF, and thermoplastic mounted bearing units, insert bearings, and split/flanged housings.',
    subcategories: [
      {
        id: 'pillow-blocks-housings-sub',
        name: 'Pillow Blocks & Housings',
        description:
          'Mounted pillow block units, insert bearings, and cast/thermoplastic housings for reliable shaft support.',
        products: [
          {
            id: 'pillow-block-bearings',
            name: 'Pillow Block Bearings',
            code: 'PBB',
            categoryId: 'pillow-blocks-housings',
            categoryName: 'Pillow Blocks & Housings',
            subcategoryId: 'pillow-blocks-housings-sub',
            subcategoryName: 'Pillow Blocks & Housings',
            short: 'Mounted bearing units for dependable shaft support.',
            description:
              'Precision insert ball bearings pre-mounted in rigid cast iron, pressed steel, or ductile iron housings. Features self-aligning spherical seating and double-lip flingers.',
            motion: 'Mounted Shaft Support',
            applications: [
              'Agricultural conveyors & harvesting equipment',
              'Mining conveyor pulleys',
              'Food processing lines'
            ],
            features: [
              'Self-aligning spherical insert',
              'Set-screw, adapter sleeve, or eccentric locking collar',
              'Pre-lubricated with grease fitting'
            ],
            series: [
              'UCP, UCF, UCFL, UCT',
              'KFL / UFL miniature flange units',
              'UCFC, UCPA, UKP',
              'SBPFL pressed steel flange',
              'UCFB, UCPH, UKF, KP/UP',
              'BLF, SBPP, UCFA, NANFL',
              'SAFCT, SALF, UCECH, UCHA, UCHB',
              'UCTX heavy take-up, UKFC, YCJ'
            ],
            image: '/assets/products/heavy-duty-pillow-block-bearing.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1GP5PrTNCLKtPcC8dfLrTecLtBIsPESo7/view?usp=sharing',
            pdfFileName: 'Pillow-block-bearing_V1_CORRECTIONS_MARKED-2_compressed.pdf',
            pdfTitle: 'KHS-LG Pillow Block Bearings Catalogue'
          },
          {
            id: 'heavy-duty-pillow-block-bearings',
            name: 'XLF Heavy Duty Pillow Block Bearings',
            code: 'XLF',
            categoryId: 'pillow-blocks-housings',
            categoryName: 'Pillow Blocks & Housings',
            subcategoryId: 'pillow-blocks-housings-sub',
            subcategoryName: 'Pillow Blocks & Housings',
            short: 'XLF series heavy-duty mounted units for severe industrial loads.',
            description:
              'XLF heavy-duty pillow block and flanged bearing units engineered for high shock loads, heavy shaft forces, and harsh industrial environments.',
            motion: 'Heavy-Duty Shaft Support',
            applications: [
              'Quarry stone crushers',
              'Heavy conveyors & material handling',
              'Heavy industrial blowers'
            ],
            features: [
              'Reinforced XLF heavy-duty housing construction',
              'Heavy-duty UC insert with triple-lip sealing',
              'High static and dynamic load rating'
            ],
            series: [
              'XLF: UCP, UCF, UCFL, UCFC, UCT',
              'UC insert',
              'XLF housings'
            ],
            image: '/assets/products/heavy-duty-pillow-block-bearing.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1GP5PrTNCLKtPcC8dfLrTecLtBIsPESo7/view?usp=sharing',
            pdfFileName: 'Pillow-block-bearing_V1_CORRECTIONS_MARKED-2_compressed.pdf',
            pdfTitle: 'KHS-LG XLF Heavy Duty Pillow Block Bearings Catalogue'
          },
          {
            id: 'thermoplastic-body-pillow-block-bearings',
            name: 'Thermoplastic Body Pillow Block Bearings',
            code: 'TPBB',
            categoryId: 'pillow-blocks-housings',
            categoryName: 'Pillow Blocks & Housings',
            subcategoryId: 'pillow-blocks-housings-sub',
            subcategoryName: 'Pillow Blocks & Housings',
            short: 'Corrosion-proof thermoplastic housings for washdown & food lines.',
            description:
              'Lightweight, corrosion-resistant PBT thermoplastic housings fitted with stainless steel or chrome steel insert bearings for food processing, beverage, chemical, and washdown machinery.',
            motion: 'Corrosion-Resistant Mounted Support',
            applications: [
              'Food & beverage bottling lines',
              'Pharmaceutical packaging equipment',
              'Chemical & washdown conveyors'
            ],
            features: [
              'Washdown and chemical resistant thermoplastic body',
              'Smooth crevice-free hygienic housing profile',
              'Available in UCP pillow block and UCF flange units'
            ],
            series: ['UCF', 'UCP'],
            image: '/assets/products/heavy-duty-pillow-block-bearing.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1GP5PrTNCLKtPcC8dfLrTecLtBIsPESo7/view?usp=sharing',
            pdfFileName: 'Pillow-block-bearing_V1_CORRECTIONS_MARKED-2_compressed.pdf',
            pdfTitle: 'KHS-LG Thermoplastic Body Pillow Block Bearings Catalogue'
          },
          {
            id: 'insert-bearings',
            name: 'Insert Bearings',
            code: 'INS',
            categoryId: 'pillow-blocks-housings',
            categoryName: 'Pillow Blocks & Housings',
            subcategoryId: 'pillow-blocks-housings-sub',
            subcategoryName: 'Pillow Blocks & Housings',
            short: 'Spherical-OD insert ball bearings for mounted housings and ag machinery.',
            description:
              'Ready-to-mount spherical outer diameter insert ball bearings with set-screw, eccentric collar, or adapter sleeve locking, engineered for replacement in pillow blocks and agricultural equipment.',
            motion: 'Self-Aligning Insert Support',
            applications: [
              'Pillow block & flange unit replacements',
              'Agricultural harvesters & disc harrows',
              'Conveyor drive rollers'
            ],
            features: [
              'Spherical outer ring compensates for misalignment',
              'Set-screw, eccentric locking collar, or adapter sleeve',
              'Heavy-duty agricultural seal options'
            ],
            series: [
              'UC',
              'UK',
              'SA',
              'UCX',
              'SB',
              '17262 / 17263 series',
              'CS',
              'CSB',
              'YEL',
              '203 KRR (agricultural)'
            ],
            image: '/assets/products/heavy-duty-pillow-block-bearing.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1GP5PrTNCLKtPcC8dfLrTecLtBIsPESo7/view?usp=sharing',
            pdfFileName: 'Pillow-block-bearing_V1_CORRECTIONS_MARKED-2_compressed.pdf',
            pdfTitle: 'KHS-LG Insert Bearings Technical Catalogue'
          },
          {
            id: 'pillow-block-housings',
            name: 'Pillow Block Housings',
            code: 'PBH',
            categoryId: 'pillow-blocks-housings',
            categoryName: 'Pillow Blocks & Housings',
            subcategoryId: 'pillow-blocks-housings-sub',
            subcategoryName: 'Pillow Blocks & Housings',
            short: 'Cast iron pillow block, split SN/SNL, flange and take-up housings.',
            description:
              'Precision machined cast iron housings supplied separately for UC inserts and spherical roller bearings, including SN/SNL split plummer blocks, square/oval flange, and take-up housings.',
            motion: 'Heavy Structural Housing',
            applications: [
              'Stone crushers & cement mills',
              'Conveyor head & tail pulleys',
              'Heavy industrial fans & blowers'
            ],
            features: [
              'High-strength grey and ductile cast iron',
              'Precision machined spherical seating & seal grooves',
              'Available in split, pillow, flange, and take-up styles'
            ],
            series: [
              'Pillow block housing',
              'SN / SNL split housing',
              'Square flange housing',
              'Oval flange housing',
              'Take-up housing'
            ],
            image: '/assets/products/heavy-duty-pillow-block-bearing.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1GP5PrTNCLKtPcC8dfLrTecLtBIsPESo7/view?usp=sharing',
            pdfFileName: 'Pillow-block-bearing_V1_CORRECTIONS_MARKED-2_compressed.pdf',
            pdfTitle: 'KHS-LG Pillow Block Housings Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'linear-bushings-guides',
    name: 'Linear Bushings & Guides',
    code: '06',
    description:
      'Linear motion bearings, super ball bushings, housing units, oilless/plastic bushings, dual guides, and ball screw support units.',
    subcategories: [
      {
        id: 'linear-bushings-guides-sub',
        name: 'Linear Bushings & Guides',
        description:
          'Recirculating linear ball bushings, housing units, oilless bushings, dual guides, and ball screw end supports.',
        products: [
          {
            id: 'linear-motion-bearings',
            name: 'Linear Motion Bearings',
            code: 'LMB',
            categoryId: 'linear-bushings-guides',
            categoryName: 'Linear Bushings & Guides',
            subcategoryId: 'linear-bushings-guides-sub',
            subcategoryName: 'Linear Bushings & Guides',
            short: 'Guided motion along a straight axis with recirculating balls.',
            description:
              'Linear ball bushings featuring multiple closed ball circuits that circulate endlessly inside an outer cylinder, providing limitless low-friction linear travel on hardened shafts.',
            motion: 'Unlimited Linear Stroke',
            applications: [
              'CNC machines & 3D printers',
              'Automation pick & place units',
              'Packaging & sorting equipment'
            ],
            features: [
              'Low friction coefficient (µ = 0.001 - 0.003)',
              'Available in bearing steel, nickel chrome (NC), stainless steel (SS), and plastic',
              'Double lip wiper seals for dust protection'
            ],
            series: [
              'LM, LME, LMK, LMF, LMH',
              'LMEK, LMEF, LMKC, LMFC, LMHC',
              'LMFM, LMES, LMS, KH',
              'Materials: Bearing Steel, NC (Nickel Chrome e.g. NCLMK, NCLMF), SS (Stainless Steel), Plastic'
            ],
            image: bearingImages['linear-motion-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1H4Li6i2sWsLAlNg87CMTzgFb-JxZfANp/view?usp=sharing',
            pdfFileName: 'Linear-Motion-Bearings_V2.pdf',
            pdfTitle: 'KHS-LG Linear Motion Bearings Catalogue'
          },
          {
            id: 'super-ball-bushings',
            name: 'Super Ball Bushings',
            code: 'SBB',
            categoryId: 'linear-bushings-guides',
            categoryName: 'Linear Bushings & Guides',
            subcategoryId: 'linear-bushings-guides-sub',
            subcategoryName: 'Linear Bushings & Guides',
            short: 'Self-aligning high-load ball bushings with up to 3x load capacity.',
            description:
              'Super ball bushings feature hardened steel load plates inside a precision polymer retainer, offering self-alignment up to 0.5° and up to 3x the load capacity of standard linear bushings.',
            motion: 'High-Load Self-Aligning Linear',
            applications: [
              'High-load automation gantries',
              'Precision packaging machinery',
              'Medical & semiconductor linear axes'
            ],
            features: [
              'Self-aligning tilting races compensate for shaft deflection',
              'Up to 3x load capacity and 27x travel life vs standard bushings',
              'Available in closed and open executions'
            ],
            series: ['SB', 'SBE'],
            image: bearingImages['linear-motion-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1H4Li6i2sWsLAlNg87CMTzgFb-JxZfANp/view?usp=sharing',
            pdfFileName: 'Linear-Motion-Bearings_V2.pdf',
            pdfTitle: 'KHS-LG Super Ball Bushings Catalogue'
          },
          {
            id: 'linear-bushing-housing-units',
            name: 'Linear Bushing Housing Units',
            code: 'LBHU',
            categoryId: 'linear-bushings-guides',
            categoryName: 'Linear Bushings & Guides',
            subcategoryId: 'linear-bushings-guides-sub',
            subcategoryName: 'Linear Bushings & Guides',
            short: 'Pre-assembled aluminum housing blocks with linear or oilless bushings.',
            description:
              'Precision anodized aluminum pillow blocks pre-fitted with linear ball bushings or oilless bronze/polymer bushings for direct bolt-on linear slide construction.',
            motion: 'Bolt-On Linear Block',
            applications: [
              'CNC router carriages',
              'Pick & place linear slides',
              'Automated inspection tables'
            ],
            features: [
              'Pre-aligned anodized aluminum housing block',
              'Available with recirculating ball or oilless OB bushes',
              'Standardized bolt hole mounting pattern'
            ],
            series: ['SC', 'SCS', 'OBSC (housing with OB oilless bush)'],
            image: bearingImages['linear-motion-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1H4Li6i2sWsLAlNg87CMTzgFb-JxZfANp/view?usp=sharing',
            pdfFileName: 'Linear-Motion-Bearings_V2.pdf',
            pdfTitle: 'KHS-LG Linear Bushing Housing Units Catalogue'
          },
          {
            id: 'plastic-body-linear-motion-bushings',
            name: 'Plastic Body Linear Motion Bushings',
            code: 'PLMB',
            categoryId: 'linear-bushings-guides',
            categoryName: 'Linear Bushings & Guides',
            subcategoryId: 'linear-bushings-guides-sub',
            subcategoryName: 'Linear Bushings & Guides',
            short: 'Lightweight, corrosion-free polymer linear motion bushings.',
            description:
              'Engineering polymer LM-series linear bushings offering dry-running operation, zero metal-to-metal corrosion, and quiet performance in washdown, dust-prone, or lightweight mechanisms.',
            motion: 'Dry-Running Polymer Linear',
            applications: [
              'Food & pharmaceutical machinery',
              'Textile & dust-exposed guides',
              'Lightweight automation slides'
            ],
            features: [
              '100% lubricant-free and corrosion-proof',
              'Silent operation with zero ball noise',
              'Drop-in LM dimensional compatibility'
            ],
            series: ['LM series in plastic'],
            image: bearingImages['linear-motion-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1H4Li6i2sWsLAlNg87CMTzgFb-JxZfANp/view?usp=sharing',
            pdfFileName: 'Linear-Motion-Bearings_V2.pdf',
            pdfTitle: 'KHS-LG Plastic Body Linear Motion Bushings Catalogue'
          },
          {
            id: 'oilless-linear-bushings',
            name: 'Oilless Linear Bushings',
            code: 'OLB',
            categoryId: 'linear-bushings-guides',
            categoryName: 'Linear Bushings & Guides',
            subcategoryId: 'linear-bushings-guides-sub',
            subcategoryName: 'Linear Bushings & Guides',
            short: 'Self-lubricating solid bronze graphite-plugged linear bushings.',
            description:
              'High-strength brass/bronze linear sleeve bushings embedded with solid graphite lubricant plugs, engineered for high-load, high-temperature, and oscillatory linear strokes.',
            motion: 'Oilless Heavy Sliding',
            applications: [
              'Injection mold & press die guide pins',
              'High-temperature oven conveyors',
              'Heavy oscillatory linear guides'
            ],
            features: [
              'Solid graphite plugs eliminate external greasing',
              'High shock load and temperature resistance',
              'Long wear life on hardened shafts'
            ],
            series: [
              'KOB (10, 12, 16, 20, 25, 30, 40, 50)',
              'OB (oilless bush)'
            ],
            image: bearingImages['permaglide-dry-bush'],
            pdfUrl:
              'https://drive.google.com/file/d/1H4Li6i2sWsLAlNg87CMTzgFb-JxZfANp/view?usp=sharing',
            pdfFileName: 'Linear-Motion-Bearings_V2.pdf',
            pdfTitle: 'KHS-LG Oilless Linear Bushings Catalogue'
          },
          {
            id: 'dual-shaft-guides',
            name: 'Dual Guides',
            code: 'DG',
            categoryId: 'linear-bushings-guides',
            categoryName: 'Linear Bushings & Guides',
            subcategoryId: 'linear-bushings-guides-sub',
            subcategoryName: 'Linear Bushings & Guides',
            short: 'Parallel twin-shaft guidance blocks and rails for high stability.',
            description:
              'Integrated twin hardened shafts embedded into an anodized aluminum track with roller slider blocks, delivering high speed, whisper-quiet travel, and high moment rigidity.',
            motion: 'High-Speed Dual Track',
            applications: [
              'Laser engraving machines',
              'High-speed camera sliders',
              'Medical dispensing robots'
            ],
            features: [
              'Speeds up to 10 m/s with low noise',
              'Adjustable preload roller bearings inside block',
              'High resistance to contamination'
            ],
            series: ['TPS'],
            image: bearingImages['dual-shaft-guides'],
            pdfUrl:
              'https://drive.google.com/file/d/1j07mM1F1uPtXYK0lu_VNpp6xhJ9KNeZD/view?usp=sharing',
            pdfFileName: 'DUAL SHAFT GUIDES_V3.pdf',
            pdfTitle: 'KHS-LG Dual Guides Catalogue'
          },
          {
            id: 'support-unit-for-ball-screw',
            name: 'Ball Screw Support Units',
            code: 'BSSU',
            categoryId: 'linear-bushings-guides',
            categoryName: 'Linear Bushings & Guides',
            subcategoryId: 'linear-bushings-guides-sub',
            subcategoryName: 'Linear Bushings & Guides',
            short: 'Fixed & floated end bearing blocks for precision ball screws.',
            description:
              'Pre-assembled fixed-side (BK/FK/EK) and supported-side (BF/FF/EF/AF) ball screw end support units fitted with preloaded angular contact ball bearings for zero-backlash axial rigidity.',
            motion: 'Precision Ball Screw End Support',
            applications: [
              'CNC machining centers',
              'Precision linear actuators',
              'Robotic positioning axes'
            ],
            features: [
              'Preloaded angular contact bearings for high axial rigidity',
              'Available in square, flanged, and low-profile blocks',
              'Supplied with locknut and oil seals'
            ],
            series: ['BK', 'BF', 'FK', 'FF', 'EK', 'EF', 'AF'],
            image: bearingImages['shaft-supporting-units'],
            pdfUrl:
              'https://drive.google.com/file/d/1H4Li6i2sWsLAlNg87CMTzgFb-JxZfANp/view?usp=sharing',
            pdfFileName: 'Linear-Motion-Bearings_V2.pdf',
            pdfTitle: 'KHS-LG Ball Screw Support Units Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'linear-shafts-supports',
    name: 'Linear Shafts & Supports',
    code: '07',
    description:
      'Hard-chrome solid & hollow shafts, soft chrome shafts, supported aluminium shaft rails, shaft support units, and custom machined shafts.',
    subcategories: [
      {
        id: 'linear-shafts-supports-sub',
        name: 'Linear Shafts & Supports',
        description:
          'Induction-hardened chrome shafts, hollow shafts, aluminium-supported rails, end support units, and custom OEM shafts.',
        products: [
          {
            id: 'hard-chrome-shafts',
            name: 'Hard-Chrome Shafts',
            code: 'HCS',
            categoryId: 'linear-shafts-supports',
            categoryName: 'Linear Shafts & Supports',
            subcategoryId: 'linear-shafts-supports-sub',
            subcategoryName: 'Linear Shafts & Supports',
            short: 'Induction-hardened linear shafts with hard chrome plating.',
            description:
              'Precision linear shafts manufactured from Cf53 / C45E steel, induction-hardened to HRC 60-64 and coated with hard chrome for high wear resistance and corrosion defense.',
            motion: 'Precision Linear Guidance',
            applications: [
              'Linear bushing slides',
              '3D printing & CNC machinery',
              'Hydraulic cylinder guide shafts'
            ],
            features: [
              'Tolerance class ISO h6 / h7',
              'Surface finish Ra ≤ 0.2µm',
              'Cut to any length on request'
            ],
            series: [
              'Dia: Ø3 to Ø100 mm in stock (Ø3, 4, 5, 6, 8, 10, 12, 13, 14, 15, 16, 18, 19, 20, 22, 25, 28, 30, 32, 35, 40, 45, 50, 55, 60, 70, 75, 80, 90, 100), larger up to Ø150 mm on order',
              'Lengths: 1010, 2010, 3010, 4010, 5010, 6010 mm, or cut to any length'
            ],
            image: bearingImages['hard-chrome-shafts'],
            pdfUrl: '/assets/khs-lg-linear-shafts-supports-brochure.pdf',
            pdfFileName: 'KHS-LG Linear Shafts & Supports Brochure.pdf',
            pdfTitle: 'KHS-LG Linear Shafts & Supports Brochure'
          },
          {
            id: 'hard-chrome-hollow-shafts',
            name: 'Hard Chrome Hollow Shafts',
            code: 'HCHS',
            categoryId: 'linear-shafts-supports',
            categoryName: 'Linear Shafts & Supports',
            subcategoryId: 'linear-shafts-supports-sub',
            subcategoryName: 'Linear Shafts & Supports',
            short: 'Lightweight induction-hardened hollow linear shafts.',
            description:
              'Precision induction-hardened hollow linear shafts that reduce moving mass by up to 50% while allowing internal routing of air lines, wiring, or coolant through the shaft bore.',
            motion: 'Lightweight Linear Guidance',
            applications: [
              'High-speed pick & place gantries',
              'Lightweight robotic axes',
              'Internal pneumatic/cable-routed linear slides'
            ],
            features: [
              'Up to 50% weight reduction vs solid shafts',
              'Hollow bore for wiring or pneumatic routing',
              'Induction-hardened & hard-chrome plated surface'
            ],
            series: [
              'Dia: Ø10, 12, 16, 20, 25, 30, 35, 40, 50, 60 mm',
              'Lengths: cut to required length'
            ],
            image: bearingImages['hard-chrome-shafts'],
            pdfUrl: '/assets/khs-lg-linear-shafts-supports-brochure.pdf',
            pdfFileName: 'KHS-LG Linear Shafts & Supports Brochure.pdf',
            pdfTitle: 'KHS-LG Linear Shafts & Supports Brochure'
          },
          {
            id: 'soft-chrome-shafts',
            name: 'Soft Chrome Shafts',
            code: 'SCS',
            categoryId: 'linear-shafts-supports',
            categoryName: 'Linear Shafts & Supports',
            subcategoryId: 'linear-shafts-supports-sub',
            subcategoryName: 'Linear Shafts & Supports',
            short: 'Machinable chrome-plated linear shafts for easy end threading & drilling.',
            description:
              'Precision ground and chrome-plated unhardened steel shafts ideal for applications requiring easy in-house drilling, threading, or keyway machining without annealing.',
            motion: 'Machinable Linear Shafting',
            applications: [
              'Hydraulic & pneumatic tie rods',
              'Custom-drilled guide shafts',
              'General industrial shafting'
            ],
            features: [
              'Easy to drill, tap, and machine without heat treatment',
              'Corrosion-resistant hard-chrome surface finish',
              'Available in standard lengths or cut to size'
            ],
            series: [
              'Dia: Ø6, 8, 10, 12, 16, 20, 25, 30, 35, 40, 50, 60, 80 mm',
              'Lengths: 1010, 2010, 3010, 4010, 5010 mm, or cut to any length'
            ],
            image: bearingImages['hard-chrome-shafts'],
            pdfUrl: '/assets/khs-lg-linear-shafts-supports-brochure.pdf',
            pdfFileName: 'KHS-LG Linear Shafts & Supports Brochure.pdf',
            pdfTitle: 'KHS-LG Linear Shafts & Supports Brochure'
          },
          {
            id: 'shafts-with-support',
            name: 'Shafts with Aluminium Support',
            code: 'SWAS',
            categoryId: 'linear-shafts-supports',
            categoryName: 'Linear Shafts & Supports',
            subcategoryId: 'linear-shafts-supports-sub',
            subcategoryName: 'Linear Shafts & Supports',
            short: 'Continuous aluminium rail support eliminates shaft deflection.',
            description:
              'Pre-drilled and bolted linear shaft assemblies mounted to extruded aluminium support rails. Engineered to eliminate bending and deflection in long-stroke automated machinery.',
            motion: 'Deflection-Free Linear Motion',
            applications: [
              'CNC wood routers & plasma cutters',
              'Long stroke gantries',
              'Material transfer conveyors'
            ],
            features: [
              'Rigid extruded aluminium base rail',
              'Pre-drilled base mounting holes',
              'Compatible with open linear ball bearing blocks'
            ],
            series: [
              'Dia: Ø12, 16, 20, 25, 30, 35, 40, 50 mm',
              'Lengths: 1010, 2010, 3010, 4010, 5010 mm, or cut to any length'
            ],
            image: bearingImages['shafts-with-support'],
            pdfUrl: '/assets/khs-lg-linear-shafts-supports-brochure.pdf',
            pdfFileName: 'KHS-LG Linear Shafts & Supports Brochure.pdf',
            pdfTitle: 'KHS-LG Linear Shafts & Supports Brochure'
          },
          {
            id: 'shaft-supporting-units',
            name: 'Shaft Support Units',
            code: 'SSU',
            categoryId: 'linear-shafts-supports',
            categoryName: 'Linear Shafts & Supports',
            subcategoryId: 'linear-shafts-supports-sub',
            subcategoryName: 'Linear Shafts & Supports',
            short: 'Precision machined SK vertical and SHF flange shaft support units.',
            description:
              'High-strength aluminium alloy end blocks with clamp screws, engineered for rapid, rigid and repeatable shaft mounting in mechanical assemblies.',
            motion: 'Rigid End Clamping',
            applications: [
              'End mounting for linear shafts',
              'Cantilevered guide arrangements',
              'Test fixture assemblies'
            ],
            features: [
              'Anodized aluminium body',
              'Integrated pinch clamping screw',
              'Standardized base & flange mounting holes'
            ],
            series: [
              'SK (vertical support, Ø8 to Ø60)',
              'SHF (flange support, Ø8 to Ø60)'
            ],
            image: bearingImages['shaft-supporting-units'],
            pdfUrl: '/assets/khs-lg-linear-shafts-supports-brochure.pdf',
            pdfFileName: 'KHS-LG Linear Shafts & Supports Brochure.pdf',
            pdfTitle: 'KHS-LG Linear Shafts & Supports Brochure'
          },
          {
            id: 'shaft-custom-made',
            name: 'Custom Machined Shafts',
            code: 'CMS',
            categoryId: 'linear-shafts-supports',
            categoryName: 'Linear Shafts & Supports',
            subcategoryId: 'linear-shafts-supports-sub',
            subcategoryName: 'Linear Shafts & Supports',
            short: 'Custom-machined ends, tapped holes, and stepped diameters to drawing.',
            description:
              'Tailored linear shafts machined to OEM engineering drawings. Options include threaded spigots, circlip grooves, stepped diameters, tapped radial/axial holes, and keyways.',
            motion: 'Custom OEM Shafting',
            applications: [
              'Special purpose machinery (SPM)',
              'Robotic arms',
              'Testing rigs'
            ],
            features: [
              'Custom end machining to drawing',
              'Internal & external threading',
              'Special length & tolerance options'
            ],
            series: [
              'Machined to drawing - up to Ø150 mm and up to 6000 mm long'
            ],
            image: bearingImages['shaft-custom-made'],
            pdfUrl: '/assets/khs-lg-linear-shafts-supports-brochure.pdf',
            pdfFileName: 'KHS-LG Linear Shafts & Supports Brochure.pdf',
            pdfTitle: 'KHS-LG Linear Shafts & Supports Brochure'
          }
        ]
      }
    ]
  },
  {
    id: 'rod-ends-spherical-bearings',
    name: 'Rod Ends & Spherical Bearings',
    code: '08',
    description:
      'Articulating rod ends and radial spherical plain bearings for oscillating linkages, steering, and hydraulic pivots.',
    subcategories: [
      {
        id: 'rod-ends-spherical-bearings-sub',
        name: 'Rod Ends & Spherical Bearings',
        description:
          'Spherical joints and articulating rod ends for mechanical linkages, steering and oscillating pivots.',
        products: [
          {
            id: 'rod-end-bearings',
            name: 'Rod End Bearings',
            code: 'REB',
            categoryId: 'rod-ends-spherical-bearings',
            categoryName: 'Rod Ends & Spherical Bearings',
            subcategoryId: 'rod-ends-spherical-bearings-sub',
            subcategoryName: 'Rod Ends & Spherical Bearings',
            short: 'Articulating linkage solutions for controlled mechanical motion.',
            description:
              'Comprising a spherical plain bearing eye integrated into a male or female threaded housing shank. Ideal for steering linkages, control rods, and articulating mechanisms.',
            motion: 'Spherical Oscillation',
            applications: [
              'Automotive steering & suspension linkages',
              'Pneumatic cylinder clevis ends',
              'Agricultural machinery links'
            ],
            features: [
              'Available in male and female threads (metric and inch)',
              'Steel-on-steel or maintenance-free PTFE lined',
              'Withstands alternating shock loads'
            ],
            series: [
              'PHS, POS, SI, SA',
              'SIL, SAL, SIA, LHSA',
              'GAR, GAL, GIR, GIL, GIHNK, SIGEW',
              'SQ (ball joints)',
              'Inch PHS / POS'
            ],
            image: bearingImages['rod-end-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/19h-_N5QV7MEBg0lyTCi29Ii3MmDxzsVp/view?usp=sharing',
            pdfFileName: 'ROD-END-Bearings_V2.pdf',
            pdfTitle: 'KHS-LG Rod Ends & Spherical Bearings Catalogue'
          },
          {
            id: 'radial-spherical-plain-bearings',
            name: 'Radial Spherical Plain Bearings',
            code: 'RSPB',
            categoryId: 'rod-ends-spherical-bearings',
            categoryName: 'Rod Ends & Spherical Bearings',
            subcategoryId: 'rod-ends-spherical-bearings-sub',
            subcategoryName: 'Rod Ends & Spherical Bearings',
            short: 'Plain spherical motion for heavy alignment and oscillating loads.',
            description:
              'Spherical plain bearings with spherical contact surfaces on inner and outer rings, engineered to carry heavy radial and multi-directional tilting forces in industrial hinges and cylinders.',
            motion: 'Multi-Axis Tilting & Oscillation',
            applications: [
              'Hydraulic cylinder rod eyes',
              'Excavator bucket pivots',
              'Bridge and building expansion bearings'
            ],
            features: [
              'Very high static and dynamic load capacity',
              'Steel/Steel and Maintenance-free PTFE types',
              'Angular tilt compensation up to 15°'
            ],
            series: ['GE', 'SBB', 'PB', 'GEZ', 'GEG', 'GK', 'GES', 'GF', 'SPB'],
            image: bearingImages['radial-spherical-plain-bearings'],
            pdfUrl:
              'https://drive.google.com/file/d/1MWAVlvysOf0Fblppr5-85W5Iqo9uH88u/view?usp=sharing',
            pdfFileName: 'RADIAL SPHERICAL PLAIN BEARING.pdf',
            pdfTitle: 'KHS-LG Radial Spherical Plain Bearings Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'dry-bronze-bushes',
    name: 'Dry & Bronze Bushes',
    code: '09',
    description:
      'Maintenance-free self-lubricating dry bushes and precision machined plain & flanged bronze bushes.',
    subcategories: [
      {
        id: 'dry-bronze-bushes-sub',
        name: 'Dry & Bronze Bushes',
        description:
          'Self-lubricating composite dry bushes and solid bronze sleeve & flanged bushes.',
        products: [
          {
            id: 'self-lubricating-dry-bushes',
            name: 'Self-Lubricating Dry Bushes',
            code: 'SLDB',
            categoryId: 'dry-bronze-bushes',
            categoryName: 'Dry & Bronze Bushes',
            subcategoryId: 'dry-bronze-bushes-sub',
            subcategoryName: 'Dry & Bronze Bushes',
            short: 'Maintenance-free dry-running composite sliding bearings.',
            description:
              'Multi-layer composite plain bushes featuring a steel backing, porous bronze intermediate layer, and PTFE sliding surface. Operates smoothly without external lubrication.',
            motion: 'Lubricant-Free Sliding',
            applications: [
              'Hydraulic valve linkages',
              'Textile machinery pivots',
              'Automotive pedal boxes & hinges'
            ],
            features: [
              '100% maintenance-free dry operation',
              'Extremely low stick-slip and friction',
              'Wide temperature range from -200°C to +280°C'
            ],
            series: [
              'PAP',
              'PSP',
              'PAF (flanged)',
              'PAW (thrust washer)',
              'PCMW',
              'P10'
            ],
            image: bearingImages['permaglide-dry-bush'],
            pdfUrl:
              'https://drive.google.com/file/d/18Nx72MlYM_ElnRkhPK_qo8bEhOJbkZUl/view?usp=sharing',
            pdfFileName: 'DRAWN CUP ROLLER CLUTCHES_V2.pdf',
            pdfTitle: 'KHS-LG Self-Lubricating Dry Bushes Technical Specifications'
          },
          {
            id: 'bronze-bushes',
            name: 'Bronze Bushes',
            code: 'BRB',
            categoryId: 'dry-bronze-bushes',
            categoryName: 'Dry & Bronze Bushes',
            subcategoryId: 'dry-bronze-bushes-sub',
            subcategoryName: 'Dry & Bronze Bushes',
            short: 'Precision plain and flanged bronze sleeve bushes.',
            description:
              'High-wear phosphor bronze and sintered bronze plain and flanged bushes, supplied in standard MPFZ sizes or custom-machined to OEM dimensional requirements.',
            motion: 'High-Load Sliding',
            applications: [
              'Heavy industrial pivots & hinges',
              'Hydraulic & earthmoving equipment',
              'Die sets & general machinery'
            ],
            features: [
              'High load carrying and shock resistance',
              'Available in plain cylindrical and flanged styles',
              'Custom-made sizes on request'
            ],
            series: [
              'Plain Bushes (made to size)',
              'Flanged Bronze Bushes (MPFZ)'
            ],
            image: bearingImages['permaglide-dry-bush'],
            pdfUrl:
              'https://drive.google.com/file/d/18Nx72MlYM_ElnRkhPK_qo8bEhOJbkZUl/view?usp=sharing',
            pdfFileName: 'DRAWN CUP ROLLER CLUTCHES_V2.pdf',
            pdfTitle: 'KHS-LG Bronze Bushes Technical Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'one-way-clutches',
    name: 'One Way Clutches',
    code: '10',
    description:
      'Industrial one-way overrunning clutch bearings and drawn cup needle roller clutches for indexing and backstopping.',
    subcategories: [
      {
        id: 'one-way-clutches-sub',
        name: 'One Way Clutches',
        description:
          'Sprag, ramp, and drawn cup one-way clutches for overrunning, indexing, and backstopping.',
        products: [
          {
            id: 'one-way-clutch',
            name: 'One Way Clutch Bearings',
            code: 'OWCB',
            categoryId: 'one-way-clutches',
            categoryName: 'One Way Clutches',
            subcategoryId: 'one-way-clutches-sub',
            subcategoryName: 'One Way Clutches',
            short: 'Sprag and roller freewheels for backstopping and indexing.',
            description:
              'Industrial overrunning sprag and roller clutches engineered for backstopping elevators, indexing feed motions, and overrunning dual-motor drives.',
            motion: 'Unidirectional Torque Transmission',
            applications: [
              'Bucket elevator backstops',
              'Printing press indexing drives',
              'Dual-motor drive overrunning'
            ],
            features: [
              'High torque capacity in standard bearing dimensions',
              'Keyway mounting on shaft or housing',
              'Reliable sprag & roller lockup mechanism'
            ],
            series: [
              'CSK, NF, NFS, NSS, AS, BB',
              'Sprag cages: DC, BW, BWC'
            ],
            image: bearingImages['one-way-clutch'],
            pdfUrl:
              'https://drive.google.com/file/d/18Nx72MlYM_ElnRkhPK_qo8bEhOJbkZUl/view?usp=sharing',
            pdfFileName: 'DRAWN CUP ROLLER CLUTCHES_V2.pdf',
            pdfTitle: 'KHS-LG One Way Clutch Bearings Catalogue'
          },
          {
            id: 'drawn-cup-needle-roller-clutches',
            name: 'Drawn Cup Needle Roller Clutches',
            code: 'DCNC',
            categoryId: 'one-way-clutches',
            categoryName: 'One Way Clutches',
            subcategoryId: 'one-way-clutches-sub',
            subcategoryName: 'One Way Clutches',
            short: 'Compact one-way clutch assemblies for precision mechanisms.',
            description:
              'One-way clutches comprising a thin drawn cup outer ring with ramps and individually spring-loaded rollers, transmitting high torque in one direction while freewheeling in reverse.',
            motion: 'One-Way Overrunning & Indexing',
            applications: [
              'Office copiers & paper feed rollers',
              'Exercise equipment drives',
              'Automotive auxiliary indexing'
            ],
            features: [
              'Very compact radial cross-section',
              'Instantaneous backstop lockup with zero backlash',
              'Available with integrated supporting needle bearings (HFL)'
            ],
            series: ['HF', 'HFL', 'RCB', 'RC'],
            image: bearingImages['drawn-cup-needle-roller-clutches'],
            pdfUrl:
              'https://drive.google.com/file/d/18Nx72MlYM_ElnRkhPK_qo8bEhOJbkZUl/view?usp=sharing',
            pdfFileName: 'DRAWN CUP ROLLER CLUTCHES_V2.pdf',
            pdfTitle: 'KHS-LG Drawn Cup Needle Roller Clutches Catalogue'
          }
        ]
      }
    ]
  },
  {
    id: 'v-belts-timing-belts',
    name: 'V-Belts & Timing Belts',
    code: '11',
    description:
      'High-efficiency industrial V-belts, cogged wedge belts, poly-ribbed belts, and precision synchronous PU & rubber timing belts.',
    subcategories: [
      {
        id: 'v-belts-timing-belts-sub',
        name: 'V-Belts & Timing Belts',
        description:
          'Wrapped, raw-edge cogged, poly-ribbed V-belts, and PU/rubber synchronous timing belts.',
        products: [
          {
            id: 'classical-wrapped-v-belt',
            name: 'Classical Wrapped V-Belt',
            code: 'CWVB',
            categoryId: 'v-belts-timing-belts',
            categoryName: 'V-Belts & Timing Belts',
            subcategoryId: 'v-belts-timing-belts-sub',
            subcategoryName: 'V-Belts & Timing Belts',
            short: 'General industrial wrapped V-belt for dependable power transmission.',
            description:
              'Constructed with high-tensile polyester cords and heat/oil resistant fabric wrapping, providing high durability across general manufacturing and agricultural pulley drives.',
            motion: 'Friction Belt Drive',
            applications: [
              'Industrial pump & compressor drives',
              'Ventilation blowers',
              'Crushers & agricultural machinery'
            ],
            features: [
              'High tensile cords resist stretching',
              'Anti-static, oil and heat resistant jacket',
              'Matched set precision'
            ],
            series: ['A, B, C, D', 'Banded AX, BX'],
            image: '/assets/products/v-belt.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1qubqf-7G0JqqBsZwnvjtmb1g8BlhQ8AG/view?usp=sharing',
            pdfFileName: 'KHS-PRODUCT-BROCHURE-8-10-2021-CTC belts 1.pdf',
            pdfTitle: 'KHS-LG Industrial V-Belts & Timing Belts Technical Brochure'
          },
          {
            id: 'wedge-cogged-v-belt',
            name: 'Wedge Cogged V-Belt',
            code: 'WCVB',
            categoryId: 'v-belts-timing-belts',
            categoryName: 'V-Belts & Timing Belts',
            subcategoryId: 'v-belts-timing-belts-sub',
            subcategoryName: 'V-Belts & Timing Belts',
            short: 'Raw-edge cogged profile enhances flexibility and heat dissipation.',
            description:
              'Precision molded cogs increase belt flexibility over small diameter sheaves while releasing operational heat, delivering up to 3x power capacity over classical belts.',
            motion: 'High-Torque Compact Drive',
            applications: [
              'Automotive engine front accessories',
              'Heavy machine tool drives',
              'High-speed blowers'
            ],
            features: [
              'Molded cogs allow small pulley diameters',
              'Raw edge sidewalls provide superior grip',
              'Lower operating temperature'
            ],
            series: [
              'Narrow wedge: SPZ, SPA, SPB, SPC, 3V, 8V',
              'Raw-edge cogged: AX, BX, CX, XPZ, XPA, XPB, 3VX'
            ],
            image: '/assets/products/v-belt.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1qubqf-7G0JqqBsZwnvjtmb1g8BlhQ8AG/view?usp=sharing',
            pdfFileName: 'KHS-PRODUCT-BROCHURE-8-10-2021-CTC belts 1.pdf',
            pdfTitle: 'KHS-LG Wedge Cogged V-Belts Technical Brochure'
          },
          {
            id: 'poly-ribbed-v-belt',
            name: 'Poly-Ribbed V-Belt',
            code: 'PRVB',
            categoryId: 'v-belts-timing-belts',
            categoryName: 'V-Belts & Timing Belts',
            subcategoryId: 'v-belts-timing-belts-sub',
            subcategoryName: 'V-Belts & Timing Belts',
            short: 'Multi-ribbed flat belt combining flexibility with high power transmission.',
            description:
              'Combines the high power capacity of V-belts with the flexibility of flat belts. Ideal for compact serpentine drives operating at high speed ratios.',
            motion: 'High-Speed Serpentine Drive',
            applications: [
              'Automotive serpentine drives',
              'Washing machines & appliances',
              'High-speed industrial machinery'
            ],
            features: [
              'Exceptional flexibility over backside idlers',
              'High power transmission per unit width',
              'Quiet and smooth operation'
            ],
            series: ['PJ', 'PK', 'PL'],
            image: '/assets/products/v-belt.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1qubqf-7G0JqqBsZwnvjtmb1g8BlhQ8AG/view?usp=sharing',
            pdfFileName: 'KHS-PRODUCT-BROCHURE-8-10-2021-CTC belts 1.pdf',
            pdfTitle: 'KHS-LG Poly-Ribbed V-Belts Technical Brochure'
          },
          {
            id: 'industrial-pu-timing-belt',
            name: 'Industrial PU Timing Belt',
            code: 'IPUB',
            categoryId: 'v-belts-timing-belts',
            categoryName: 'V-Belts & Timing Belts',
            subcategoryId: 'v-belts-timing-belts-sub',
            subcategoryName: 'V-Belts & Timing Belts',
            short: 'Precision polyurethane timing belt for indexed and clean motion.',
            description:
              'Abrasion-resistant polyurethane with high-tensile steel cord reinforcement. Highly resistant to chemicals, oils, and abrasion; ideal for clean-room and conveyor indexing.',
            motion: 'Clean Linear Indexing',
            applications: [
              'Clean-room automation',
              'Conveyor flight positioning',
              'Linear actuator drives'
            ],
            features: [
              'Steel cord tension members for high tensile modulus',
              'Clean, dust-free polyurethane compound',
              'Available open-ended or truly endless'
            ],
            series: ['XL (PU rubber coated)', 'T5', 'T10'],
            image: '/assets/products/timing-belt.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1qubqf-7G0JqqBsZwnvjtmb1g8BlhQ8AG/view?usp=sharing',
            pdfFileName: 'KHS-PRODUCT-BROCHURE-8-10-2021-CTC belts 1.pdf',
            pdfTitle: 'KHS-LG Polyurethane Timing Belts Technical Brochure'
          },
          {
            id: 'industrial-rubber-timing-belt',
            name: 'Industrial Rubber Timing Belt',
            code: 'IRTB',
            categoryId: 'v-belts-timing-belts',
            categoryName: 'V-Belts & Timing Belts',
            subcategoryId: 'v-belts-timing-belts-sub',
            subcategoryName: 'V-Belts & Timing Belts',
            short: 'Synchronous rubber timing belt for accurate motion control.',
            description:
              'Fiberglass-reinforced chloroprene rubber timing belt with curvilinear or trapezoidal tooth profiles, ensuring exact synchronism without slip or creep.',
            motion: 'Positive Synchronous Drive',
            applications: [
              'Automotive camshaft timing',
              'Textile spinning synchronization',
              'Packaging machines'
            ],
            features: [
              'Zero slip positive engagement',
              'No lubrication required',
              'Curvilinear tooth profiles (HTD / XL / L / H / XH)'
            ],
            series: ['HTD 5M, 8M, 14M', 'XL, L, H, XH'],
            image: '/assets/products/timing-belt.webp',
            pdfUrl:
              'https://drive.google.com/file/d/1qubqf-7G0JqqBsZwnvjtmb1g8BlhQ8AG/view?usp=sharing',
            pdfFileName: 'KHS-PRODUCT-BROCHURE-8-10-2021-CTC belts 1.pdf',
            pdfTitle: 'KHS-LG Rubber Timing Belts Technical Brochure'
          }
        ]
      }
    ]
  }
];

// Flat list of all products in tree
export const ALL_TREE_PRODUCTS: TreeProduct[] = PRODUCT_CATEGORIES_TREE.flatMap((cat) =>
  cat.subcategories.flatMap((sub) => sub.products)
);

export function getTreeProductById(id: string | undefined): TreeProduct | undefined {
  if (!id) return undefined;
  return ALL_TREE_PRODUCTS.find((p) => p.id === id);
}
