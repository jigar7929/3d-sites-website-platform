import type { SeoMetadata } from 'website-kit';

export const homepage = {
  headline: 'Protecting Surfaces. Securing Products. Delivering Confidence.',
  subheading: 'Your Trusted Partner for Flexible Packaging Films & Surface Protection Solutions.',
  description:
    'FlexWrap Solution provides customizable Surface Protection Films, Stretch Films, Shrink Films and BOPP Tapes for industrial, commercial and packaging applications.',
  actions: {
    products: 'Explore Products',
    quote: 'Request a Quote',
    whatsapp: 'Contact on WhatsApp',
  },
  reasonsToChoose: [
    'Customized Product Specifications',
    'Multiple Packaging Solutions',
    'Application-Oriented Product Selection',
    'Domestic and International Supply',
    'Customer-Focused Service',
    'Long-Term Business Relationships',
  ],
  seo: {
    title:
      'FlexWrap Solution | Surface Protection Film, Stretch Film, Shrink Film & BOPP Tape Supplier',
    description:
      'FlexWrap Solution offers customizable surface protection films, stretch films, shrink films and BOPP adhesive tapes for industrial, packaging and manufacturing applications.',
  } satisfies SeoMetadata,
  searchTopics: [
    'Surface Protection Film Supplier India',
    'PE Protective Film',
    'Stainless Steel Protection Film',
    'Stretch Film Supplier India',
    'Shrink Film Supplier',
    'BOPP Packing Tape Supplier',
    'Printed BOPP Tape',
    'Packaging Film Supplier Ahmedabad',
    'Industrial Packaging Solutions India',
  ],
};

export const industries = [
  'Stainless Steel and Metal Fabrication',
  'Aluminium Fabrication and Extrusion',
  'Glass and Acrylic Processing',
  'WPC and Furniture Manufacturing',
  'Laminate and Decorative Sheet Industry',
  'UPVC Window and Profile Manufacturing',
  'Construction and Roofing',
  'Packaging and FMCG',
  'Logistics and Warehousing',
  'Industrial Manufacturing',
] as const;

export const exportSupply = {
  heading: 'Packaging Solutions for Global Markets.',
  description: 'Domestic and international supply.',
  services: [
    'Customized specifications',
    'Bulk supply',
    'Export-standard packing, where applicable',
    'Pallet packing',
    'Commercial quotations',
    'Shipping documentation',
    'FOB / CIF / CFR terms as mutually agreed',
  ],
  audiences: [
    'Importers',
    'Distributors',
    'Packaging companies',
    'Industrial buyers',
    'Manufacturers',
    'Wholesalers',
  ],
  inquiryTopics: [
    'Product and application',
    'Required specifications and quantity',
    'Destination port',
    'Packing requirements',
  ],
};

export const industryGroups = [
  {
    heading: 'Sheets, profiles and finished surfaces',
    examples:
      'Discuss temporary protection for stainless steel sheet and coil, aluminium profiles, acrylic sheet, WPC board, laminate, roofing sheet and UPVC profiles.',
    industries: industries.slice(0, 7),
    links: [{ path: '/products/surface-protection-film', name: 'Surface Protection Film' }],
  },
  {
    heading: 'Packaging, storage and transport',
    examples:
      'Explore category options for pallet wrapping, product bundling, multipacks and carton sealing across packaging and logistics operations.',
    industries: industries.slice(7),
    links: [
      { path: '/products/stretch-film', name: 'Stretch Film' },
      { path: '/products/shrink-film', name: 'Shrink Film' },
      { path: '/products/bopp-self-adhesive-tape', name: 'BOPP Self-Adhesive Tape' },
    ],
  },
];
