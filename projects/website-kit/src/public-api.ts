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
  SeoSiteConfig,
  SiteConfig,
  SiteFeatures,
} from './lib/contracts/site-config';
export { CorporateHeader } from './lib/presentation/layout/corporate-header';
export type { NavigationCardImage } from './lib/presentation/layout/corporate-header';
export { CorporateFooter } from './lib/presentation/layout/corporate-footer';
export { contactLinks } from './lib/presentation/layout/contact-links';
export { countries, getCountry } from './lib/countries/countries';
export type { Country, CountryCode } from './lib/countries/countries';
export { CountrySelect } from './lib/presentation/forms/country-select';
export { InquiryForm } from './lib/presentation/forms/inquiry-form';
export { inquiryFieldError, inquiryLimits, parseInquiryFields } from './lib/inquiry/inquiry';
export type { InquiryFields } from './lib/inquiry/inquiry';
export { submitInquiry } from './lib/inquiry/submit-inquiry';
export type { InquirySubmission, InquirySubmitter } from './lib/inquiry/submit-inquiry';
export { canonicalPageUrl } from './lib/seo/canonical-url';
export { SeoService } from './lib/seo/seo-service';
export type { SeoBusinessPage } from './lib/seo/seo-service';
