import { Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { Product, ProductCategory } from 'website-kit';
import { flexwrapSiteConfig } from '../../../config/site-config';
import { filmPurposes } from '../film-purposes';

@Component({
  selector: 'app-flexwrap-catalogue',
  imports: [RouterLink],
  templateUrl: './catalogue-page.html',
  styleUrl: './secondary-pages.scss',
})
export class CataloguePage {
  private readonly data = inject(ActivatedRoute).snapshot.data;
  protected readonly category = this.data['category'] as ProductCategory | undefined;
  protected readonly product = this.data['product'] as Product | undefined;
  protected readonly categories = flexwrapSiteConfig.productCategories;
  protected readonly purpose = filmPurposes;

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: this.data['description'] });
  }
}
