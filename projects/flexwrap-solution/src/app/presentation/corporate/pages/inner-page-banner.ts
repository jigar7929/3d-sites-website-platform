import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { NavigationCardImage } from 'website-kit';
import type { PageLink } from '../../../config/seo-page-data';
import type { InnerPageImage } from '../../../content/inner-page-images';

@Component({
  selector: 'app-inner-page-banner',
  imports: [RouterLink],
  templateUrl: './inner-page-banner.html',
  styleUrl: './inner-page-banner.scss',
})
export class InnerPageBanner {
  readonly heading = input.required<string>();
  readonly parents = input<readonly PageLink[]>([]);
  readonly image = input<InnerPageImage>();
  readonly mobileImage = input<NavigationCardImage>();
  readonly eyebrow = input<string>();
  readonly summary = input<string>();
}
