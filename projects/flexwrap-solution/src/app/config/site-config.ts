import type { BrandConfig, SiteConfig } from 'website-kit';
import { productCategories } from '../content/catalogue/product-categories';
import { company, contact } from '../content/company';
import { exportSupply, homepage, industries, quoteFields } from '../content/pages';

const brand: BrandConfig & { name: string } = {
  name: company.name,
  logo: {
    src: '/images/brand/flexwrap-logo.svg',
    alt: 'FlexWrap Solution',
  },
};

export const flexwrapSiteConfig = {
  company,
  contact,
  brand,
  navigation: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    {
      label: 'Products',
      href: '/products',
      children: productCategories.map(({ name, slug }) => ({
        label: name,
        href: `/products/${slug}`,
      })),
    },
    { label: 'Industries We Serve', href: '/industries' },
    { label: 'Export & Supply', href: '/export' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'Request a Quote', href: '/request-a-quote' },
  ],
  productCategories,
  seoByPath: { '/': homepage.seo },
  features: { showProductCatalog: true, showWhatsAppLink: true, showMap: true },
} satisfies SiteConfig;

export const flexwrapContent = { homepage, industries, exportSupply, quoteFields };
