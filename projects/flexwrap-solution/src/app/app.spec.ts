import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('FlexWrap landing page', () => {
  it('shows approved content and uses reachable landing page and contact links', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement!;

    expect(page.querySelector('h1')?.textContent?.trim()).toBe(
      'Protecting Surfaces. Securing Products. Delivering Confidence.',
    );
    expect(
      [...page.querySelectorAll('#products h3')].map((node) => node.textContent?.trim()),
    ).toEqual([
      'Surface Protection Film',
      'Stretch Film',
      'Shrink Film',
      'BOPP Self-Adhesive Tape',
    ]);
    expect(page.querySelector('#contact address')?.textContent).toContain(
      'Ahmedabad, Gujarat 382345',
    );
    expect(page.querySelector('a[href="https://wa.me/919624425349"]')?.textContent?.trim()).toBe(
      'Contact on WhatsApp',
    );
    expect(page.querySelector('a[href="mailto:flexwrapsolution@gmail.com"]')).not.toBeNull();
    expect(page.querySelector('a[href="tel:+919624425349"]')).not.toBeNull();
    expect(page.querySelectorAll('.actions a[href^="#"]')).toHaveLength(2);
    for (const link of page.querySelectorAll('.actions a[href^="#"]')) {
      expect(page.querySelector(link.getAttribute('href')!)).not.toBeNull();
    }
    expect(page.querySelector('a[href^="/products"]')).toBeNull();
    expect(TestBed.inject(Title).getTitle()).toContain(
      'FlexWrap Solution | Surface Protection Film',
    );
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toContain(
      'FlexWrap Solution offers customizable surface protection films',
    );
  });
});
