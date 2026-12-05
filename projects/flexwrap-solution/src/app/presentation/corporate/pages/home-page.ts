import { Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { contactLinks } from 'website-kit';
import { flexwrapContent, flexwrapSiteConfig } from '../../../config/site-config';
import { filmPurposes } from '../film-purposes';

@Component({
  selector: 'app-flexwrap-home',
  imports: [RouterLink],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly site = flexwrapSiteConfig;
  protected readonly home = flexwrapContent.homepage;
  protected readonly headlineLines = this.home.headline.split(/(?<=\.) /);
  protected readonly purpose = filmPurposes;
  protected readonly links = contactLinks(this.site.contact);
  protected readonly supply = flexwrapContent.exportSupply;
  protected readonly industries = flexwrapContent.industries;

  constructor() {
    inject(Meta).updateTag({
      name: 'description',
      content: this.site.seoByPath['/'].description,
    });
  }
}
