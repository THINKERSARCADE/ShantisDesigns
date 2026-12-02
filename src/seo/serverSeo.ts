import { Product, Category, Project, Article } from '../types';

export const BASE_URL = 'https://shantisdesigns.co.ke';
export const THINKERS_ARCADE_URL = 'https://www.thinkersarcade.co.ke';

export interface SeoDataset {
  products: Product[];
  categories: Category[];
  projects: Project[];
  articles: Article[];
}

export interface ResolvedSeoPage {
  statusCode: number;
  redirectUrl?: string;
  canonicalUrl: string;
  robots: string;
  title: string;
  description: string;
  ogType: string;
  ogImage: string;
  h1: string;
  pageType:
    | 'home'
    | 'shop'
    | 'category'
    | 'product'
    | 'projects'
    | 'project'
    | 'blog'
    | 'article'
    | 'service-hub'
    | 'service-county'
    | 'about'
    | 'contact'
    | 'terms'
    | 'privacy'
    | 'utility'
    | 'not-found';
  bodyHtml: string;
  jsonLd: Record<string, unknown>;
}

interface CountyInfo {
  slug: string;
  name: string;
  region: string;
  sunHours: string;
  h1: string;
  title: string;
  description: string;
  summary: string;
  solutions: string[];
}

export const COUNTY_SOLAR_PAGES: Record<string, CountyInfo> = {
  nairobi: {
    slug: 'solar-installation-nairobi',
    name: 'Nairobi & Kiambu',
    region: 'Nairobi CBD, Ruiru, Embakasi, Karen, Runda, Westlands, Kilimani, Thika Road, Tatu City & Syokimau',
    sunHours: '5.4 – 5.8 kWh/m²/day',
    h1: 'Solar Installation & Equipment in Nairobi & Ruiru, Kenya',
    title: 'Solar Installation in Nairobi, Kenya | Shantis Designs',
    description:
      'EPRA Cat CV & V1 licensed solar installation in Nairobi, Ruiru & Embakasi. Shop Tier-1 solar panels, hybrid inverters, LithiumValley batteries & borehole pumps.',
    summary:
      'From our Nairobi Showroom at Royal King Building (Luthuli Street) and Head Office at Dev Towers (Biashara Street), Shantis Designs Limited engineers and installs residential hybrid solar backups, structural steel solar carports, pressurized solar water heaters, and commercial C&I plants across Nairobi and Kiambu County.',
    solutions: [
      '5kWp – 15kWp Residential Hybrid Solar Systems (Growatt & Deye Inverters with LithiumValley 5kWh–16kWh LiFePO4 Batteries)',
      'Custom Structural Steel Solar Carport Canopies in Ruiru, Tatu City, Kenyatta Road & Karen',
      'EcoFlow Delta 2, Delta 2 Max & Delta Pro Plug-and-Play Apartment Power Backups',
      '300L Pressurized Solar Water Heating & Hybrid Roof Arrays',
    ],
  },
  mombasa: {
    slug: 'solar-installation-mombasa',
    name: 'Mombasa & Coast',
    region: 'Mombasa Island, Nyali, Bamburi, Diani, Kilifi, Malindi, Watamu, Mtwapa & Voi',
    sunHours: '6.0 – 6.5 kWh/m²/day',
    h1: 'Solar Installation & Panels in Mombasa & Coast, Kenya',
    title: 'Solar Installation in Mombasa, Kenya | Shantis Designs',
    description:
      'Salt-mist resistant solar panels, AC-ready Deye & Must hybrid inverters, LithiumValley batteries & borehole pumps delivered and installed in Mombasa & Coast.',
    summary:
      'Coastal homes, hotels, and commercial properties in Mombasa, Nyali, Diani, and Kilifi require high daytime solar generation for air-conditioning and pool pumping loads. We supply anti-PID N-Type monocrystalline solar panels and high-surge hybrid inverters with 24-hour coastal dispatch.',
    solutions: [
      'Horay & JA Solar N-Type Bifacial Solar Panels for High Coastal Temperatures',
      '10kW – 50kW Deye & Must Three-Phase Hybrid Inverters for Air Conditioning Loads',
      '10.24kWh – 32kWh LithiumValley Wall & Rack LiFePO4 Battery Banks',
      'Doyin Stainless Steel Submersible Borehole & Pressure Booster Pumps',
    ],
  },
  kisumu: {
    slug: 'solar-installation-kisumu',
    name: 'Kisumu & Western Kenya',
    region: 'Kisumu City, Milimani, Riat Hills, Kakamega, Bungoma, Kisii, Homa Bay, Migori & Busia',
    sunHours: '5.8 – 6.3 kWh/m²/day',
    h1: 'Solar Installation & Power Backup in Kisumu, Kenya',
    title: 'Solar Installation in Kisumu, Kenya | Shantis Designs',
    description:
      'Reliable hybrid solar installation, lithium battery backups, solar panels & Doyin borehole water pumps in Kisumu and Western Kenya by Shantis Designs.',
    summary:
      'Eliminate KPLC grid fluctuations and unplanned outages across Kisumu and the Lake Victoria Basin with EPRA-certified hybrid solar PV arrays, sub-10ms UPS transfer inverters, and solar water pumping systems.',
    solutions: [
      '5kW – 12kW Hybrid Solar Power Backup Systems with 0ms–10ms Transfer Time',
      'Doyin Solar Submersible Borehole & Lake Irrigation Water Pumps',
      'Institutional & Healthcare Solar Backup Systems in Kisumu & Kakamega',
      'ALLTOP IP65 All-in-One Solar Street Lights & Security Floodlights',
    ],
  },
  meru: {
    slug: 'solar-installation-meru',
    name: 'Meru & Mt. Kenya',
    region: 'Meru Town, Maua, Nkubu, Timau, Nanyuki, Chuka, Embu, Kirinyaga & Nyeri',
    sunHours: '5.6 – 6.2 kWh/m²/day',
    h1: 'Solar Borehole Pumps & Installation in Meru, Kenya',
    title: 'Solar Installation & Pumps in Meru | Shantis Designs',
    description:
      'Doyin solar borehole water pumps, Horay N-Type solar panels, Must & Deye hybrid inverters and lithium batteries supplied and installed across Meru & Mt. Kenya.',
    summary:
      'Serving agricultural farms, ranches in Timau, and residential homes across Meru and the Mt. Kenya region with high-head Doyin submersible borehole water pumps, N-Type solar arrays, and hybrid battery storage.',
    solutions: [
      'Doyin 1.5HP – 10HP AC/DC Hybrid Submersible Solar Borehole Water Pumps',
      'Horay 445W – 620W Monocrystalline & Bifacial Solar Panels for Farm Irrigation',
      '3.5kVA – 12kVA Must, Growatt & Deye Hybrid Inverters with LiFePO4 Storage',
      'Pressurized Solar Water Heaters for Meru Homes & lodges',
    ],
  },
  nakuru: {
    slug: 'solar-installation-nakuru',
    name: 'Nakuru & Rift Valley',
    region: 'Nakuru City, Milimani, Subukia, Gilgil, Naivasha, Nyahururu, Eldoret, Kericho & Narok',
    sunHours: '5.9 – 6.4 kWh/m²/day',
    h1: 'Solar Installation & Water Heating in Nakuru, Kenya',
    title: 'Solar Installation in Nakuru, Kenya | Shantis Designs',
    description:
      'Verified off-grid and hybrid solar installations, evacuated tube water heaters, lithium batteries & borehole pumps in Nakuru, Gilgil, Subukia & Naivasha.',
    summary:
      'Backed by completed residential and agricultural installations in Nakuru City, Subukia, and Gilgil, Shantis Designs supplies turnkey off-grid and hybrid solar systems, solar water heaters, and deep-well borehole pumps across the Rift Valley.',
    solutions: [
      '5kW – 20kW Off-Grid & Hybrid Residential Solar Systems (Nakuru & Subukia)',
      '200L – 300L Solar Water Heating Systems (Gilgil & Naivasha)',
      'Doyin Deep-Well Submersible Borehole Pumps for Rift Valley Farms',
      'Wall-Mounted & Rack-Mounted LithiumValley LiFePO4 Battery Banks',
    ],
  },
  isiolo: {
    slug: 'solar-installation-isiolo',
    name: 'Isiolo & Northern Kenya',
    region: 'Isiolo Town, Nanyuki, Samburu, Marsabit, Moyale, Garissa, Wajir & Mandera',
    sunHours: '6.4 – 7.1 kWh/m²/day',
    h1: 'Off-Grid Solar & Borehole Pumps in Isiolo, Kenya',
    title: 'Solar Installation in Isiolo, Kenya | Shantis Designs',
    description:
      'Heavy-duty off-grid solar systems, Doyin deep borehole water pumps, Horay 550W–620W solar panels & lithium batteries for Isiolo and Northern Kenya.',
    summary:
      'Harnessing Northern Kenya’s 6.4–7.1 peak sun hours, Shantis Designs engineers rugged off-grid solar mini-grids, community borehole pumping stations, and safari lodge power systems across Isiolo, Laikipia, Samburu, and Marsabit.',
    solutions: [
      'High-Head Doyin 3HP – 10HP Solar Submersible Borehole Pumps for ASAL Regions',
      'Horay 550W – 620W N-Type High-Wattage Solar Arrays',
      'High-Temperature LiFePO4 Battery Cabinets & IP65 Hybrid Inverters',
      'ALLTOP Solar Street Lighting & Perimeter Floodlights',
    ],
  },
  machakos: {
    slug: 'solar-installation-machakos',
    name: 'Machakos & Eastern Kenya',
    region: 'Machakos Town, Syokimau, Athi River, Lukenya, Matuu, Masii, Wote, Kibwezi & Kitui',
    sunHours: '6.0 – 6.6 kWh/m²/day',
    h1: 'Solar Borehole Pumps & Home Solar in Machakos, Kenya',
    title: 'Solar Installation in Machakos, Kenya | Shantis Designs',
    description:
      'Complete borehole solarization, Doyin submersible pumps, hybrid inverters, LithiumValley batteries & solar panels delivered and installed in Machakos & Kitui.',
    summary:
      'Providing complete borehole solarization packages, elevated tank automation, and residential hybrid solar backup systems across Machakos, Syokimau, Athi River, Lukenya, Makueni, and Kitui.',
    solutions: [
      'Turnkey Borehole Solarization Packages (Doyin Submersible Pump + Horay Solar Array)',
      '5kW – 10kW Hybrid Home Solar Systems for Machakos, Lukenya & Syokimau Homes',
      'ALLTOP Solar Floodlights & Street Lights for Compound Security',
      'LithiumValley & Allgrand Deep-Cycle Solar Battery Storage',
    ],
  },
};

export const CATEGORY_EDITORIAL_GUIDES: Record<
  string,
  {
    h1: string;
    title: string;
    description: string;
    intro: string;
    applications: string;
    buyingGuide: string;
  }
