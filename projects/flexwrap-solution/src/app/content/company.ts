import type { CompanyInfo, ContactInfo } from 'website-kit';

export const company = {
  name: 'FlexWrap Solution',
  establishmentYear: 2023,
  establishmentDate: '26 December 2023',
  proprietor: 'Hemanshu Bavashiya',
  businessType: 'Proprietorship',
  businessActivities: ['Trading', 'Manufacturing'],
  markets: ['Domestic', 'International'],
  registrations: ['GST', 'Udyam'],
  tagline: 'Customizable Solutions For All Your Packaging Needs',
  productionOrigin: 'https://www.flexwrapsolution.com',
  introduction:
    'FlexWrap Solution is an Ahmedabad-based flexible packaging and surface protection solutions company serving industrial, commercial and manufacturing customers across India and international markets. The company specializes in Surface Protection Films, Stretch Films, Shrink Films and BOPP Self-Adhesive Tapes. Its focus is on providing customized packaging and protection solutions according to customer requirements, product specifications and application needs.',
  mission:
    'To provide reliable, customizable and cost-effective packaging and surface protection solutions for businesses across different industries.',
  vision:
    'To become a trusted international supplier of flexible packaging films and surface protection products.',
  values: [
    'Quality and reliability',
    'Customer satisfaction',
    'Product customization',
    'Technical support',
    'Long-term partnerships',
    'Timely supply',
  ],
} satisfies CompanyInfo & {
  establishmentDate: string;
  proprietor: string;
  businessType: string;
  markets: readonly string[];
  registrations: readonly string[];
  tagline: string;
  productionOrigin: string;
};

export const postalAddress = {
  streetAddress: '36 Maha Shakti Estate, Opp. Arvind Park Society, Bapunagar',
  addressLocality: 'Ahmedabad',
  addressRegion: 'Gujarat',
  postalCode: '382345',
  addressCountry: 'IN',
};

export const contact = {
  person: company.proprietor,
  phone: '+91 96244 25349',
  whatsapp: '+91 96244 25349',
  email: 'flexwrapsolution@gmail.com',
  address: `${postalAddress.streetAddress}, ${postalAddress.addressLocality}, ${postalAddress.addressRegion} ${postalAddress.postalCode}, India.`,
  googleMapsUrl: 'https://maps.app.goo.gl/3xXF1P8KY33dbY1y9?g_st=iw',
} satisfies ContactInfo & { person: string };
