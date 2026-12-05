import type { ImageAsset } from './image-asset';

export interface CompanyInfo {
  readonly name: string;
  readonly establishmentYear?: number;
  readonly introduction?: string;
  readonly mission?: string;
  readonly vision?: string;
  readonly values?: readonly string[];
  readonly businessActivities?: readonly string[];
}

export interface BrandConfig {
  readonly name?: string;
  readonly logo?: ImageAsset;
  readonly theme?: {
    readonly primaryColor?: string;
    readonly accentColor?: string;
  };
}

export interface ContactInfo {
  readonly email?: string;
  readonly phone?: string;
  /** Phone number including the country code. */
  readonly whatsapp?: string;
  readonly address?: string;
  readonly googleMapsUrl?: string;
}
