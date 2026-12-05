import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CorporateFooter } from './corporate-footer';
import { CorporateHeader } from './corporate-header';

@Component({
  imports: [CorporateHeader, CorporateFooter],
  template: `
    <lib-corporate-header
      [brand]="brand"
      homeHref="/welcome"
      [navigation]="navigation"
      [contact]="contact"
      utilityText="Workshop appointments"
      [primaryAction]="{ label: 'Book an appointment', href: '/appointments' }"
      [overviewLabels]="{ '/services': 'All services' }"
      [cardLabels]="{ '/services/repairs': 'Maintain' }"
    />
    <lib-corporate-footer
      [brand]="brand"
      homeHref="/welcome"
      tagline="Tools kept in working order"
      secondaryHeading="Services"
      [secondaryLinks]="navigation[0].children"
      [contact]="contact"
    >
      <p>Bring your equipment to the workshop.</p>
    </lib-corporate-footer>
  `,
})
class ExampleLayout {
  protected readonly brand = {
    name: 'Example Workshop',
    logo: { src: '/workshop-mark.svg', alt: 'Example Workshop' },
  };
  protected readonly contact = { phone: '+1 (202) 555-0100', address: '10 Example Street' };
  protected readonly navigation = [
    {
      label: 'Services',
      href: '/services',
      children: [{ label: 'Repairs', href: '/services/repairs' }],
    },
  ];
}

describe('optional corporate layout', () => {
  it('renders an alternative client with its own branding, routes, contact and projected content', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ExampleLayout);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const header = page.querySelector('header')!;
    const footer = page.querySelector('footer')!;

    expect(header.querySelector('a[href="/welcome"] img')?.getAttribute('src')).toBe(
      '/workshop-mark.svg',
    );
    expect(header.querySelector('a[href="/appointments"]')?.textContent?.trim()).toBe(
      'Book an appointment',
    );
    expect(page.querySelector('a[href="tel:+12025550100"]')).not.toBeNull();
    expect(page.querySelector('a[href^="mailto:"]')).toBeNull();

    header.querySelector<HTMLButtonElement>('[aria-controls="navigation-group-0"]')!.click();
    await fixture.whenStable();
    const submenu = header.querySelector<HTMLElement>('#navigation-group-0')!;
    expect(submenu.hidden).toBe(false);
    expect(submenu.querySelector('a[href="/services"]')?.textContent).toContain('All services');
    expect(submenu.querySelector('a[href="/services/repairs"]')?.textContent).toContain('Maintain');

    expect(footer.querySelector('a[href="/welcome"]')?.textContent?.trim()).toBe(
      'Example Workshop',
    );
    expect(footer.querySelector('a[href="/services/repairs"]')?.textContent?.trim()).toBe(
      'Repairs',
    );
    expect(footer.querySelector('address')?.textContent).toContain('10 Example Street');
    expect(page.querySelector('lib-corporate-footer > p')?.textContent).toContain(
      'Bring your equipment',
    );
  });
});
