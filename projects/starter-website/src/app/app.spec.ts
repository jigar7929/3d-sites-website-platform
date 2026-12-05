import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { starterSiteConfig } from './site-config';

describe('starter website', () => {
  it('renders the configured company name and introduction at the home route', async () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    const content = harness.routeNativeElement?.querySelector('lib-website-kit');
    expect(content?.querySelector('h1')?.textContent).toBe(starterSiteConfig.company.name);
    expect(content?.querySelector('p')?.textContent).toBe(starterSiteConfig.company.introduction);
  });
});
