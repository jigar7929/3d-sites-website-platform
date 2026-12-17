import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { contactLinks } from 'website-kit';
import { flexwrapContent, flexwrapSiteConfig } from '../../../config/site-config';
import { categoryImages } from '../../../content/catalogue/catalogue-images';
import { filmPurposes } from '../film-purposes';
import { CataloguePhoto } from './catalogue-photo';

@Component({
  selector: 'app-flexwrap-home',
  imports: [RouterLink, CataloguePhoto],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly site = flexwrapSiteConfig;
  protected readonly home = flexwrapContent.homepage;
  protected readonly headlineLines = this.home.headline.split(/(?<=\.) /);
  protected readonly purpose = filmPurposes;
  protected readonly categoryImages = categoryImages;
  protected readonly links = contactLinks(this.site.contact);
  protected readonly supply = flexwrapContent.exportSupply;
  protected readonly industries = flexwrapContent.industries;
}
