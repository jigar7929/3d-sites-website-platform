import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { contactLinks, CorporateFooter, CorporateHeader } from 'website-kit';
import { flexwrapSiteConfig } from './config/site-config';
import { categoryImages } from './content/catalogue/catalogue-images';
import { filmPurposes } from './presentation/corporate/film-purposes';
import { FilmTransition } from './presentation/corporate/layout/film-transition';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, CorporateHeader, CorporateFooter, FilmTransition],
  styleUrl: './presentation/corporate/layout/inquiry.scss',
  template: `
    <div id="top" tabindex="-1"></div>
    <a class="skip-link" [href]="router.url.split('#')[0] + '#main-content'">Skip to content</a>
    <lib-corporate-header
      [brand]="site.brand"
      homeHref="/"
      [navigation]="navigation"
      [contact]="site.contact"
      utilityText="Domestic &amp; international supply"
      [primaryAction]="quote"
      [overviewLabels]="{ '/products': 'View all products' }"
      [cardLabels]="purposeLabels"
      [cardImages]="categoryImages"
    />
    <router-outlet />
    <lib-corporate-footer
      [brand]="site.brand"
      homeHref="/"
      [tagline]="site.company.tagline"
      [quickLinks]="quickLinks"
      secondaryHeading="Products"
      [secondaryLinks]="productLinks"
      [contact]="site.contact"
      topFragment="top"
    >
      <section class="inquiry" aria-labelledby="inquiry-title">
        <div class="container inquiry-inner">
          <div>
            <p class="eyebrow">Talk to FlexWrap</p>
            <h2 id="inquiry-title">Your requirements. Our flexibility.</h2>
            <p>Tell us what you need to protect, wrap or seal.</p>
          </div>
          <div class="button-row">
            <a class="button button-primary" routerLink="/request-a-quote">
              Request a Quote <span aria-hidden="true">&#8599;</span>
            </a>
            <a class="button button-secondary" [href]="links.whatsapp">WhatsApp</a>
          </div>
        </div>
      </section>
      <app-film-transition />
    </lib-corporate-footer>
  `,
})
export class App {
  protected readonly site = flexwrapSiteConfig;
  protected readonly categoryImages = categoryImages;
  protected readonly router = inject(Router);
  protected readonly links = contactLinks(this.site.contact);
  protected readonly quote = this.site.navigation.find(({ href }) => href === '/request-a-quote');
  protected readonly navigation = this.site.navigation.filter((item) => item !== this.quote);
  protected readonly quickLinks = this.site.navigation.filter(({ children }) => !children);
  protected readonly productLinks =
    this.site.navigation.find(({ href }) => href === '/products')?.children ?? [];
  protected readonly purposeLabels = Object.fromEntries(
    this.site.productCategories.map(({ slug }) => [`/products/${slug}`, filmPurposes[slug]]),
  );
}
