import { DOCUMENT, isPlatformServer } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Title } from '@angular/platform-browser';
import type { SeoMetadata, SeoSiteConfig } from '../contracts/site-config';
import { canonicalPageUrl } from './canonical-url';

export interface SeoBusinessPage {
  readonly path: string;
  readonly structuredData?: Readonly<Record<string, unknown>>;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly server = isPlatformServer(inject(PLATFORM_ID));

  /** Omitting the business page clears its canonical, sharing tags and structured data. */
  update(site: SeoSiteConfig, metadata: SeoMetadata, page?: SeoBusinessPage): void {
    this.title.setTitle(metadata.title);
    const canonical = page
      ? canonicalPageUrl(site.origin, metadata.canonicalUrl ?? page.path)
      : undefined;
    const publicHost =
      this.server || this.document.location?.origin === new URL(site.origin).origin;
    const image = page ? (metadata.image ?? site.defaultImage) : undefined;
    const imageUrl = image ? new URL(image.src, site.origin).href : undefined;

    this.meta(
      'name',
      'robots',
      page && site.allowIndexing && publicHost ? undefined : 'noindex, follow',
    );
    this.meta('name', 'description', page ? metadata.description : undefined);
    this.headElement(
      'link[rel="canonical"]',
      'link',
      canonical ? { rel: 'canonical', href: canonical } : undefined,
    );

    this.meta('property', 'og:site_name', page ? site.siteName : undefined);
    this.meta('property', 'og:type', page ? 'website' : undefined);
    this.meta('property', 'og:url', canonical);
    this.meta('property', 'og:title', page ? metadata.title : undefined);
    this.meta('property', 'og:description', page ? metadata.description : undefined);
    this.meta('property', 'og:image', imageUrl);
    this.meta('property', 'og:image:alt', image?.alt);

    this.meta(
      'name',
      'twitter:card',
      page ? (image ? 'summary_large_image' : 'summary') : undefined,
    );
    this.meta('name', 'twitter:title', page ? metadata.title : undefined);
    this.meta('name', 'twitter:description', page ? metadata.description : undefined);
    this.meta('name', 'twitter:image', imageUrl);
    this.meta('name', 'twitter:image:alt', image?.alt);

    const script = this.headElement(
      'script[data-website-kit-seo]',
      'script',
      page?.structuredData
        ? { type: 'application/ld+json', 'data-website-kit-seo': '' }
        : undefined,
    );
    if (script && page?.structuredData) {
      script.textContent = JSON.stringify(page.structuredData).replace(/</g, '\\u003c');
    }
  }

  private meta(attribute: 'name' | 'property', key: string, content?: string): void {
    this.headElement(
      `meta[${attribute}="${key}"]`,
      'meta',
      content === undefined ? undefined : { [attribute]: key, content },
    );
  }

  private headElement(
    selector: string,
    tag: string,
    attributes?: Record<string, string>,
  ): HTMLElement | undefined {
    const [first, ...duplicates] = this.document.head.querySelectorAll<HTMLElement>(selector);
    for (const duplicate of duplicates) this.document.head.removeChild(duplicate);
    if (!attributes) {
      if (first) this.document.head.removeChild(first);
      return undefined;
    }

    const element = first ?? this.document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    if (!first) this.document.head.appendChild(element);
    return element;
  }
}
