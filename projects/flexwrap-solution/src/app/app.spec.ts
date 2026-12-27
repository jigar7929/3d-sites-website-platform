import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { FlexwrapSeoStrategy } from './config/flexwrap-seo';

describe('FlexWrap corporate site', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: TitleStrategy, useClass: FlexwrapSeoStrategy }],
    });
  });

  it('renders the approved hero, purpose-led categories and working contact actions', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;

    expect(page.querySelector('h1')?.textContent?.trim()).toBe(
      'Protecting Surfaces. Securing Products. Delivering Confidence.',
    );
    expect(
      [...page.querySelectorAll('.range-card .eyebrow')].map((node) => node.textContent?.trim()),
    ).toEqual(['Protect', 'Secure', 'Bundle', 'Seal']);
    expect(
      [...page.querySelectorAll('.range-card')].map((link) => link.getAttribute('href')),
    ).toEqual([
      '/products/surface-protection-film',
      '/products/stretch-film',
      '/products/shrink-film',
      '/products/bopp-self-adhesive-tape',
    ]);
    expect(page.querySelector('footer address')?.textContent).toContain(
      'Ahmedabad, Gujarat 382345',
    );
    expect(page.querySelector('a[href="https://wa.me/919624425349"]')).not.toBeNull();
    expect(page.querySelector('a[href="mailto:flexwrapsolution@gmail.com"]')).not.toBeNull();
    expect(page.querySelector('a[href="tel:+919624425349"]')).not.toBeNull();
    expect(TestBed.inject(Title).getTitle()).toContain(
      'FlexWrap Solution | Surface Protection Film',
    );
  });

  it('supports disclosure controls and restores focus on Escape', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const mobile = page.querySelector<HTMLButtonElement>('[aria-controls="primary-navigation"]')!;
    const products = page.querySelector<HTMLButtonElement>('[aria-controls^="navigation-group-"]')!;
    const menu = page.querySelector<HTMLElement>(`#${products.getAttribute('aria-controls')}`)!;

    expect(menu.hidden).toBe(true);
    mobile.click();
    products.click();
    await fixture.whenStable();
    expect(mobile.getAttribute('aria-expanded')).toBe('true');
    expect(products.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hidden).toBe(false);
    expect(menu.querySelectorAll('.mega-card')).toHaveLength(4);

    menu
      .querySelector('a')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(products);
    products.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(mobile.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(mobile);
  });

  it('renders category and product routes and redirects the duplicate Shrink Film route', async () => {
    const harness = await RouterTestingHarness.create('/products/stretch-film');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe(
      'Stretch Film',
    );
    expect(harness.routeNativeElement?.querySelectorAll('.list-links a')).toHaveLength(6);
    expect(harness.routeNativeElement?.querySelector('.specs')?.textContent).toContain('LLDPE');

    await harness.navigateByUrl('/products/stretch-film/hand-stretch-film');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe(
      'Hand Stretch Film',
    );
    expect(harness.routeNativeElement?.querySelector('.product-specifications')).toBeNull();
    expect(harness.routeNativeElement?.querySelector('#specs')?.textContent).toBe(
      'Indicative category specifications',
    );
    expect(harness.routeNativeElement?.querySelector('.specs')?.textContent).toContain('LLDPE');
    expect(harness.routeNativeElement?.querySelector('.product-intro p')?.textContent).toContain(
      'manual',
    );
    expect(
      harness.routeNativeElement?.querySelectorAll('.related-products a').length,
    ).toBeGreaterThan(0);
    expect(
      harness.routeNativeElement?.querySelector('.inner-banner-image')?.getAttribute('src'),
    ).toBe('/images/hero/hand-stretch-film.webp');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toContain(
      'hand stretch film rolls',
    );

    await harness.navigateByUrl('/products/shrink-film/shrink-film');
    expect(TestBed.inject(Router).url).toBe('/products/shrink-film');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe(
      'Shrink Film',
    );
    expect(TestBed.inject(Title).getTitle()).toBe(
      'PE Shrink Film for Bottle Multipacks | FlexWrap Solution',
    );
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toContain(
      'water bottle multipacks',
    );
  });

  it('renders confirmed product specifications separately from indicative category guidance', async () => {
    const path = 'products/stretch-film/hand-stretch-film';
    const data = routes.find((route) => route.path === path)!.data!;
    const product = {
      ...data['product'],
      specifications: [{ label: 'Confirmed roll width', value: 420, unit: 'mm' }],
    };
    TestBed.inject(Router).resetConfig(
      routes.map((route) =>
        route.path === path ? { ...route, data: { ...data, product } } : route,
      ),
    );
    const { routeNativeElement: page } = await RouterTestingHarness.create('/' + path);
    const confirmed = page?.querySelector('[aria-labelledby="product-specs"]');
    const indicative = page?.querySelector('[aria-labelledby="specs"]');
    expect(confirmed?.querySelector('h2')?.textContent).toBe('Confirmed product specifications');
    expect(confirmed?.querySelector('dt')?.textContent).toBe('Confirmed roll width');
    expect(confirmed?.querySelector('dd')?.textContent?.trim()).toBe('420 mm');
    expect(confirmed?.textContent).not.toContain('LLDPE');
    expect(indicative?.querySelector('h2')?.textContent).toBe('Indicative category specifications');
    expect(indicative?.textContent).toContain('LLDPE');
    expect(indicative?.textContent).not.toContain('Confirmed roll width');
  });

  it.each([
    '/products/unknown-category',
    '/products/bopp-self-adhesive-tape/hand-stretch-film',
    '/missing-page',
  ])('shows a non-indexable branded not-found page at %s', async (url) => {
    const harness = await RouterTestingHarness.create(url);
    const page = harness.routeNativeElement!;
    const meta = TestBed.inject(Meta);
    expect(TestBed.inject(Router).url).toBe(url);
    expect(TestBed.inject(Title).getTitle()).toBe('Page not found | FlexWrap Solution');
    expect(page.querySelector('main#main-content h1')?.textContent?.trim()).toBe('Page not found');
    expect(page.querySelector('a[href="/"]')?.textContent?.trim()).toBe('Home');
    expect(page.querySelector('a[href="/products"]')?.textContent?.trim()).toBe('Products');
    expect(meta.getTag('name="robots"')?.content).toBe('noindex, follow');

    await harness.navigateByUrl('/products');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe('Products');
    expect(meta.getTag('name="robots"')?.content).toBe('noindex, follow');
  });

  it('replaces the head on product, quote, 404 and home navigation without duplicate tags', async () => {
    const harness = await RouterTestingHarness.create('/products/stretch-film');
    const head = document.head;
    const origin = 'https://www.flexwrapsolution.com';
    const name = (key: string) => `meta[name="${key}"]`;
    const property = (key: string) => `meta[property="${key}"]`;
    const tag = (selector: string, attribute: string) => {
      const elements = head.querySelectorAll(selector);
      expect(elements).toHaveLength(1);
      return elements[0].getAttribute(attribute);
    };
    const graph = () => {
      const blocks = head.querySelectorAll('script[type="application/ld+json"]');
      expect(blocks).toHaveLength(1);
      return JSON.parse(blocks[0].textContent!)['@graph'] as Record<string, unknown>[];
    };

    expect(graph().some((node: Record<string, unknown>) => node['@type'] === 'ItemList')).toBe(
      true,
    );
    await harness.navigateByUrl(
      '/products/stretch-film/hand-stretch-film?source=menu#specifications',
    );
    expect(tag('link[rel="canonical"]', 'href')).toBe(
      `${origin}/products/stretch-film/hand-stretch-film/`,
    );
    const productTitle = 'Hand Stretch Film for Manual Pallet Wrap | FlexWrap Solution';
    expect(tag(property('og:title'), 'content')).toBe(productTitle);
    expect(tag(name('description'), 'content')).toContain('manual wrapping');
    expect(tag(name('twitter:title'), 'content')).toBe(productTitle);
    expect(graph().map((node: Record<string, unknown>) => node['@type'])).toEqual([
      'WebPage',
      'BreadcrumbList',
    ]);

    await harness.navigateByUrl('/request-a-quote');
    expect(tag(property('og:url'), 'content')).toBe(`${origin}/request-a-quote/`);
    expect(tag(name('description'), 'content')).toContain('packaging requirements');

    await harness.navigateByUrl('/not-a-business-page');
    for (const selector of [
      'link[rel="canonical"]',
      name('description'),
      'meta[property^="og:"]',
      'meta[name^="twitter:"]',
      'script[type="application/ld+json"]',
    ]) {
      expect(head.querySelector(selector)).toBeNull();
    }
    expect(tag(name('robots'), 'content')).toBe('noindex, follow');

    await harness.navigateByUrl('/');
    expect(tag('link[rel="canonical"]', 'href')).toBe(`${origin}/`);
    expect(tag(property('og:image'), 'content')).toBe(`${origin}/images/brand/flexwrap-share.png`);
    expect(graph().map((node: Record<string, unknown>) => node['@type'])).toEqual([
      'WebPage',
      'Organization',
      'WebSite',
    ]);
    expect(tag(name('robots'), 'content')).toBe('noindex, follow');
  });
});
