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
};

export const quoteFields = [
  { name: 'companyName', label: 'Company Name', required: true },
  { name: 'contactPerson', label: 'Contact Person', required: true },
  { name: 'mobileNumber', label: 'Mobile Number', required: true },
  { name: 'emailAddress', label: 'Email Address', required: true },
  { name: 'country', label: 'Country', required: true },
  { name: 'additionalMessage', label: 'Additional Message', required: true },
] as const;
