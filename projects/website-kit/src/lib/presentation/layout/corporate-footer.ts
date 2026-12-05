import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { BrandConfig, ContactInfo } from '../../contracts/company';
import type { NavigationItem } from '../../contracts/site-config';
import { contactLinks } from './contact-links';

@Component({
  selector: 'lib-corporate-footer',
  imports: [RouterLink],
  templateUrl: './corporate-footer.html',
  styleUrl: './corporate-footer.scss',
})
export class CorporateFooter {
  readonly brand = input.required<BrandConfig & { readonly name: string }>();
  readonly homeHref = input.required<string>();
  readonly tagline = input<string>();
  readonly quickLinks = input<readonly NavigationItem[]>([]);
  readonly secondaryHeading = input<string>();
  readonly secondaryLinks = input<readonly NavigationItem[]>([]);
  readonly contact = input<ContactInfo & { readonly person?: string }>();
  readonly topFragment = input<string>();
  protected readonly links = computed(() => contactLinks(this.contact() ?? {}));
  protected readonly router = inject(Router);
  protected readonly year = new Date().getUTCFullYear();
}
