export type NavSectionId = 'home' | 'about' | 'services' | 'projects' | 'contact';

export interface NavItem {
  id: NavSectionId;
  label: string;
}

export interface StudioMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ServiceOffering {
  index: string;
  title: string;
  discipline: string;
  summary: string;
  outcome: string;
  deliverables: string[];
  spanClass: string;
}

export type ProjectCategory = 'All' | 'Automotive' | 'Horology' | 'Architecture';

export interface CaseStudyProject {
  id: string;
  title: string;
  client: string;
  year: string;
  category: Exclude<ProjectCategory, 'All'>;
  discipline: string;
  metricValue: string;
  metricDetail: string;
  summary: string;
  challenge: string;
  execution: string;
  deliverables: string[];
  image: string;
  alt: string;
}

export interface StudioOffice {
  city: string;
  address: string;
  timezone: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

export const HERO_MEDIA = {
  image: '/src/assets/images/hero_obsidian_architecture_1797400980205.jpg',
  alt: 'Monolithic dark obsidian architectural pavilion illuminated with warm golden light at twilight',
};

export const ABOUT_MEDIA = {
  image: '/src/assets/images/about_atelier_studio_1797400979928.jpg',
  alt: 'AURELION architectural design studio interior with dark stone conference table and warm brass lighting',
};

export const STUDIO_METRICS: StudioMetric[] = [
  {
    value: '14 Years',
    label: 'International Practice',
    detail: 'Zurich · Tokyo · New York',
  },
  {
    value: '38',
    label: 'Global Flagships Shipped',
    detail: 'Automotive, horology & culture',
  },
  {
    value: '+165%',
    label: 'Mean Qualified Demand',
    detail: 'Measured 90 days post-launch',
  },
  {
    value: '0.6s',
    label: 'Median First Paint',
    detail: 'Edge-cached global delivery',
  },
];

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    index: '01.',
    title: 'Spatial Web Flagships',
    discipline: 'Spatial Web Flagships',
    summary:
      'Bespoke interactive brand worlds engineered with editorial pacing, scroll-choreographed cinematography, and sub-second page responsiveness across every viewport.',
    outcome: 'Turns product launches into measurable reservation and collector demand.',
    deliverables: ['Art Direction', 'Motion Choreography', 'Edge Architecture'],
    spanClass: 'lg:col-span-7',
  },
  {
    index: '02.',
    title: 'Interactive Product Films',
    discipline: 'Interactive Product Films',
    summary:
      'Real-time WebGL lighting studies, bespoke configurators, and tactile macro product reveals that mirror physical showroom craftsmanship.',
    outcome: 'Increases time-on-configuration and direct bespoke inquiry rates.',
    deliverables: ['3D Lighting', 'Shader Craft', 'Custom Configurators'],
    spanClass: 'lg:col-span-5',
  },
  {
    index: '03.',
    title: 'Luxury Commerce Systems',
    discipline: 'Luxury Commerce Systems',
    summary:
      'Private allocation portals, editorial lookbooks, and headless checkout architectures tailored for limited-edition releases and VIP clienteling.',
    outcome: 'Protects brand prestige while removing friction from high-ticket conversion.',
    deliverables: ['Private Drops', 'Headless Checkout', 'Clienteling Portals'],
    spanClass: 'lg:col-span-5',
  },
  {
    index: '04.',
    title: 'Design Language & Performance',
    discipline: 'Design Language & Performance',
    summary:
      'Unified typographic systems, dark-mode optical calibration, and multi-region infrastructure audits built for global executive teams.',
    outcome: 'Delivers consistent brand authority and lighthouse-grade execution speed.',
    deliverables: ['Design Systems', 'Optical Typography', 'Core Web Vitals'],
    spanClass: 'lg:col-span-7',
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Automotive',
  'Horology',
  'Architecture',
];

