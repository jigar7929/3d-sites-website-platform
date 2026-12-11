import { inject, Injectable } from '@angular/core';
import { PRIMARY_OUTLET, TitleStrategy, type RouterStateSnapshot } from '@angular/router';
import { canonicalPageUrl, SeoService } from 'website-kit';
import { postalAddress } from '../content/company';
import type { SeoPageData } from './seo-page-data';
import { flexwrapSiteConfig as site } from './site-config';

function structuredData(path: string, page: SeoPageData): Record<string, unknown> {
  const url = (path: string) => canonicalPageUrl(site.seo.origin, path);
  const home = url('/');
  const website = `${home}#website`;
  const organization = `${home}#organization`;
  const canonical = url(path);
  const trail = path === '/' ? undefined : `${canonical}#breadcrumb`;
  const listing = page.items ? `${canonical}#list` : undefined;
  const graph: Record<string, unknown>[] = [
    {
      '@type': listing ? 'CollectionPage' : 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: page.metadata.title,
      description: page.metadata.description,
      isPartOf: { '@id': website },
      ...(trail ? { breadcrumb: { '@id': trail } } : {}),
      ...(listing ? { mainEntity: { '@id': listing } } : {}),
    },
  ];

  if (trail) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': trail,
      itemListElement: [
        { path: '/', name: 'Home' },
        ...(page.parents ?? []),
        { path, name: page.name },
      ].map(({ path, name }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        item: url(path),
      })),
    });
  } else {
    graph.push(
      {
        '@type': 'Organization',
        '@id': organization,
        name: site.company.name,
        url: home,
        logo: new URL(site.brand.logo.src, home).href,
        telephone: site.contact.phone,
        email: site.contact.email,
        address: { '@type': 'PostalAddress', ...postalAddress },
      },
      {
        '@type': 'WebSite',
        '@id': website,
        name: site.company.name,
        url: home,
        publisher: { '@id': organization },
      },
    );
  }

  if (page.items) {
    graph.push({
      '@type': 'ItemList',
      '@id': listing,
      itemListElement: page.items.map(({ path, name }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        url: url(path),
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

@Injectable()
export class FlexwrapSeoStrategy extends TitleStrategy {
  private readonly seo = inject(SeoService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    let route = snapshot.root;
    for (
      let child = route.children.find(({ outlet }) => outlet === PRIMARY_OUTLET);
      child;
      child = route.children.find(({ outlet }) => outlet === PRIMARY_OUTLET)
    ) {
      route = child;
    }

    const page = route.data['seo'] as SeoPageData | undefined;
    if (!page) {
      this.seo.update(site.seo, { title: this.buildTitle(snapshot) ?? site.company.name });
      return;
    }

    const path = `/${route.routeConfig?.path ?? ''}`;
    this.seo.update(site.seo, page.metadata, { path, structuredData: structuredData(path, page) });
  }
}
