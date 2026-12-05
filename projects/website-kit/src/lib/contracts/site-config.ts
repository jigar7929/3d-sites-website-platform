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
  /** Metadata keyed by site-relative page paths such as '/' and '/about'. */
  readonly seoByPath?: Readonly<Record<string, SeoMetadata>>;
  readonly features?: SiteFeatures;
}
