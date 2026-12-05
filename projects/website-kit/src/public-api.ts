/*
 * Public API Surface of website-kit
 */

export * from './lib/website-kit';
export type { Product, ProductCategory, ProductSpecification } from './lib/contracts/catalog';
export type { BrandConfig, CompanyInfo, ContactInfo } from './lib/contracts/company';
export type { ImageAsset } from './lib/contracts/image-asset';
export type {
  NavigationItem,
  SeoMetadata,
  SiteConfig,
  SiteFeatures,
} from './lib/contracts/site-config';
export { CorporateHeader } from './lib/presentation/layout/corporate-header';
export { CorporateFooter } from './lib/presentation/layout/corporate-footer';
export { contactLinks } from './lib/presentation/layout/contact-links';
