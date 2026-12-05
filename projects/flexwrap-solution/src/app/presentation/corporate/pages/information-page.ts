import { Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { contactLinks } from 'website-kit';
import { flexwrapContent, flexwrapSiteConfig } from '../../../config/site-config';

@Component({
  selector: 'app-flexwrap-information',
  imports: [RouterLink],
  templateUrl: './information-page.html',
  styleUrl: './secondary-pages.scss',
})
export class InformationPage {
  private readonly data = inject(ActivatedRoute).snapshot.data;
  protected readonly page = this.data['page'] as string;
  protected readonly heading = this.data['heading'] as string;
  protected readonly site = flexwrapSiteConfig;
  protected readonly content = flexwrapContent;
  protected readonly links = contactLinks(this.site.contact);

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: this.data['description'] });
  }
}
