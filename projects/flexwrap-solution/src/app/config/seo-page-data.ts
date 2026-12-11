import type { SeoMetadata } from 'website-kit';

export interface PageLink {
  readonly path: string;
  readonly name: string;
}

export interface SeoPageData {
  readonly name: string;
  readonly metadata: SeoMetadata;
  readonly parents?: readonly PageLink[];
  readonly items?: readonly PageLink[];
}
