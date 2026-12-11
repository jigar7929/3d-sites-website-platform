import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { SeoSiteConfig } from '../contracts/site-config';
import { canonicalPageUrl } from './canonical-url';
import { SeoService } from './seo-service';

const site: SeoSiteConfig = {
  origin: 'https://www.example.test',
  siteName: 'Example',
  allowIndexing: true,
};

describe('website-kit SEO', () => {
  it('formats canonical URLs on the configured origin and rejects preview overrides or loopback origins', () => {
    expect(canonicalPageUrl(site.origin, '/catalogue?from=nav#list')).toBe(
      `${site.origin}/catalogue/`,
    );
    expect(canonicalPageUrl(site.origin, `${site.origin}/`)).toBe(`${site.origin}/`);
    expect(() => canonicalPageUrl(site.origin, '//preview.example.test/catalogue')).toThrow();
    expect(() => canonicalPageUrl('http://www.example.test', '/')).toThrow();
    expect(() => canonicalPageUrl('https://localhost', '/')).toThrow();
    expect(() => canonicalPageUrl('https://127.0.0.1', '/')).toThrow();
  });

  it('clears stale metadata and stays non-indexable on a preview browser even with release enabled', () => {
    const preview = document.implementation.createHTMLDocument('Preview');
    preview.head.insertAdjacentHTML(
      'beforeend',
      '<meta name="description" content="stale"><meta name="description" content="duplicate">',
    );
    TestBed.configureTestingModule({ providers: [{ provide: DOCUMENT, useValue: preview }] });
    const seo = TestBed.inject(SeoService);
    seo.update(
      site,
      {
        title: 'Catalogue',
        description: 'New description',
        image: { src: '/image.png', alt: 'Example' },
      },
      {
        path: '/catalogue',
        structuredData: { name: '</script><script>' },
      },
    );
    expect(preview.title).toBe('Catalogue');
    expect(preview.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(preview.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      'New description',
    );
    expect(preview.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow',
    );
    const script = preview.head.querySelector('script[type="application/ld+json"]');
    expect(script?.textContent).not.toContain('<');
    expect(JSON.parse(script!.textContent!)).toEqual({ name: '</script><script>' });

    seo.update(site, { title: 'Another page' }, { path: '/other' });
    expect(
      preview.head.querySelector('meta[name="description"], meta[property="og:image"], script'),
    ).toBeNull();
    expect(preview.head.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe(
      'summary',
    );
    seo.update(site, { title: 'Missing' });
    expect(
      preview.head.querySelector(
        'link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"]',
      ),
    ).toBeNull();
    expect(preview.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow',
    );
  });

  it('allows an approved production prerender to omit noindex only on business pages', () => {
    const serverDocument = document.implementation.createHTMLDocument();
    TestBed.configureTestingModule({
      providers: [
        { provide: DOCUMENT, useValue: serverDocument },
        { provide: PLATFORM_ID, useValue: 'server' },
      ],
    });
    const seo = TestBed.inject(SeoService);
    seo.update({ ...site, allowIndexing: false }, { title: 'Home' }, { path: '/' });
    expect(serverDocument.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow',
    );
    seo.update(site, { title: 'Home' }, { path: '/' });
    expect(serverDocument.head.querySelector('meta[name="robots"]')).toBeNull();
    seo.update(site, { title: 'Missing' });
    expect(serverDocument.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow',
    );
  });
});