export const CASE_STUDY_PROJECTS: CaseStudyProject[] = [
  {
    id: 'hyperion-gt',
    title: 'Valence GT — Launch Pavilion',
    client: 'Valence Mobility Munich',
    year: '2026',
    category: 'Automotive',
    discipline: 'Spatial Flagship & Configurator',
    metricValue: '+210%',
    metricDetail: 'Configurator completions in 90 days',
    summary:
      'An atmospheric digital showroom and bespoke paint-to-sample configurator for Valence Mobility’s flagship electric grand tourer.',
    challenge:
      'Valence needed their digital launch to command the same quiet authority as a private Munich gallery viewing while supporting instant mobile inspection.',
    execution:
      'We paired studio-lit rim photography with zero-latency material switching, scroll-linked architectural transitions, and a streamlined reservation dossier.',
    deliverables: ['Creative Direction', 'Interactive Showroom', 'Reservation Flow'],
    image: '/src/assets/images/project_hyperion_ev_1797400978885.jpg',
    alt: 'Matte obsidian electric grand tourer under warm golden architectural light slit',
  },
  {
    id: 'kronberg-tourbillon',
    title: 'Calibre IX — Haute Horlogerie',
    client: 'Kronberg Geneve',
    year: '2026',
    category: 'Horology',
    discipline: 'Editorial Commerce & Clienteling',
    metricValue: '$4.8M',
    metricDetail: 'Private allocation requests in 6 weeks',
    summary:
      'Macro movement storytelling and private boutique appointment experience for a 50-piece rose-gold skeletonized timepiece.',
    challenge:
      'Collectors struggled to appreciate hand-beveled titanium bridge geometry through static catalog grids.',
    execution:
      'We built an editorial chapter narrative with high-contrast macro lighting studies, exact calibre telemetry, and discreet concierge scheduling.',
    deliverables: ['Editorial Narrative', 'Macro Direction', 'Boutique Concierge'],
    image: '/src/assets/images/project_chronos_horology_1797400981271.jpg',
    alt: 'Skeletonized black titanium and brushed rose-gold mechanical watch on dark slate',
  },
  {
    id: 'monolith-foundation',
    title: 'Kurogane Cultural Pavilion',
    client: 'Kurogane Foundation Kyoto',
    year: '2025',
    category: 'Architecture',
    discipline: 'Exhibition Platform & Ticketing',
    metricValue: '0.6s',
    metricDetail: 'Global first paint across 18 regions',
    summary:
      'Bilingual architectural archive, timed exhibition booking, and nocturnal lighting retrospective for a contemporary arts foundation.',
    challenge:
      'High-resolution twilight architectural photography caused severe load delays for international museum patrons.',
    execution:
      'Engineered progressive image pipelines, calm obsidian typography, and a friction-free timed entry reservation system.',
    deliverables: ['Exhibition Design', 'Booking Engine', 'Performance Engineering'],
    image: '/src/assets/images/project_monolith_pavilion_1797400980107.jpg',
    alt: 'Dark anodized aluminum and glass cultural pavilion glowing warmly over still water at twilight',
  },
];

export const EXECUTIVE_TESTIMONIAL = {
  quote:
    'Aurelion replaced our fragmented product pages with a cohesive digital flagship. Within six weeks of the Calibre IX unveiling, private boutique inquiries doubled and average session depth rose from 48 seconds to over four minutes.',
  author: 'Henrik Lindqvist',
  role: 'Vice President of Digital Flagships',
  organization: 'Kronberg Horology, Geneva',
};

export const STUDIO_OFFICES: StudioOffice[] = [
  {
    city: 'Zurich',
    address: 'Bahnhofstrasse 42, 8001 Zurich',
    timezone: 'CET · Europe',
  },
  {
    city: 'Tokyo',
    address: 'Minami-Aoyama 5-Chome, Minato-ku',
    timezone: 'JST · Asia-Pacific',
  },
  {
    city: 'New York',
    address: '458 Broome Street, SoHo, NY 10013',
    timezone: 'EST · North America',
  },
];