> = {
  'solar-panels': {
    h1: 'Solar Panels in Kenya — Tier-1 Monocrystalline & N-Type Bifacial Modules',
    title: 'Solar Panels in Kenya | Shantis Designs',
    description:
      'Shop genuine Tier-1 Horay, JA Solar & Jinko solar panels in Kenya (100W to 620W). Official EPRA Cat V1 warranty and fast delivery across all 47 counties.',
    intro:
      'Shantis Designs Limited supplies genuine Tier-1 monocrystalline and N-Type bifacial solar panels in Kenya ranging from compact 100W–350W 12V/24V off-grid modules to high-output 445W–620W Horay and JA Solar utility-scale panels.',
    applications:
      'Ideal for residential rooftop hybrid systems, structural steel solar carports, direct-drive solar borehole water pumps, commercial three-phase roof arrays, and rural off-grid homesteads across Kenya.',
    buyingGuide:
      'When selecting solar panels in Kenya, match the panel open-circuit voltage (Voc) and maximum power current (Imp) to your MPPT inverter or pump controller input window. Small 100W–300W panels suit 12V/24V lighting and portable kits, while 445W–620W N-Type panels deliver lower degradation and superior low-light harvest for 48V hybrid inverters and borehole pumps.',
  },
  'solar-inverters': {
    h1: 'Hybrid Solar Inverters in Kenya — Growatt, Deye, Must & Eastman',
    title: 'Hybrid Solar Inverters in Kenya | Shantis Designs',
    description:
      'Buy genuine Growatt, Deye, Must & Eastman hybrid solar inverters in Kenya (1kVA to 50kW). Pure sine wave MPPT inverters with EPRA-certified installation.',
    intro:
      'Our hybrid solar inverters combine high-voltage MPPT solar charge controllers, pure sine wave AC inverters, and intelligent KPLC grid/generator battery chargers in a single integrated unit.',
    applications:
      'Engineered for seamless under-10ms UPS blackout switchover, daytime KPLC bill elimination, and off-grid energy independence in apartments, townhouses, commercial offices, and industrial plants.',
    buyingGuide:
      'Choose a 24V 3kVA–3.5kVA hybrid inverter for essential home lighting, TV, Wi-Fi, and fridge loads; a 48V 5kW–6kW Growatt, Deye, or Must inverter for full 3–5 bedroom homes; or a 10kW–50kW three-phase Deye/Must hybrid inverter for commercial motors, air conditioners, and borehole pumps.',
  },
  'must-inverter': {
    h1: 'Must Hybrid Solar Inverters in Kenya — PV1800, PV1900 & Three-Phase Series',
    title: 'Must Solar Inverters in Kenya | Shantis Designs',
    description:
      'Shop official Must hybrid solar inverters in Kenya including PV1800, PV1900, PV3600 PRO & PH1100 3-phase series. Built-in MPPT, BMS comms & Kenya warranty.',
    intro:
      'Must hybrid solar inverters are field-proven across Kenya for reliable pure sine wave output, wide MPPT solar input ranges, and native RS485/CAN BMS communication with LithiumValley and Must LiFePO4 batteries.',
    applications:
      'Suitable for residential backup systems, small businesses, clinics, schools, and three-phase commercial villas requiring smart solar-first load prioritization.',
    buyingGuide:
      'Verify whether your battery bank is 24V (for 3kVA models) or 48V (for 5kVA–12kVA models) and confirm total continuous running wattage plus surge starting current before sizing your Must inverter.',
  },
  'deye-inverters': {
    h1: 'Deye Hybrid Solar Inverters in Kenya — Single-Phase & Three-Phase IP65',
    title: 'Deye Hybrid Inverters in Kenya | Shantis Designs',
    description:
      'Shop genuine Deye 5kW, 8kW, 12kW & 50kW hybrid solar inverters in Kenya. IP65 protection, dual MPPT, parallel expansion & official warranty.',
    intro:
      'Deye hybrid inverters feature IP65 weatherproof construction, dual/quad MPPT trackers, programmable time-of-use battery discharging, and dedicated smart-load/generator ports.',
    applications:
      'The preferred inverter architecture for modern Kenyan luxury residences, solar carports, commercial buildings, and parallel multi-inverter microgrids.',
    buyingGuide:
      'Select single-phase 5kW–8kW Deye models for domestic KPLC single-phase meters, or three-phase 12kW–50kW low/high-voltage Deye inverters for balanced three-phase distribution boards.',
  },
  'solar-batteries': {
    h1: 'Lithium & Deep-Cycle Solar Batteries in Kenya — LiFePO4 & Gel Storage',
    title: 'Lithium Solar Batteries in Kenya | Shantis Designs',
    description:
      'Shop LithiumValley 5kWh–16kWh LiFePO4 solar batteries, Deye, Must, Eastman & Allgrand deep-cycle batteries in Kenya with 6000+ cycle life and warranty.',
    intro:
      'Reliable energy storage is the heart of every Kenyan solar backup system. We stock Grade-A Lithium Iron Phosphate (LiFePO4) wall-mounted and rack-mounted batteries alongside maintenance-free VRLA Gel and tubular deep-cycle batteries.',
    applications:
      'Provides overnight power continuity, peak-tariff shaving, and blackout protection for homes, telecommunication sites, hospitals, and off-grid lodges.',
    buyingGuide:
      'LiFePO4 batteries (such as LithiumValley 51.2V 100Ah 5.12kWh and W16-E5 16kWh units) offer 6,000+ cycles at 80%–90% Depth of Discharge (DoD) and a 10+ year design life, delivering a significantly lower cost per kWh stored than traditional lead-acid batteries.',
  },
  'lithium-valley': {
    h1: 'Lithium Valley LiFePO4 Solar Batteries in Kenya — 5kWh, 10kWh & 16kWh',
    title: 'Lithium Valley Solar Batteries Kenya | Shantis Designs',
    description:
      'Official distributor of Lithium Valley 25.6V & 51.2V LiFePO4 solar batteries in Kenya (5.12kWh W5-E5, 10.24kWh & 16kWh W16-E5) with smart BMS & warranty.',
    intro:
      'Lithium Valley LiFePO4 battery systems combine automotive-grade prismatic cells, active intelligent BMS protection, and plug-and-play CAN/RS485 closed-loop communication with Growatt, Deye, Must, and Victron inverters.',
    applications:
      'Installed in our flagship Ruiru 16kWh solar carport, Kenyatta Road dual-W5-E5 hybrid system, and Embakasi Baraka Estate residential projects.',
    buyingGuide:
      'A single 51.2V 100Ah (5.12kWh) Lithium Valley W5-E5 supports standard 3-bedroom evening loads, while two W5-E5 units (10.24kWh) or the 16kWh W16-E5 smart battery support heavy kitchen appliances, water pumps, and multi-day autonomy.',
  },
  'wall-mounted-lithium-batteries': {
    h1: 'Wall-Mounted Lithium Solar Batteries in Kenya — 24V & 48V LiFePO4',
    title: 'Wall Mounted Lithium Batteries Kenya | Shantis Designs',
    description:
      'Shop space-saving wall-mounted 25.6V and 51.2V LiFePO4 lithium solar batteries in Kenya. 6000+ cycles, smart BMS & clean indoor installation.',
    intro:
      'Wall-mounted LiFePO4 batteries save floor space while providing IP-rated enclosure safety, front-panel SOC indicators, and parallel expandability up to 15–16 modules.',
    applications:
      'Designed for utility rooms, under-staircase plant spaces, and residential garages across Nairobi, Kiambu, Mombasa, and Kisumu.',
    buyingGuide:
      'Ensure the mounting wall is solid masonry and match 25.6V batteries to 24V inverters or 51.2V batteries to 48V hybrid inverters.',
  },
  'water-pumps': {
    h1: 'Solar Water Pumps in Kenya — Doyin Submersible Borehole & Surface Pumps',
    title: 'Solar Water Pumps in Kenya | Shantis Designs',
    description:
      'Buy genuine Doyin AC/DC hybrid solar submersible borehole pumps, DC well pumps & surface booster pumps in Kenya. High head, MPPT controller & warranty.',
    intro:
      'Shantis Designs stocks 60+ models of Doyin solar submersible borehole pumps, AC/DC hybrid deep-well pumps, stainless steel impellers, and automatic pressure booster pumps engineered for Kenyan boreholes, shallow wells, rivers, and dam irrigation.',
    applications:
      'Delivers zero-fuel water pumping for agricultural drip/sprinkler irrigation, livestock ranches, community boreholes, and residential elevated storage tanks in Meru, Machakos, Isiolo, Nakuru, Kajiado, and nationwide.',
    buyingGuide:
      'To size a solar borehole pump accurately, verify two figures from your borehole completion report: Total Dynamic Head (vertical borehole depth + tank elevation + friction loss in meters) and required daily flow rate (m³/hour). AC/DC hybrid Doyin pumps allow solar operation by day and optional KPLC/generator blending at night.',
  },
  'solar-power-backup': {
    h1: 'Solar Power Backup Systems & Portable Power Stations in Kenya',
    title: 'Solar Power Backup Systems in Kenya | Shantis Designs',
    description:
      'Shop complete solar power backup systems and EcoFlow portable power stations in Kenya. Silent, zero-emission KPLC blackout backup for homes & offices.',
    intro:
      'Eliminate noisy petrol generators and KPLC power blackouts with our turnkey solar power backup systems and EcoFlow portable LiFePO4 power stations.',
    applications:
      'Provides instant plug-and-play or hardwired backup for apartments, home offices, medical clinics, retail POS terminals, and rural homes.',
    buyingGuide:
      'Portable EcoFlow River and Delta units require zero permanent wiring and recharge in under 90 minutes, whereas wall-mounted hybrid inverter + lithium battery systems integrate directly into your main distribution board.',
  },
  'ecoflow-powerback-up': {
    h1: 'EcoFlow Portable Power Stations in Kenya — River 2, Delta 2 & Delta Pro',
    title: 'EcoFlow Power Stations in Kenya | Shantis Designs',
    description:
      'Authorized supplier of EcoFlow River 2, Delta 2, Delta 2 Max & Delta Pro portable solar power stations in Kenya. Fast X-Stream charging & LiFePO4 battery.',
    intro:
      'EcoFlow portable power stations combine long-life LFP battery chemistry, ultra-fast X-Stream AC charging, and direct solar MPPT input in a compact mobile power hub.',
    applications:
      'Ideal for Nairobi apartments, remote work laptops and Starlink routers, outdoor photography, camping, and emergency medical refrigeration.',
    buyingGuide:
      'River 2 series (256Wh–768Wh) suits laptops, routers, lights, and TVs; Delta 2 and Delta Pro series (1024Wh–3600Wh+) power refrigerators, microwaves, coffee makers, and heavy home appliances.',
  },
  'solar-lights': {
    h1: 'Solar Street Lights & Floodlights in Kenya — ALLTOP IP65 LED Lighting',
    title: 'Solar Lighting Solutions in Kenya | Shantis Designs',
    description:
      'Shop ALLTOP 50W, 100W, 200W, 300W & 400W IP65 solar street lights and LED solar floodlights in Kenya. Dusk-to-dawn sensors, remote control & LiFePO4 battery.',
    intro:
      'Our ALLTOP solar street lights and high-lumen solar floodlights integrate monocrystalline solar charging panels, deep-cycle lithium batteries, microwave motion/dusk-to-dawn optical sensors, and die-cast aluminum IP65 housings.',
    applications:
      'Provides zero-bill perimeter security lighting for residential compounds, estates, parking lots, county roads, schools, and industrial warehouses.',
    buyingGuide:
      'Choose 50W–100W solar floodlights for residential gates, courtyards, and domestic security; and 100W–300W ALLTOP solar street lights for driveways, estate roads, and commercial perimeters.',
  },
  'solar-led-flood-light': {
    h1: 'Solar LED Floodlights in Kenya — High-Lumen IP65 Outdoor Security Lights',
    title: 'Solar LED Floodlights in Kenya | Shantis Designs',
    description:
      'Buy ALLTOP IP65 solar LED floodlights in Kenya (50W, 100W, 200W & 300W). Automatic dusk-to-dawn sensor, remote control, monocrystalline panel & warranty.',
    intro:
      'Heavy-duty IP65 waterproof solar LED floodlights with detach-cable solar panels allow flexible indoor or shaded-eave lamp placement while mounting the solar panel in full Kenyan sunlight.',
    applications:
      'Compound security, signage lighting, farm sheds, garages, and outdoor verandas.',
    buyingGuide:
      'Mount the detached solar panel facing north/equator at a 10°–15° tilt free from tree or roof shading for full overnight autonomy.',
  },
};

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripTags(value: unknown): string {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildOptimalTitle(rawTitle: string, suffix = 'Shantis Designs'): string {
  const clean = stripTags(rawTitle);
  const withBrand = clean.includes('Shantis') ? clean : `${clean} | ${suffix}`;
  if (withBrand.length <= 60) return withBrand;
  if (clean.length <= 60) return clean;
  return `${clean.slice(0, 57).trim().replace(/[-–—|,:;]+$/, '')}...`;
}

export function buildOptimalDescription(rawDesc: string, fallback: string): string {
  const clean = stripTags(rawDesc || fallback);
  if (clean.length >= 115 && clean.length <= 158) {
    return clean;
  }
  if (clean.length > 158) {
    const clipped = clean.slice(0, 155);
    const lastSpace = clipped.lastIndexOf(' ');
    return `${(lastSpace > 110 ? clipped.slice(0, lastSpace) : clipped).replace(/[.,;:|-]+$/, '')}.`;
  }
  const combined = `${clean} Shop EPRA Cat CV & V1 certified solar equipment at Shantis Designs Kenya.`.trim();
  if (combined.length <= 158) return combined;
  return combined.slice(0, 155).trim().replace(/[.,;:|-]+$/, '') + '.';
}

export function productMatchesCategory(p: Product, cat: Category): boolean {
  if (p.category_id === cat.id) return true;
  if ((p.category_name || '').toLowerCase() === cat.name.toLowerCase()) return true;
  if (p.categories?.some((c) => c.toLowerCase() === cat.name.toLowerCase())) return true;
  const slugWords = cat.slug.toLowerCase().replace(/-/g, ' ');
  if ((p.category_name || '').toLowerCase().includes(slugWords)) return true;
  if (p.tags?.some((t) => t.toLowerCase().includes(slugWords))) return true;
  if (p.name.toLowerCase().includes(slugWords)) return true;
  return false;
}

export function getBaseOrganizationGraph(ogImage: string): Record<string, unknown>[] {
  const fullImage = ogImage.startsWith('http') ? ogImage : `${BASE_URL}${ogImage}`;
  return [
    {
      '@type': ['Organization', 'LocalBusiness'],
      '@id': `${BASE_URL}/#organization`,
      name: 'Shantis Designs Solar Solutions',
      legalName: 'Shantis Designs Limited',
      url: `${BASE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/assets/aistudio/pdf-logo__1__3934e2bd.jpg`,
        width: 512,
        height: 512,
      },
      image: fullImage,
      description:
        'EPRA Contractor Category CV & Vendor Category V1 licensed solar engineering, procurement, construction (EPC) and equipment distribution company in Nairobi, Kenya.',
      telephone: '+254115521631',
      email: 'info@shantis.co.ke',
      priceRange: 'KES 150 - KES 430,000',
      currenciesAccepted: 'KES',
      paymentAccepted: 'Lipa na M-Pesa, EFT, RTGS, Cash',
      address: [
        {
          '@type': 'PostalAddress',
          streetAddress: 'Dev Towers, 2nd Floor, Biashara Street',
          addressLocality: 'Nairobi',
          postalCode: '00505',
          postOfficeBoxNumber: 'P.O Box 21377 – 00505',
          addressCountry: 'KE',
        },
        {
          '@type': 'PostalAddress',
          streetAddress: 'Royal King Building, Luthuli Street',
          addressLocality: 'Nairobi',
          postalCode: '00505',
          addressCountry: 'KE',
        },
      ],
      geo: {
        '@type': 'GeoCoordinates',
        latitude: -1.2841,
        longitude: 36.8285,
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+254-115-521-631',
          contactType: 'customer service',
          email: 'info@shantis.co.ke',
          areaServed: 'KE',
          availableLanguage: ['English', 'Swahili'],
        },
      ],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '08:00',
          closes: '18:00',
        },
      ],
      areaServed: [
        { '@type': 'Country', name: 'Kenya' },
        { '@type': 'City', name: 'Nairobi' },
        { '@type': 'City', name: 'Ruiru' },
        { '@type': 'City', name: 'Mombasa' },
        { '@type': 'City', name: 'Kisumu' },
        { '@type': 'City', name: 'Meru' },
        { '@type': 'City', name: 'Nakuru' },
        { '@type': 'City', name: 'Isiolo' },
        { '@type': 'City', name: 'Machakos' },
      ],
      sameAs: [
        'https://g.page/r/CVAYv1cTmiLaEAE/review',
        'https://www.google.com/maps/place/Shantis+Designs+Solar+Solutions/@-1.2842386,36.8253148,17z',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: `${BASE_URL}/`,
      name: 'Shantis Designs Solar Solutions',
      publisher: { '@id': `${BASE_URL}/#organization` },
      creator: {
        '@type': 'Organization',
        name: 'Thinkers Arcade',
        url: THINKERS_ARCADE_URL,
      },
      sdPublisher: {
        '@type': 'Organization',
        name: 'Thinkers Arcade',
        url: THINKERS_ARCADE_URL,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${BASE_URL}/shop/?s={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];
}

function buildHeaderNavHtml(categories: Category[]): string {
  const topCats = categories.slice(0, 12);
  return `
  <header class="ssr-seo-header">
    <div class="ssr-brand-bar">
      <a href="${BASE_URL}/"><strong>Shantis Designs Solar Solutions</strong> — EPRA Cat CV &amp; V1 Solar EPC Contractor Kenya</a>
      <span> | Developed &amp; Managed by <a href="${THINKERS_ARCADE_URL}" target="_blank" rel="noopener">Thinkers Arcade</a></span>
    </div>
    <nav aria-label="Primary Solar Navigation">
      <ul>
        <li><a href="${BASE_URL}/">Home</a></li>
        <li><a href="${BASE_URL}/shop/">Solar Equipment Shop</a></li>
        <li><a href="${BASE_URL}/product-category/solar-panels/">Solar Panels in Kenya</a></li>
        <li><a href="${BASE_URL}/product-category/solar-inverters/">Hybrid Solar Inverters</a></li>
        <li><a href="${BASE_URL}/product-category/solar-batteries/">Lithium Solar Batteries</a></li>
        <li><a href="${BASE_URL}/product-category/water-pumps/">Solar Water Pumps</a></li>
        <li><a href="${BASE_URL}/product-category/solar-lights/">Solar Street &amp; Flood Lights</a></li>
        <li><a href="${BASE_URL}/product-category/solar-power-backup/">Solar Power Backup Systems</a></li>
        <li><a href="${BASE_URL}/solar-installation-kenya/">Solar Installation Services Kenya</a></li>
        <li><a href="${BASE_URL}/projects/">Installed Solar Projects Portfolio</a></li>
        <li><a href="${BASE_URL}/blog/">Solar Engineering Blog &amp; Guides</a></li>
        <li><a href="${BASE_URL}/about/">About Shantis Designs</a></li>
        <li><a href="${BASE_URL}/contact-2/">Contact &amp; Nairobi Showrooms</a></li>
      </ul>
    </nav>
    <nav aria-label="Product Categories Directory">
      <ul>
        ${topCats
          .map(
            (c) =>
              `<li><a href="${BASE_URL}/product-category/${escapeHtml(c.slug)}/">${escapeHtml(
                c.name
              )}</a></li>`
          )
          .join('')}
      </ul>
    </nav>
  </header>`;
}

function buildFooterHtml(categories: Category[], projects: Project[], articles: Article[]): string {
  return `
  <footer class="ssr-seo-footer">
    <section>
      <h2>Shantis Designs Limited — Verified Nairobi Offices &amp; Nationwide Dispatch</h2>
      <p><strong>Head Office:</strong> Dev Towers, 2nd Floor, Biashara Street, Nairobi, Kenya (P.O Box 21377 – 00505).</p>
      <p><strong>Showroom:</strong> Royal King Building, Luthuli Street, Nairobi, Kenya.</p>
      <p><strong>Telephone &amp; WhatsApp:</strong> <a href="tel:+254115521631">+254 115 521 631</a> | <strong>Email:</strong> <a href="mailto:info@shantis.co.ke">info@shantis.co.ke</a></p>
      <p><strong>Licensing:</strong> Energy and Petroleum Regulatory Authority (EPRA) Solar PV Contractor Category CV &amp; Vendor Category V1; National Construction Authority (NCA) Electrical Engineering Contractor.</p>
    </section>
    <nav aria-label="All Solar Equipment Categories">
      <h3>Solar Product Categories in Kenya</h3>
      <ul>
        ${categories
          .map(
            (c) =>
              `<li><a href="${BASE_URL}/product-category/${escapeHtml(c.slug)}/">${escapeHtml(
                c.name
              )} in Kenya</a></li>`
          )
          .join('')}
      </ul>
    </nav>
    <nav aria-label="Regional Solar Installation Services">
      <h3>Regional Solar Installation Hubs in Kenya</h3>
      <ul>
        <li><a href="${BASE_URL}/solar-installation-kenya/">Solar Installation Services in Kenya (47 Counties)</a></li>
        <li><a href="${BASE_URL}/solar-installation-nairobi/">Solar Installation in Nairobi, Ruiru &amp; Kiambu</a></li>
        <li><a href="${BASE_URL}/solar-installation-mombasa/">Solar Installation in Mombasa, Nyali, Diani &amp; Kilifi</a></li>
        <li><a href="${BASE_URL}/solar-installation-kisumu/">Solar Installation in Kisumu &amp; Western Kenya</a></li>
        <li><a href="${BASE_URL}/solar-installation-meru/">Solar Borehole Pumps &amp; Installation in Meru</a></li>
        <li><a href="${BASE_URL}/solar-installation-nakuru/">Solar Installation &amp; Water Heating in Nakuru &amp; Naivasha</a></li>
        <li><a href="${BASE_URL}/solar-installation-isiolo/">Off-Grid Solar &amp; Borehole Pumps in Isiolo</a></li>
        <li><a href="${BASE_URL}/solar-installation-machakos/">Solar Borehole Pumps &amp; Home Backup in Machakos</a></li>
      </ul>
    </nav>
    <nav aria-label="Featured Solar Case Studies and Articles">
      <h3>Featured Solar Case Studies &amp; Engineering Guides</h3>
      <ul>
        ${projects
          .slice(0, 8)
          .map(
            (pr) =>
              `<li><a href="${BASE_URL}/portfolio/${escapeHtml(pr.slug)}/">${escapeHtml(
                pr.title
              )} (${escapeHtml(pr.location)})</a></li>`
          )
          .join('')}
        ${articles
          .map(
            (a) =>
              `<li><a href="${BASE_URL}/blog/${escapeHtml(a.slug)}/">${escapeHtml(a.title)}</a></li>`
          )
          .join('')}
      </ul>
    </nav>
    <nav aria-label="Company and Legal Pages">
      <ul>
        <li><a href="${BASE_URL}/about/">About Shantis Designs Limited</a></li>
        <li><a href="${BASE_URL}/contact-2/">Contact Us &amp; Showroom Locations</a></li>
        <li><a href="${BASE_URL}/terms-and-conditions/">Terms &amp; Conditions of Sale &amp; Warranty</a></li>
        <li><a href="${BASE_URL}/privacy-policy/">Privacy Policy &amp; Kenya Data Protection Act Compliance</a></li>
        <li><a href="${BASE_URL}/sitemap.xml">XML Sitemap</a></li>
      </ul>
    </nav>
    <div class="ssr-copyright">
      <p>&copy; ${new Date().getFullYear()} Shantis Designs Limited (trading as Shantis Solar Solutions). All rights reserved.</p>
      <p>Website Developed, Engineered &amp; Managed by <a href="${THINKERS_ARCADE_URL}" target="_blank" rel="noopener">Thinkers Arcade (www.thinkersarcade.co.ke)</a></p>
    </div>
  </footer>`;
}

function buildBreadcrumbSchema(items: Array<{ name: string; url: string }>): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildBreadcrumbHtml(items: Array<{ name: string; url: string }>): string {
  return `<nav aria-label="Breadcrumb"><ol>${items
    .map(
      (item, idx) =>
        `<li>${
          idx < items.length - 1
            ? `<a href="${escapeHtml(item.url)}">${escapeHtml(item.name)}</a>`
            : `<span aria-current="page">${escapeHtml(item.name)}</span>`
        }</li>`
    )
    .join(' / ')}</ol></nav>`;
}

export const KENYA_SOLAR_FAQS = [
  {
    q: 'Which solar inverter is suitable for a home in Kenya?',
    a: 'For a 2-to-3 bedroom Kenyan home running LED lighting, TV, Wi-Fi, laptops, and a standard refrigerator, a 3kVA–3.5kVA 24V pure sine wave hybrid inverter (such as Must PV1800 or Growatt SPF 3500 ES) is suitable. For a 3-to-5 bedroom home running kitchen appliances, microwave, booster pump, and washing machine, a 5kW–6kW 48V hybrid inverter (Growatt, Deye SUN-5K-SG03LP1, or Must PV1900) paired with a 51.2V LiFePO4 battery is recommended.',
  },
  {
    q: 'What size solar battery do I need?',
    a: 'A 25.6V 100Ah (2.56kWh) LiFePO4 battery supports essential evening lighting, electronics, and Wi-Fi for 8–10 hours. A 51.2V 100Ah (5.12kWh) LithiumValley W5-E5 battery covers a standard 3-bedroom household overnight. Larger residences or homes running heavy evening loads benefit from 10.24kWh (two 5.12kWh units in parallel) or a 16kWh LithiumValley W16-E5 smart battery bank.',
  },
  {
    q: 'How much does solar installation cost in Kenya?',
    a: 'In Kenya, individual Tier-1 solar panels range from KES 3,000 (Horay 100W) to KES 12,400 (Horay 620W N-Type). Portable EcoFlow power backups start from KES 27,250. Complete 3kVA–3.7kWp residential hybrid systems with lithium storage typically range from KES 145,000 to KES 240,000, while 5kW–10kW hybrid systems with 5.12kWh–16kWh LithiumValley batteries range from KES 280,000 to KES 680,000 depending on roof structure and load profile.',
  },
  {
    q: 'What is the difference between hybrid and off-grid inverters?',
    a: 'A hybrid solar inverter blends solar PV array power, battery storage, and the KPLC grid simultaneously—prioritizing solar energy first, storing excess energy in LiFePO4 batteries, and automatically switching in under 10 milliseconds during KPLC blackouts. An off-grid solar inverter operates independently of KPLC where grid power is unavailable or unreliable, relying on solar panels and battery banks with optional backup generator input.',
  },
  {
    q: 'Which solar water pump is suitable for boreholes?',
    a: 'Doyin stainless-steel solar submersible borehole pumps (3SD, 4SD, and 6SD AC/DC hybrid and DC series) are engineered specifically for Kenyan boreholes. Selection depends on your borehole Total Dynamic Head (depth in meters) and required yield (m³/hour). For depths of 40m–120m, 1HP–2HP Doyin DC or AC/DC hybrid pumps powered by 4 to 10 Horay 445W–585W panels are ideal; deep boreholes (130m–300m+) utilize 3HP–10HP AC/DC hybrid Doyin submersible pumps.',
  },
];

export function resolveSeoRoute(
  rawPath: string,
  query: Record<string, any>,
  dataset: SeoDataset
): ResolvedSeoPage {
  const { products, categories, projects, articles } = dataset;
  const cleanPath = (rawPath || '/').replace(/\/+$/, '') || '/';
  const hasSearchOrFilterParams = Boolean(
    query &&
      (query.s !== undefined ||
        query.post_type !== undefined ||
        query.filter !== undefined ||
        query.sort !== undefined ||
        query.orderby !== undefined ||
        query['add-to-cart'] !== undefined)
  );

  // 1. Canonical 301 Redirects for legacy / duplicate paths
  const directRedirects: Record<string, string> = {
    '/contact': '/contact-2/',
    '/about-us': '/about/',
    '/insights': '/blog/',
    '/terms': '/terms-and-conditions/',
    '/privacy': '/privacy-policy/',
    '/kenya-solar-hubs': '/solar-installation-kenya/',
    '/portfolio': '/projects/',
  };
  if (directRedirects[cleanPath]) {
    return {
      statusCode: 301,
      redirectUrl: `${BASE_URL}${directRedirects[cleanPath]}`,
      canonicalUrl: `${BASE_URL}${directRedirects[cleanPath]}`,
      robots: 'noindex, follow',
      title: 'Redirecting | Shantis Designs',
      description: 'Redirecting to canonical URL.',
      ogType: 'website',
      ogImage: `${BASE_URL}/wp-content/uploads/2025/12/PV36PRO-4-6-01-1.jpg`,
      h1: 'Redirecting',
      pageType: 'utility',
      bodyHtml: '',
      jsonLd: {},
    };
  }

  // Nested category path /product-category/parent/child -> 301 to /product-category/child/
  if (cleanPath.startsWith('/product-category/')) {
    const segs = cleanPath.replace('/product-category/', '').split('/').filter(Boolean);
    if (segs.length > 1) {
      const childSlug = segs[segs.length - 1];
      return {
        statusCode: 301,
        redirectUrl: `${BASE_URL}/product-category/${childSlug}/`,
        canonicalUrl: `${BASE_URL}/product-category/${childSlug}/`,
        robots: 'noindex, follow',
        title: 'Redirecting | Shantis Designs',
        description: 'Redirecting to canonical category URL.',
        ogType: 'website',
        ogImage: `${BASE_URL}/wp-content/uploads/2025/12/PV36PRO-4-6-01-1.jpg`,
        h1: 'Redirecting',
        pageType: 'utility',
        bodyHtml: '',
        jsonLd: {},
      };
    }
  }

  // Legacy /shop/:productSlug -> 301 to /product/:productSlug/
  if (cleanPath.startsWith('/shop/')) {
    const subSlug = cleanPath.replace('/shop/', '').split('/')[0];
    const matchedProd = products.find((p) => p.slug.toLowerCase() === subSlug.toLowerCase());
    if (matchedProd) {
      return {
        statusCode: 301,
        redirectUrl: `${BASE_URL}/product/${matchedProd.slug}/`,
        canonicalUrl: `${BASE_URL}/product/${matchedProd.slug}/`,
        robots: 'noindex, follow',
        title: 'Redirecting | Shantis Designs',
        description: 'Redirecting to canonical product URL.',
        ogType: 'product',
        ogImage: `${BASE_URL}${matchedProd.image_url}`,
        h1: matchedProd.name,
        pageType: 'utility',
        bodyHtml: '',
        jsonLd: {},
      };
    }
  }

  const defaultOgImage = `${BASE_URL}/wp-content/uploads/2025/12/PV36PRO-4-6-01-1.jpg`;
  const robotsBase = hasSearchOrFilterParams
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  // ============================================================================
  // HOMEPAGE (/)
  // ============================================================================
  if (cleanPath === '/') {
    const canonicalUrl = `${BASE_URL}/`;
    const title = 'Shantis Designs | Solar Solutions & Installation Kenya';
    const description =
      'EPRA Cat CV & V1 licensed solar contractor in Kenya. Shop Tier-1 solar panels, hybrid inverters, LithiumValley batteries, EcoFlow backups & borehole pumps.';
    const h1 = 'Shantis Designs Solar Solutions — EPRA Licensed Solar Panels, Inverters, Lithium Batteries & Borehole Pumps in Kenya';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([{ name: 'Home', url: canonicalUrl }]),
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: KENYA_SOLAR_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([{ name: 'Home', url: canonicalUrl }])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p><strong>Shantis Designs Limited</strong> (trading as <strong>Shantis Designs Solar Solutions</strong>) is an Energy and Petroleum Regulatory Authority (EPRA) Contractor Category CV and Vendor Category V1 licensed solar EPC engineering and equipment distribution company headquartered in Nairobi, Kenya. We supply, design, and commission Tier-1 monocrystalline and N-Type bifacial solar panels, Growatt, Deye, and Must hybrid solar inverters, LithiumValley 5.12kWh to 16kWh LiFePO4 battery banks, EcoFlow portable power stations, ALLTOP IP65 solar lighting, and Doyin submersible solar borehole water pumps across all 47 Kenyan counties.</p>

          <section>
            <h2>Shop Solar Equipment by Category in Kenya</h2>
            <p>Explore our complete inventory of EPRA-approved solar hardware available for same-day pickup at Royal King Building (Luthuli Street) and Dev Towers (Biashara Street), Nairobi, or insured countrywide dispatch:</p>
            <ul>
              ${categories
                .map(
                  (c) =>
                    `<li><a href="${BASE_URL}/product-category/${escapeHtml(c.slug)}/"><strong>${escapeHtml(
                      c.name
                    )} in Kenya</strong></a> — ${escapeHtml(
                      stripTags(
                        c.description ||
                          `Genuine ${c.name} supplied with official manufacturer warranty by Shantis Designs.`
                      )
                    )}</li>`
                )
                .join('')}
            </ul>
          </section>

          <section>
            <h2>Complete Solar Equipment Catalogue &amp; Verified Prices in Kenya</h2>
            <p>Browse all ${products.length} genuine solar panels, hybrid inverters, lithium batteries, solar water pumps, and lighting products in stock:</p>
            <ul>
              ${products
                .map((p) => {
                  const pr = p.sale_price || p.price;
                  return `<li><a href="${BASE_URL}/product/${escapeHtml(p.slug)}/">${escapeHtml(
                    p.name
                  )}</a> — KES ${Number(pr).toLocaleString()} (${escapeHtml(
                    p.category_name || 'Solar Equipment'
                  )}, SKU: ${escapeHtml(p.sku)})</li>`;
                })
                .join('')}
            </ul>
          </section>

          <section>
            <h2>EPRA Category CV &amp; V1 Solar Installation Services in Kenya</h2>
            <p>Our in-house EPRA-licensed solar engineers execute residential hybrid backup installations, structural steel solar carports, pressurized solar water heating, commercial C&amp;I rooftop plants, and borehole pump solarization across Kenya:</p>
            <ul>
              <li><a href="${BASE_URL}/solar-installation-kenya/">Solar Installation Services in Kenya — Nationwide EPC Hub</a></li>
              <li><a href="${BASE_URL}/solar-installation-nairobi/">Residential &amp; Carport Solar Installation in Nairobi, Ruiru &amp; Kiambu</a></li>
              <li><a href="${BASE_URL}/solar-installation-mombasa/">Coastal Hybrid Solar &amp; AC Backup Installation in Mombasa, Nyali &amp; Diani</a></li>
              <li><a href="${BASE_URL}/solar-installation-kisumu/">Hybrid Solar Power Backup &amp; Borehole Pumps in Kisumu &amp; Western Kenya</a></li>
              <li><a href="${BASE_URL}/solar-installation-meru/">Solar Borehole Water Pump &amp; Home Solar Installation in Meru</a></li>
              <li><a href="${BASE_URL}/solar-installation-nakuru/">Off-Grid Solar &amp; Evacuated Tube Water Heating in Nakuru, Gilgil &amp; Naivasha</a></li>
              <li><a href="${BASE_URL}/solar-installation-isiolo/">ASAL Deep Borehole Solar Pumping &amp; Off-Grid Mini-Grids in Isiolo</a></li>
              <li><a href="${BASE_URL}/solar-installation-machakos/">Borehole Solarization &amp; Residential Hybrid Solar in Machakos &amp; Kitui</a></li>
            </ul>
          </section>

          <section>
            <h2>Featured Kenyan Solar Installation Projects &amp; Case Studies</h2>
            <ul>
              ${projects
                .map(
                  (pr) =>
                    `<li><a href="${BASE_URL}/portfolio/${escapeHtml(pr.slug)}/"><strong>${escapeHtml(
                      pr.title
                    )}</strong> (${escapeHtml(pr.location)} — ${escapeHtml(
                      pr.system_size
                    )})</a>: ${escapeHtml(stripTags(pr.description).slice(0, 180))}...</li>`
                )
                .join('')}
            </ul>
          </section>

          <section>
            <h2>Solar Engineering Guides &amp; Technical Articles</h2>
            <ul>
              ${articles
                .map(
                  (a) =>
                    `<li><a href="${BASE_URL}/blog/${escapeHtml(a.slug)}/"><strong>${escapeHtml(
                      a.title
                    )}</strong></a> — ${escapeHtml(stripTags(a.excerpt || a.meta_description))}</li>`
                )
                .join('')}
            </ul>
          </section>

          <section>
            <h2>Frequently Asked Questions About Solar Power in Kenya</h2>
            ${KENYA_SOLAR_FAQS.map(
              (f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`
            ).join('')}
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'home',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // SHOP ARCHIVE (/shop/)
  // ============================================================================
  if (cleanPath === '/shop') {
    const canonicalUrl = `${BASE_URL}/shop/`;
    const title = 'Solar Equipment Shop in Kenya | Shantis Designs';
    const description =
      'Shop 170+ genuine solar panels, Growatt, Deye & Must hybrid inverters, LithiumValley LiFePO4 batteries, EcoFlow backups & Doyin borehole pumps in Kenya.';
    const h1 = 'Solar Equipment Shop in Kenya — Panels, Hybrid Inverters, Lithium Batteries & Water Pumps';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Shop', url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Solar Equipment Shop', url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p>Welcome to the official Shantis Designs Solar Solutions catalogue. Every solar panel, hybrid inverter, LiFePO4 lithium battery, portable power station, solar floodlight, and submersible borehole pump is backed by our EPRA Vendor Category V1 and Contractor Category CV warranty with immediate dispatch from Nairobi across all 47 counties in Kenya.</p>

          <section>
            <h2>Browse by Solar Equipment Category</h2>
            <ul>
              ${categories
                .map(
                  (c) =>
                    `<li><a href="${BASE_URL}/product-category/${escapeHtml(c.slug)}/">${escapeHtml(
                      c.name
                    )}</a></li>`
                )
                .join('')}
            </ul>
          </section>

          <section>
            <h2>All Available Solar Products in Stock (${products.length} Items)</h2>
            <ul>
              ${products
                .map((p) => {
                  const pr = p.sale_price || p.price;
                  return `<li><a href="${BASE_URL}/product/${escapeHtml(p.slug)}/"><strong>${escapeHtml(
                    p.name
                  )}</strong></a> — KES ${Number(pr).toLocaleString()} | SKU: ${escapeHtml(
                    p.sku
                  )} | Category: ${escapeHtml(p.category_name)}</li>`;
                })
                .join('')}
            </ul>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'shop',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // PRODUCT CATEGORY PAGES (/product-category/:slug/)
  // ============================================================================
  if (cleanPath.startsWith('/product-category/')) {
    const slug = cleanPath.replace('/product-category/', '').split('/')[0].toLowerCase();
    const cat = categories.find((c) => c.slug.toLowerCase() === slug);
    if (!cat) {
      return buildNotFoundPage(cleanPath, dataset);
    }

    const canonicalUrl = `${BASE_URL}/product-category/${cat.slug}/`;
    const editorial = CATEGORY_EDITORIAL_GUIDES[cat.slug];
    const h1 = editorial?.h1 || `${cat.name} in Kenya — Prices, Specifications & Installation`;
    const title =
      editorial?.title || buildOptimalTitle(`${cat.name} in Kenya`, 'Shantis Designs');
    const description =
      editorial?.description ||
      buildOptimalDescription(
        cat.description || '',
        `Shop genuine ${cat.name} in Kenya at competitive prices. EPRA Cat CV & V1 warranty and fast countrywide delivery from Shantis Designs Nairobi.`
      );
    const ogImage = cat.image_url ? `${BASE_URL}${cat.image_url}` : defaultOgImage;

    const matchingProducts = products.filter((p) => productMatchesCategory(p, cat));
    const displayProducts = matchingProducts.length > 0 ? matchingProducts : products.slice(0, 24);
    const relatedCategories = categories.filter((c) => c.slug !== cat.slug).slice(0, 10);

    const graph = [
      ...getBaseOrganizationGraph(ogImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Shop', url: `${BASE_URL}/shop/` },
        { name: cat.name, url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Shop', url: `${BASE_URL}/shop/` },
          { name: cat.name, url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p>${escapeHtml(
            editorial?.intro ||
              cat.description ||
              `Shantis Designs Limited is a licensed EPRA Category CV & V1 distributor and installer of genuine ${cat.name} in Kenya, serving residential, commercial, and agricultural clients from our Nairobi showrooms at Luthuli Street and Biashara Street.`
          )}</p>

          <section>
            <h2>Applications &amp; Technical Buying Guide for ${escapeHtml(cat.name)} in Kenya</h2>
            <p>${escapeHtml(
              editorial?.applications ||
                `${cat.name} from Shantis Designs are engineered for tropical East African temperatures, KPLC grid stability requirements, and long-term cycle reliability across all 47 Kenyan counties.`
            )}</p>
            <p>${escapeHtml(
              editorial?.buyingGuide ||
                `When comparing ${cat.name} in Kenya, verify voltage compatibility (12V, 24V, 48V, or three-phase 400V), continuous power ratings, warranty coverage, and EPRA compliance. Contact our engineering team on +254 115 521 631 for free load sizing.`
            )}</p>
          </section>

          <section>
            <h2>Available ${escapeHtml(cat.name)} &amp; Prices in Kenya (${displayProducts.length} Models)</h2>
            <ul>
              ${displayProducts
                .map((p) => {
                  const pr = p.sale_price || p.price;
                  return `<li>
                    <h3><a href="${BASE_URL}/product/${escapeHtml(p.slug)}/">${escapeHtml(p.name)}</a></h3>
                    <p><strong>Price:</strong> KES ${Number(pr).toLocaleString()} | <strong>SKU:</strong> ${escapeHtml(
                      p.sku
                    )} | <strong>Availability:</strong> ${
                      p.stock_status === 'outofstock' ? 'Out of Stock' : 'In Stock'
                    } | <strong>Warranty:</strong> ${escapeHtml(
                      p.warranty || 'Official Manufacturer Warranty'
                    )}</p>
                    <p>${escapeHtml(stripTags(p.shortDescription || p.description).slice(0, 220))}</p>
                  </li>`;
                })
                .join('')}
            </ul>
          </section>

          <section>
            <h2>Related Solar Equipment Categories</h2>
            <ul>
              ${relatedCategories
                .map(
                  (rc) =>
                    `<li><a href="${BASE_URL}/product-category/${escapeHtml(rc.slug)}/">${escapeHtml(
                      rc.name
                    )} in Kenya</a></li>`
                )
                .join('')}
            </ul>
          </section>

          <section>
            <h2>Solar Installation Services &amp; Educational Guides</h2>
            <ul>
              <li><a href="${BASE_URL}/solar-installation-kenya/">Professional EPRA Solar Installation Services in Kenya</a></li>
              <li><a href="${BASE_URL}/projects/">View Our Completed Solar Installation Projects</a></li>
              ${articles
                .map(
                  (a) =>
                    `<li><a href="${BASE_URL}/blog/${escapeHtml(a.slug)}/">${escapeHtml(
                      a.title
                    )}</a></li>`
                )
                .join('')}
            </ul>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage,
      h1,
      pageType: 'category',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // INDIVIDUAL PRODUCT PAGES (/product/:slug/)
  // ============================================================================
  if (cleanPath.startsWith('/product/')) {
    const slug = cleanPath.replace('/product/', '').split('/')[0].toLowerCase();
    const product = products.find((p) => p.slug.toLowerCase() === slug);
    if (!product) {
      return buildNotFoundPage(cleanPath, dataset);
    }

    const canonicalUrl = `${BASE_URL}/product/${product.slug}/`;
    const priceVal = Number(product.sale_price || product.price || 0);
    const h1 = product.name;
    const title = buildOptimalTitle(product.name, 'Shantis Designs');
    const rawShort = stripTags(product.shortDescription || product.description || '');
    const description = buildOptimalDescription(
      `Buy ${product.name} in Kenya at KES ${priceVal.toLocaleString()}. ${rawShort}`,
      `Buy genuine ${product.name} (SKU: ${product.sku}) at KES ${priceVal.toLocaleString()} in Kenya. Official warranty & nationwide delivery by Shantis Designs.`
    );
    const ogImage = product.image_url
      ? product.image_url.startsWith('http')
        ? product.image_url
        : `${BASE_URL}${product.image_url}`
      : defaultOgImage;

    const matchedCat =
      categories.find(
        (c) =>
          c.id === product.category_id ||
          c.name.toLowerCase() === (product.category_name || '').toLowerCase()
      ) || categories[0];

    const brandName =
      product.specs?.['Brand / Manufacturer'] ||
      product.specs?.['Brand'] ||
      (product.name.toLowerCase().includes('horay')
        ? 'Horay Solar'
        : product.name.toLowerCase().includes('ja solar')
        ? 'JA Solar'
        : product.name.toLowerCase().includes('jinko')
        ? 'Jinko Solar'
        : product.name.toLowerCase().includes('doyin')
        ? 'Doyin'
        : product.name.toLowerCase().includes('ecoflow')
        ? 'EcoFlow'
        : product.name.toLowerCase().includes('lithium valley') ||
          product.name.toLowerCase().includes('lithiumvalley')
        ? 'Lithium Valley'
        : product.name.toLowerCase().includes('deye')
        ? 'Deye'
        : product.name.toLowerCase().includes('growatt')
        ? 'Growatt'
        : product.name.toLowerCase().includes('must')
        ? 'Must'
        : product.name.toLowerCase().includes('alltop')
        ? 'ALLTOP'
        : product.name.toLowerCase().includes('eastman')
        ? 'Eastman'
        : product.name.toLowerCase().includes('allgrand')
        ? 'Allgrand'
        : 'Shantis Solar');

    const relatedProducts = products
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.category_id === product.category_id || p.category_name === product.category_name)
      )
      .slice(0, 8);

    const specEntries = Object.entries(product.specs || {});

    const graph = [
      ...getBaseOrganizationGraph(ogImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Shop', url: `${BASE_URL}/shop/` },
        ...(matchedCat
          ? [
              {
                name: matchedCat.name,
                url: `${BASE_URL}/product-category/${matchedCat.slug}/`,
              },
            ]
          : []),
        { name: product.name, url: canonicalUrl },
      ]),
      {
        '@type': 'Product',
        '@id': `${canonicalUrl}#product`,
        name: product.name,
        sku: product.sku,
        mpn: product.sku,
        image: [ogImage],
        description: stripTags(product.description || product.shortDescription || product.name),
        category: product.category_name || matchedCat?.name || 'Solar Equipment',
        brand: {
          '@type': 'Brand',
          name: brandName,
        },
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'KES',
          price: priceVal,
          availability:
            product.stock_status === 'outofstock'
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {
            '@id': `${BASE_URL}/#organization`,
          },
        },
      },
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Shop', url: `${BASE_URL}/shop/` },
          ...(matchedCat
            ? [
                {
                  name: matchedCat.name,
                  url: `${BASE_URL}/product-category/${matchedCat.slug}/`,
                },
              ]
            : []),
          { name: product.name, url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <img src="${escapeHtml(product.image_url)}" alt="${escapeHtml(
            `${product.name} — ${brandName} ${product.category_name || 'Solar Equipment'} in Kenya`
          )}" width="600" height="600" />
          <p><strong>Price in Kenya:</strong> KES ${priceVal.toLocaleString()} ${
            product.regular_price && product.regular_price > priceVal
              ? `(Regular Price: KES ${Number(product.regular_price).toLocaleString()})`
              : ''
          }</p>
          <p><strong>Brand:</strong> ${escapeHtml(brandName)} | <strong>Model / SKU:</strong> ${escapeHtml(
            product.sku
          )} | <strong>Availability:</strong> ${
            product.stock_status === 'outofstock' ? 'Out of Stock' : `In Stock (${product.stock || 15} units available)`
          } | <strong>Warranty:</strong> ${escapeHtml(
            product.warranty || 'Official Kenya Manufacturer Warranty'
          )}</p>
          ${
            matchedCat
              ? `<p><strong>Category:</strong> <a href="${BASE_URL}/product-category/${escapeHtml(
                  matchedCat.slug
                )}/">${escapeHtml(matchedCat.name)}</a></p>`
              : ''
          }

          <section>
            <h2>Product Overview &amp; Technical Description</h2>
            <p>${escapeHtml(stripTags(product.description || product.shortDescription || product.name))}</p>
            ${
              product.shortDescription && product.shortDescription !== product.description
                ? `<p>${escapeHtml(stripTags(product.shortDescription))}</p>`
                : ''
            }
          </section>

          <section>
            <h2>Verified Technical Specifications — ${escapeHtml(product.name)}</h2>
            <table>
              <tbody>
                <tr><th>Product Name</th><td>${escapeHtml(product.name)}</td></tr>
                <tr><th>Brand / Manufacturer</th><td>${escapeHtml(brandName)}</td></tr>
                <tr><th>SKU / Part Number</th><td>${escapeHtml(product.sku)}</td></tr>
                <tr><th>Category</th><td>${escapeHtml(product.category_name || matchedCat?.name || 'Solar Equipment')}</td></tr>
                <tr><th>Price (KES)</th><td>KES ${priceVal.toLocaleString()}</td></tr>
                <tr><th>Stock Status</th><td>${product.stock_status === 'outofstock' ? 'Out of Stock' : 'In Stock'}</td></tr>
                <tr><th>Warranty Coverage</th><td>${escapeHtml(product.warranty || 'Official Manufacturer Warranty')}</td></tr>
                ${specEntries
                  .map(
                    ([k, v]) =>
                      `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </section>

          <section>
            <h2>Applications, Compatibility &amp; EPRA Installation Support in Kenya</h2>
            <p>This genuine <strong>${escapeHtml(product.name)}</strong> is supplied by <strong>Shantis Designs Limited</strong> (EPRA Contractor Category CV &amp; Vendor Category V1) for residential, commercial, and agricultural solar deployments across Kenya. Our engineering team provides load sizing, system compatibility verification, and professional installation across Nairobi, Ruiru, Kiambu, Mombasa, Kisumu, Meru, Nakuru, Isiolo, Machakos, and all 47 counties.</p>
            <ul>
              <li><a href="${BASE_URL}/solar-installation-kenya/">Request EPRA-Certified Solar Installation for ${escapeHtml(
                product.name
              )}</a></li>
              <li><a href="${BASE_URL}/contact-2/">Visit Our Nairobi Showrooms (Luthuli Street &amp; Biashara Street) or Request a Quote</a></li>
              <li><a href="${BASE_URL}/projects/">View Verified Kenyan Solar Case Studies Using Our Equipment</a></li>
            </ul>
          </section>

          <section>
            <h2>Related ${escapeHtml(product.category_name || 'Solar Equipment')} in Kenya</h2>
            <ul>
              ${relatedProducts
                .map((rp) => {
                  const rPrice = rp.sale_price || rp.price;
                  return `<li><a href="${BASE_URL}/product/${escapeHtml(rp.slug)}/">${escapeHtml(
                    rp.name
                  )}</a> — KES ${Number(rPrice).toLocaleString()} (SKU: ${escapeHtml(rp.sku)})</li>`;
                })
                .join('')}
            </ul>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'product',
      ogImage,
      h1,
      pageType: 'product',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // PROJECTS PORTFOLIO HUB (/projects/) & CASE STUDIES (/portfolio/:slug/)
  // ============================================================================
  if (cleanPath === '/projects' || cleanPath.startsWith('/portfolio/')) {
    const projectSlug = cleanPath.startsWith('/portfolio/')
      ? cleanPath.replace('/portfolio/', '').split('/')[0].toLowerCase()
      : null;

    if (projectSlug) {
      const project = projects.find((pr) => pr.slug.toLowerCase() === projectSlug);
      if (!project) {
        return buildNotFoundPage(cleanPath, dataset);
      }

      const canonicalUrl = `${BASE_URL}/portfolio/${project.slug}/`;
      const h1 = `${project.title} — ${project.location} (${project.system_size})`;
      const title = buildOptimalTitle(`${project.title} (${project.location})`, 'Shantis Designs');
      const description = buildOptimalDescription(
        project.description,
        `${project.title} in ${project.location} (${project.system_size}) engineered and installed by EPRA Category CV & V1 contractor Shantis Designs.`
      );
      const ogImage = project.image_url
        ? project.image_url.startsWith('http')
          ? project.image_url
          : `${BASE_URL}${project.image_url}`
        : defaultOgImage;

      const otherProjects = projects.filter((pr) => pr.id !== project.id);

      const graph = [
        ...getBaseOrganizationGraph(ogImage),
        buildBreadcrumbSchema([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Projects', url: `${BASE_URL}/projects/` },
          { name: project.title, url: canonicalUrl },
        ]),
        {
          '@type': 'Article',
          '@id': `${canonicalUrl}#case-study`,
          headline: h1,
          description: stripTags(project.description),
          image: [ogImage],
          datePublished: '2026-11-02',
          author: { '@id': `${BASE_URL}/#organization` },
          publisher: { '@id': `${BASE_URL}/#organization` },
          mainEntityOfPage: canonicalUrl,
        },
      ];

      const bodyHtml = `
        ${buildHeaderNavHtml(categories)}
        <main>
          ${buildBreadcrumbHtml([
            { name: 'Home', url: `${BASE_URL}/` },
            { name: 'Projects Portfolio', url: `${BASE_URL}/projects/` },
            { name: project.title, url: canonicalUrl },
          ])}
          <article>
            <h1>${escapeHtml(h1)}</h1>
            <img src="${escapeHtml(project.image_url)}" alt="${escapeHtml(
              `${project.title} — ${project.location} Solar Installation by Shantis Designs`
            )}" width="800" height="500" />
            <section>
              <h2>Project Technical Summary &amp; System Architecture</h2>
              <ul>
                <li><strong>Location:</strong> ${escapeHtml(project.location)}</li>
                <li><strong>Client / Sector:</strong> ${escapeHtml(project.client)} (${escapeHtml(
                  project.category_name || project.category
                )})</li>
                <li><strong>System Capacity:</strong> ${escapeHtml(project.system_size)}</li>
                <li><strong>Solar Array:</strong> ${escapeHtml(project.panels_count)}</li>
                <li><strong>Inverter Architecture:</strong> ${escapeHtml(project.inverter_specs)}</li>
                <li><strong>Battery / Storage / Pump Specs:</strong> ${escapeHtml(project.battery_specs)}</li>
                <li><strong>Impact &amp; KPLC Savings:</strong> ${escapeHtml(project.kplc_savings)}</li>
              </ul>
            </section>
            <section>
              <h2>Engineering Execution &amp; Commissioning Notes</h2>
              <p>${escapeHtml(stripTags(project.description))}</p>
            </section>
            <section>
              <h2>Related Solar Equipment Used in This Installation</h2>
              <ul>
                <li><a href="${BASE_URL}/product-category/solar-panels/">Shop Tier-1 Monocrystalline &amp; Bifacial Solar Panels</a></li>
                <li><a href="${BASE_URL}/product-category/solar-inverters/">Shop Growatt, Deye &amp; Must Hybrid Solar Inverters</a></li>
                <li><a href="${BASE_URL}/product-category/lithium-valley/">Shop LithiumValley 5kWh–16kWh LiFePO4 Solar Batteries</a></li>
                <li><a href="${BASE_URL}/product-category/water-pumps/">Shop Doyin Solar Borehole Water Pumps</a></li>
                <li><a href="${BASE_URL}/solar-installation-kenya/">Request a Similar EPRA Solar Installation Quote</a></li>
              </ul>
            </section>
            <section>
              <h2>More Verified Solar Installations by Shantis Designs</h2>
              <ul>
                ${otherProjects
                  .map(
                    (op) =>
                      `<li><a href="${BASE_URL}/portfolio/${escapeHtml(op.slug)}/">${escapeHtml(
                        op.title
                      )} — ${escapeHtml(op.location)} (${escapeHtml(op.system_size)})</a></li>`
                  )
                  .join('')}
              </ul>
            </section>
          </article>
        </main>
        ${buildFooterHtml(categories, projects, articles)}
      `;

      return {
        statusCode: 200,
        canonicalUrl,
        robots: robotsBase,
        title,
        description,
        ogType: 'article',
        ogImage,
        h1,
        pageType: 'project',
        bodyHtml,
        jsonLd: { '@context': 'https://schema.org', '@graph': graph },
      };
    }

    // /projects/ index
    const canonicalUrl = `${BASE_URL}/projects/`;
    const title = 'Solar Installation Projects in Kenya | Shantis Designs';
    const description =
      'Explore verified solar installation case studies in Kenya: Kenyatta Road hybrid & water heating, Ruiru 16kWh solar carport, Embakasi Growatt & borehole pumps.';
    const h1 = 'Installed Solar Projects & Engineering Case Studies in Kenya';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Projects', url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Projects Portfolio', url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p>Review our field-commissioned residential, commercial, solar carport, solar water heating, and borehole pumping installations executed across Nairobi, Ruiru, Kenyatta Road, Embakasi, Tatu City, Gilgil, Nakuru, Subukia, Machakos, and Meru by Shantis Designs Limited (EPRA Contractor Category CV &amp; Vendor Category V1).</p>
          <section>
            <h2>All Commissioned Solar Case Studies (${projects.length} Featured Projects)</h2>
            <ul>
              ${projects
                .map(
                  (pr) =>
                    `<li>
                      <h3><a href="${BASE_URL}/portfolio/${escapeHtml(pr.slug)}/">${escapeHtml(
                        pr.title
                      )} — ${escapeHtml(pr.location)}</a></h3>
                      <p><strong>System Size:</strong> ${escapeHtml(
                        pr.system_size
                      )} | <strong>Inverter:</strong> ${escapeHtml(
                        pr.inverter_specs
                      )} | <strong>Storage:</strong> ${escapeHtml(pr.battery_specs)}</p>
                      <p>${escapeHtml(stripTags(pr.description))}</p>
                    </li>`
                )
                .join('')}
            </ul>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'projects',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // BLOG HUB (/blog/) & ARTICLES (/blog/:slug/)
  // ============================================================================
  if (cleanPath === '/blog' || cleanPath.startsWith('/blog/')) {
    const articleSlug = cleanPath.startsWith('/blog/')
      ? cleanPath.replace('/blog/', '').split('/')[0].toLowerCase()
      : null;

    if (articleSlug) {
      const article = articles.find((a) => a.slug.toLowerCase() === articleSlug);
      if (!article) {
        return buildNotFoundPage(cleanPath, dataset);
      }

      const canonicalUrl = `${BASE_URL}/blog/${article.slug}/`;
      const h1 = article.title;
      const title = buildOptimalTitle(article.title, 'Shantis Designs');
      const description = buildOptimalDescription(
        article.meta_description || article.excerpt || article.content,
        `${article.title} — Technical solar engineering guide by Shantis Designs Solar Solutions Kenya.`
      );
      const ogImage = article.image_url
        ? article.image_url.startsWith('http')
          ? article.image_url
          : `${BASE_URL}${article.image_url}`
        : defaultOgImage;

      const graph = [
        ...getBaseOrganizationGraph(ogImage),
        buildBreadcrumbSchema([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Blog', url: `${BASE_URL}/blog/` },
          { name: article.title, url: canonicalUrl },
        ]),
        {
          '@type': 'BlogPosting',
          '@id': `${canonicalUrl}#article`,
          headline: article.title,
          description,
          image: [ogImage],
          datePublished: article.published_at || '2026-11-02',
          dateModified: article.published_at || '2026-11-20',
          author: {
            '@type': 'Organization',
            name: article.author || 'Shantis Designs Solar Engineering Team',
            url: `${BASE_URL}/about/`,
          },
          publisher: { '@id': `${BASE_URL}/#organization` },
          mainEntityOfPage: canonicalUrl,
        },
      ];

      const bodyHtml = `
        ${buildHeaderNavHtml(categories)}
        <main>
          ${buildBreadcrumbHtml([
            { name: 'Home', url: `${BASE_URL}/` },
            { name: 'Solar Engineering Blog', url: `${BASE_URL}/blog/` },
            { name: article.title, url: canonicalUrl },
          ])}
          <article>
            <h1>${escapeHtml(h1)}</h1>
            <p><strong>Published by:</strong> ${escapeHtml(
              article.author || 'Shantis Designs Engineering Team'
            )} | <strong>Category:</strong> ${escapeHtml(
              article.category || 'Solar Engineering Guide'
            )} | <strong>Read Time:</strong> ${escapeHtml(article.read_time || '6 min read')}</p>
            <img src="${escapeHtml(article.image_url)}" alt="${escapeHtml(
              article.title
            )}" width="800" height="450" />
            <section>
              <h2>Executive Summary</h2>
              <p>${escapeHtml(stripTags(article.excerpt || article.meta_description))}</p>
            </section>
            <section>
              <h2>Technical Analysis &amp; Kenyan Field Guide</h2>
              <p>${escapeHtml(stripTags(article.content))}</p>
            </section>
            <section>
              <h2>Recommended Solar Equipment &amp; Categories</h2>
              <ul>
                <li><a href="${BASE_URL}/product-category/solar-panels/">Tier-1 Solar Panels in Kenya (Horay &amp; JA Solar)</a></li>
                <li><a href="${BASE_URL}/product-category/solar-inverters/">Hybrid Solar Inverters in Kenya (Growatt, Deye &amp; Must)</a></li>
                <li><a href="${BASE_URL}/product-category/lithium-valley/">LithiumValley 5kWh–16kWh LiFePO4 Solar Batteries</a></li>
                <li><a href="${BASE_URL}/product-category/water-pumps/">Doyin Solar Submersible Borehole Water Pumps</a></li>
                <li><a href="${BASE_URL}/solar-installation-kenya/">Book an EPRA Category CV &amp; V1 Site Assessment</a></li>
              </ul>
            </section>
            <section>
              <h2>Related Solar Engineering Articles</h2>
              <ul>
                ${articles
                  .filter((a) => a.id !== article.id)
                  .map(
                    (a) =>
                      `<li><a href="${BASE_URL}/blog/${escapeHtml(a.slug)}/">${escapeHtml(
                        a.title
                      )}</a></li>`
                  )
                  .join('')}
              </ul>
            </section>
          </article>
        </main>
        ${buildFooterHtml(categories, projects, articles)}
      `;

      return {
        statusCode: 200,
        canonicalUrl,
        robots: robotsBase,
        title,
        description,
        ogType: 'article',
        ogImage,
        h1,
        pageType: 'article',
        bodyHtml,
        jsonLd: { '@context': 'https://schema.org', '@graph': graph },
      };
    }

    // /blog/ index
    const canonicalUrl = `${BASE_URL}/blog/`;
    const title = 'Kenya Solar Engineering Blog & Guides | Shantis Designs';
    const description =
      'Read Kenyan solar engineering guides and case studies: Ruiru 5kWp solar carport, Embakasi Growatt hybrid backup, JA Solar N-Type panels & borehole pump sizing.';
    const h1 = 'Kenya Solar Engineering Blog, Sizing Guides & Case Studies';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Blog', url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Solar Engineering Blog', url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p>Practical solar PV engineering guides, KPLC tariff savings analyses, battery sizing formulas, and real-world installation walkthroughs authored by our EPRA Category CV &amp; V1 engineering team in Nairobi, Kenya.</p>
          <section>
            <h2>Latest Solar Engineering Articles</h2>
            <ul>
              ${articles
                .map(
                  (a) =>
                    `<li>
                      <h3><a href="${BASE_URL}/blog/${escapeHtml(a.slug)}/">${escapeHtml(
                        a.title
                      )}</a></h3>
                      <p>${escapeHtml(stripTags(a.excerpt || a.meta_description))}</p>
                    </li>`
                )
                .join('')}
            </ul>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'blog',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // SOLAR INSTALLATION SERVICES HUB (/solar-installation-kenya/) & COUNTY PAGES
  // ============================================================================
  if (cleanPath === '/solar-installation-kenya') {
    const canonicalUrl = `${BASE_URL}/solar-installation-kenya/`;
    const title = 'Solar Installation Services in Kenya | Shantis Designs';
    const description =
      'EPRA Cat CV & V1 licensed solar installation in Kenya. Residential hybrid backups, commercial solar plants, carports, water heaters & borehole pumps.';
    const h1 = 'Solar Installation Services in Kenya — EPRA Licensed Residential, Commercial & Borehole Solar EPC';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Solar Installation Services in Kenya', url: canonicalUrl },
      ]),
      {
        '@type': 'Service',
        '@id': `${canonicalUrl}#service`,
        name: 'Solar Installation Services in Kenya (EPRA Category CV & V1)',
        serviceType: 'Residential, Commercial, Carport & Borehole Solar PV Installation',
        provider: { '@id': `${BASE_URL}/#organization` },
        areaServed: { '@type': 'Country', name: 'Kenya' },
        description,
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: KENYA_SOLAR_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Solar Installation Services in Kenya', url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p><strong>Shantis Designs Limited</strong> provides turnkey solar engineering, procurement, and construction (EPC) services across all 47 counties in Kenya. Holding both <strong>EPRA Solar PV Contractor Category CV</strong> and <strong>Vendor Category V1</strong> licenses alongside <strong>NCA Electrical Engineering</strong> registration, we design, supply, install, and maintain code-compliant solar power systems.</p>

          <section>
            <h2>Core Solar Installation Services Provided by Shantis Designs</h2>
            <h3>1. Residential Hybrid Solar &amp; Lithium Backup Installation</h3>
            <p>Eliminate KPLC blackouts and daytime grid import with 3kVA to 15kW Growatt, Deye, and Must hybrid solar inverters paired with 5.12kWh to 16kWh LithiumValley LiFePO4 batteries and Horay/JA Solar monocrystalline arrays.</p>
            <h3>2. Custom Structural Steel Solar Carport Installation</h3>
            <p>Weatherproof dual-vehicle and commercial solar carport canopies (as commissioned in Ruiru, Tatu City, and Nairobi) combining 5kWp+ N-Type bifacial arrays with smart lithium energy storage.</p>
            <h3>3. Commercial &amp; Industrial (C&amp;I) Three-Phase Solar Plants</h3>
            <p>12kW to 100kW+ three-phase grid-tied and hybrid C&amp;I solar systems for factories, schools, hospitals, hotels, and office complexes.</p>
            <h3>4. Solar Borehole Water Pump &amp; Irrigation Installation</h3>
            <p>Complete borehole solarization using Doyin stainless-steel AC/DC hybrid and DC submersible pumps, elevated tank float automation, and high-voltage solar arrays.</p>
            <h3>5. Pressurized Solar Water Heating &amp; System Maintenance</h3>
            <p>200L–300L pressurized solar water heating installations integrated with hybrid PV arrays (as deployed on Kenyatta Road and Gilgil), plus preventative solar array cleaning, thermal imaging, and BMS diagnostics.</p>
          </section>

          <section>
            <h2>Regional Solar Installation Hubs Across Kenya</h2>
            <ul>
              ${Object.values(COUNTY_SOLAR_PAGES)
                .map(
                  (c) =>
                    `<li><a href="${BASE_URL}/${c.slug}/"><strong>${escapeHtml(
                      c.h1
                    )}</strong></a> — Serving ${escapeHtml(c.region)} (Peak Sun Hours: ${escapeHtml(
                      c.sunHours
                    )})</li>`
                )
                .join('')}
            </ul>
          </section>

          <section>
            <h2>Frequently Asked Questions About Solar Installation in Kenya</h2>
            ${KENYA_SOLAR_FAQS.map(
              (f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`
            ).join('')}
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'service-hub',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  if (cleanPath.startsWith('/solar-installation-')) {
    const countyKey = cleanPath.replace('/solar-installation-', '').toLowerCase();
    const county = COUNTY_SOLAR_PAGES[countyKey];
    if (!county) {
      return buildNotFoundPage(cleanPath, dataset);
    }

    const canonicalUrl = `${BASE_URL}/${county.slug}/`;
    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Solar Installation Kenya', url: `${BASE_URL}/solar-installation-kenya/` },
        { name: county.name, url: canonicalUrl },
      ]),
      {
        '@type': 'Service',
        '@id': `${canonicalUrl}#service`,
        name: county.h1,
        serviceType: 'Solar PV & Borehole Pump Installation',
        provider: { '@id': `${BASE_URL}/#organization` },
        areaServed: { '@type': 'AdministrativeArea', name: county.name },
        description: county.description,
      },
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Solar Installation Kenya', url: `${BASE_URL}/solar-installation-kenya/` },
          { name: county.name, url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(county.h1)}</h1>
          <p><strong>Areas Covered:</strong> ${escapeHtml(county.region)} | <strong>Solar Irradiation:</strong> ${escapeHtml(
            county.sunHours
          )}</p>
          <p>${escapeHtml(county.summary)}</p>

          <section>
            <h2>Recommended Solar Systems &amp; Packages in ${escapeHtml(county.name)}</h2>
            <ul>
              ${county.solutions.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ul>
          </section>

          <section>
            <h2>Shop Solar Equipment for Delivery to ${escapeHtml(county.name)}</h2>
            <ul>
              <li><a href="${BASE_URL}/product-category/solar-panels/">Solar Panels in Kenya (100W – 620W Horay &amp; JA Solar)</a></li>
              <li><a href="${BASE_URL}/product-category/solar-inverters/">Hybrid Solar Inverters (Growatt, Deye &amp; Must)</a></li>
              <li><a href="${BASE_URL}/product-category/solar-batteries/">Lithium Solar Batteries (LithiumValley 5kWh – 16kWh)</a></li>
              <li><a href="${BASE_URL}/product-category/water-pumps/">Doyin Solar Borehole Water Pumps</a></li>
              <li><a href="${BASE_URL}/product-category/solar-lights/">ALLTOP Solar Street Lights &amp; Floodlights</a></li>
            </ul>
          </section>

          <section>
            <h2>Other Kenyan Regional Solar Hubs</h2>
            <ul>
              <li><a href="${BASE_URL}/solar-installation-kenya/">All Kenya Solar Installation Hubs (47 Counties)</a></li>
              ${Object.values(COUNTY_SOLAR_PAGES)
                .filter((c) => c.slug !== county.slug)
                .map(
                  (c) =>
                    `<li><a href="${BASE_URL}/${c.slug}/">${escapeHtml(c.h1)}</a></li>`
                )
                .join('')}
            </ul>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title: county.title,
      description: county.description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1: county.h1,
      pageType: 'service-county',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // ABOUT US (/about/)
  // ============================================================================
  if (cleanPath === '/about') {
    const canonicalUrl = `${BASE_URL}/about/`;
    const title = 'About Shantis Designs | EPRA Solar Contractor Kenya';
    const description =
      'Shantis Designs Limited is an EPRA Cat CV & Vendor V1 and NCA licensed solar engineering and distribution company in Nairobi serving all 47 Kenyan counties.';
    const h1 = 'About Shantis Designs Limited — EPRA Category CV & V1 Solar EPC Contractor in Kenya';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'About Us', url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'About Us', url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p><strong>Shantis Designs Limited</strong> (trading as <strong>Shantis Designs Solar Solutions</strong>) is a premier Kenyan renewable energy engineering, procurement, construction (EPC) and equipment distribution firm headquartered in Nairobi. We hold active <strong>EPRA Solar PV Contractor Category CV</strong> and <strong>Vendor Category V1</strong> licenses alongside <strong>National Construction Authority (NCA)</strong> electrical engineering registration.</p>
          <section>
            <h2>Our Mission &amp; Engineering Standards</h2>
            <p>We bridge the gap between Tier-1 global solar manufacturers (Horay Solar, JA Solar, Growatt, Deye, Must, LithiumValley, EcoFlow, ALLTOP, and Doyin) and Kenyan homeowners, businesses, and agricultural enterprises. Every installation is sized using empirical load profiling, peak sun hour irradiation modeling, and strict AC/DC surge protection standards.</p>
          </section>
          <section>
            <h2>Verified Nairobi Locations &amp; Contact Information</h2>
            <ul>
              <li><strong>Head Office:</strong> Dev Towers, 2nd Floor, Biashara Street, Nairobi, Kenya</li>
              <li><strong>Retail Showroom:</strong> Royal King Building, Luthuli Street, Nairobi, Kenya</li>
              <li><strong>Postal Address:</strong> P.O Box 21377 – 00505, Nairobi</li>
              <li><strong>Phone / WhatsApp:</strong> <a href="tel:+254115521631">+254 115 521 631</a></li>
              <li><strong>Email:</strong> <a href="mailto:info@shantis.co.ke">info@shantis.co.ke</a></li>
            </ul>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'about',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // CONTACT PAGE (/contact-2/)
  // ============================================================================
  if (cleanPath === '/contact-2') {
    const canonicalUrl = `${BASE_URL}/contact-2/`;
    const title = 'Contact Shantis Designs | Nairobi Solar Showrooms';
    const description =
      'Visit Shantis Designs at Royal King Building (Luthuli St) or Dev Towers (Biashara St), Nairobi. Call or WhatsApp +254 115 521 631 for quotes & delivery.';
    const h1 = 'Contact Shantis Designs Solar Solutions — Nairobi Showrooms & Technical Support';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Contact Us', url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Contact Us', url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p>Connect directly with our EPRA-licensed solar engineers and sales specialists in Nairobi for equipment pricing, borehole pump sizing, and residential or commercial site surveys across all 47 Kenyan counties.</p>
          <section>
            <h2>Nairobi Showroom &amp; Head Office Addresses</h2>
            <ul>
              <li><strong>Nairobi CBD Showroom:</strong> Royal King Building, Luthuli Street, Nairobi</li>
              <li><strong>Head Office:</strong> Dev Towers, 2nd Floor, Biashara Street, Nairobi</li>
              <li><strong>Postal Address:</strong> P.O Box 21377 – 00505, Nairobi, Kenya</li>
              <li><strong>Direct Phone &amp; WhatsApp:</strong> <a href="tel:+254115521631">+254 115 521 631</a></li>
              <li><strong>Official Email:</strong> <a href="mailto:info@shantis.co.ke">info@shantis.co.ke</a></li>
              <li><strong>Opening Hours:</strong> Monday – Saturday, 8:00 AM – 6:00 PM EAT</li>
            </ul>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'contact',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // LEGAL PAGES (/terms-and-conditions/ & /privacy-policy/)
  // ============================================================================
  if (cleanPath === '/terms-and-conditions') {
    const canonicalUrl = `${BASE_URL}/terms-and-conditions/`;
    const title = 'Terms & Conditions of Sale | Shantis Designs Kenya';
    const description =
      'Official Terms and Conditions of sale, EPRA Cat CV & V1 warranty coverage, M-Pesa payment verification and countrywide delivery by Shantis Designs Limited.';
    const h1 = 'Terms and Conditions of Sale, Installation & Warranty Coverage';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Terms & Conditions', url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Terms & Conditions', url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p>These Terms and Conditions govern all equipment purchases, Lipa na M-Pesa Daraja transactions, nationwide dispatches, and EPRA Category CV &amp; V1 solar engineering contracts executed by Shantis Designs Limited in Kenya.</p>
          <section>
            <h2>Warranty, Payment Verification &amp; Countrywide Delivery Policy</h2>
            <p>All Tier-1 solar panels, hybrid inverters, LithiumValley LiFePO4 batteries, EcoFlow power stations, and Doyin borehole pumps carry official manufacturer warranties honored at our Nairobi service centers on Biashara Street and Luthuli Street.</p>
          </section>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'terms',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  if (cleanPath === '/privacy-policy') {
    const canonicalUrl = `${BASE_URL}/privacy-policy/`;
    const title = 'Privacy Policy & Data Protection | Shantis Designs';
    const description =
      'Kenya Data Protection Act (2019) compliant Privacy Policy explaining how Shantis Designs Limited protects customer order, M-Pesa and inquiry data.';
    const h1 = 'Privacy Policy & Kenya Data Protection Act (2019) Compliance';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Privacy Policy', url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        ${buildBreadcrumbHtml([
          { name: 'Home', url: `${BASE_URL}/` },
          { name: 'Privacy Policy', url: canonicalUrl },
        ])}
        <article>
          <h1>${escapeHtml(h1)}</h1>
          <p>Shantis Designs Limited processes customer contact details, delivery coordinates, and M-Pesa transaction references strictly in accordance with the Kenya Data Protection Act (2019).</p>
        </article>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: robotsBase,
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'privacy',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  // ============================================================================
  // UTILITY / NON-INDEXABLE PAGES (/order-tracking/, /cart/, /checkout/, /admin/)
  // ============================================================================
  if (
    cleanPath === '/order-tracking' ||
    cleanPath === '/cart' ||
    cleanPath === '/checkout' ||
    cleanPath === '/my-account' ||
    cleanPath === '/admin'
  ) {
    const canonicalUrl = `${BASE_URL}${cleanPath}/`;
    const title = 'Order Tracking & Customer Portal | Shantis Designs';
    const description =
      'Track your Shantis Designs solar equipment order and nationwide dispatch status across Kenya.';
    const h1 = 'Track Your Solar Equipment Order & County Dispatch';

    const graph = [
      ...getBaseOrganizationGraph(defaultOgImage),
      buildBreadcrumbSchema([
        { name: 'Home', url: `${BASE_URL}/` },
        { name: 'Order Tracking', url: canonicalUrl },
      ]),
    ];

    const bodyHtml = `
      ${buildHeaderNavHtml(categories)}
      <main>
        <h1>${escapeHtml(h1)}</h1>
        <p>Enter your Shantis Designs order number or M-Pesa receipt to check real-time dispatch status from our Nairobi warehouse.</p>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `;

    return {
      statusCode: 200,
      canonicalUrl,
      robots: 'noindex, follow',
      title,
      description,
      ogType: 'website',
      ogImage: defaultOgImage,
      h1,
      pageType: 'utility',
      bodyHtml,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  return buildNotFoundPage(cleanPath, dataset);
}

function buildNotFoundPage(cleanPath: string, dataset: SeoDataset): ResolvedSeoPage {
  const { categories, projects, articles } = dataset;
  const defaultOgImage = `${BASE_URL}/wp-content/uploads/2025/12/PV36PRO-4-6-01-1.jpg`;
  const h1 = 'Page Not Found (404) — Explore Shantis Designs Solar Solutions';
  return {
    statusCode: 404,
    canonicalUrl: `${BASE_URL}/`,
    robots: 'noindex, nofollow',
    title: 'Page Not Found (404) | Shantis Designs Kenya',
    description:
      'The requested page could not be found. Browse genuine solar panels, hybrid inverters, lithium batteries and borehole pumps at Shantis Designs Kenya.',
    ogType: 'website',
    ogImage: defaultOgImage,
    h1,
    pageType: 'not-found',
    bodyHtml: `
      ${buildHeaderNavHtml(categories)}
      <main>
        <h1>${escapeHtml(h1)}</h1>
        <p>The URL <code>${escapeHtml(cleanPath)}</code> was not found on our server. Use the links below to explore our active solar equipment categories and installation services:</p>
        <ul>
          <li><a href="${BASE_URL}/">Return to Homepage</a></li>
          <li><a href="${BASE_URL}/shop/">Browse All Solar Equipment</a></li>
          <li><a href="${BASE_URL}/product-category/solar-panels/">Solar Panels in Kenya</a></li>
          <li><a href="${BASE_URL}/product-category/solar-inverters/">Hybrid Solar Inverters</a></li>
          <li><a href="${BASE_URL}/product-category/solar-batteries/">Lithium Solar Batteries</a></li>
          <li><a href="${BASE_URL}/product-category/water-pumps/">Solar Water Pumps</a></li>
          <li><a href="${BASE_URL}/solar-installation-kenya/">Solar Installation Services in Kenya</a></li>
        </ul>
      </main>
      ${buildFooterHtml(categories, projects, articles)}
    `,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': getBaseOrganizationGraph(defaultOgImage),
    },
  };
}

export function injectSeoIntoHtmlTemplate(templateHtml: string, page: ResolvedSeoPage): string {
  const safeTitle = escapeHtml(page.title);
  const safeDesc = escapeHtml(page.description);
  const safeCanonical = escapeHtml(page.canonicalUrl);
  const safeRobots = escapeHtml(page.robots);
  const safeOgType = escapeHtml(page.ogType);
  const safeOgImage = escapeHtml(page.ogImage);
  const jsonLdString = JSON.stringify(page.jsonLd);

  let html = templateHtml;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

  // Replace or inject meta description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );

  // Replace or inject meta robots
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${safeRobots}" />`
  );

  // Replace canonical link
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${safeCanonical}" />`
  );

  // Replace OpenGraph tags
  html = html
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${safeOgType}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${safeOgImage}" />`
    )
    .replace(
      /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:secure_url" content="${safeOgImage}" />`
    );

  // Replace Twitter tags
  html = html
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${safeOgImage}" />`
    );

  // Inject JSON-LD & Thinkers Arcade developer attribution into <head>
  const headInjection = `
    <meta name="author" content="Shantis Designs Limited" />
    <meta name="developer" content="Thinkers Arcade (www.thinkersarcade.co.ke)" />
    <meta name="designer" content="Thinkers Arcade - https://www.thinkersarcade.co.ke" />
    <link rel="author" href="${THINKERS_ARCADE_URL}" />
    <script id="shantis-ld-json" type="application/ld+json">${jsonLdString}</script>
  </head>`;

  if (html.includes('id="shantis-ld-json"')) {
    html = html.replace(
      /<script id="shantis-ld-json" type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="shantis-ld-json" type="application/ld+json">${jsonLdString}</script>`
    );
  } else {
    html = html.replace(/<\/head>/i, headInjection);
  }

  // Inject crawlable semantic HTML into <div id="root">...</div>
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root">${page.bodyHtml}</div>`
  );

  return html;
}
