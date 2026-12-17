import { NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { Product, ProductCategory } from 'website-kit';
import type { SeoPageData } from '../../../config/seo-page-data';
import { flexwrapSiteConfig } from '../../../config/site-config';
import {
  categoryImages,
  productImages,
  productsOverviewImage,
} from '../../../content/catalogue/catalogue-images';
import {
  categoryCues,
  categorySelection,
  productGuidance,
} from '../../../content/catalogue/product-guidance';
import type { InnerPageImage } from '../../../content/inner-page-images';
import { filmPurposes } from '../film-purposes';
import { CataloguePhoto } from './catalogue-photo';
import { InnerPageBanner } from './inner-page-banner';

@Component({
  selector: 'app-flexwrap-catalogue',
  imports: [RouterLink, InnerPageBanner, NgTemplateOutlet, CataloguePhoto],
  templateUrl: './catalogue-page.html',
  styleUrl: './secondary-pages.scss',
})
export class CataloguePage {
  private readonly data = inject(ActivatedRoute).snapshot.data;
  protected readonly category = this.data['category'] as ProductCategory | undefined;
  protected readonly product = this.data['product'] as Product | undefined;
  protected readonly seo = this.data['seo'] as SeoPageData;
  protected readonly hero = this.data['hero'] as InnerPageImage | undefined;
  protected readonly categories = flexwrapSiteConfig.productCategories;
  protected readonly purpose = filmPurposes;
  protected readonly categoryImages = categoryImages;
  protected readonly productImages = productImages;
  protected readonly mobileHero = this.product
    ? productImages[this.product.slug]
    : this.category
      ? categoryImages['/products/' + this.category.slug]
      : productsOverviewImage;
  protected readonly cues = categoryCues;
  protected readonly selection = categorySelection;
  protected readonly guidance = this.product ? productGuidance[this.product.id] : undefined;
  protected readonly related =
    this.category?.products?.filter(({ id }) => id !== this.product?.id) ?? [];
}
