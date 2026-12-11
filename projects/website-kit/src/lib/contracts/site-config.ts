import type { ProductCategory } from './catalog';
import type { BrandConfig, CompanyInfo, ContactInfo } from './company';
import type { ImageAsset } from './image-asset';

export interface NavigationItem {
  readonly label: string;
  readonly href: string;
  readonly children?: readonly NavigationItem[];
}

export interface SeoMetadata {
  readonly title: string;
  readonly description?: string;
  readonly canonicalUrl?: string;
  readonly image?: ImageAsset;
}

export interface SeoSiteConfig {
  /** The public HTTPS origin, independent of the host rendering a page. */
  readonly origin: string;
  readonly siteName: string;
  readonly defaultImage?: ImageAsset;
  readonly allowIndexing: boolean;
}

export interface SiteFeatures {
  readonly showProductCatalog?: boolean;
  readonly showWhatsAppLink?: boolean;
  readonly showMap?: boolean;
}

export interface SiteConfig {
  readonly company: CompanyInfo;
  readonly brand?: BrandConfig;
  readonly contact?: ContactInfo;
  readonly navigation?: readonly NavigationItem[];
  readonly productCategories?: readonly ProductCategory[];
  readonly seo?: SeoSiteConfig;
  /** Metadata keyed by site-relative page paths such as '/' and '/about'. */
  readonly seoByPath?: Readonly<Record<string, SeoMetadata>>;
  readonly features?: SiteFeatures;
}
