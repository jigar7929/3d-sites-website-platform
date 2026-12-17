import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { contactLinks, InquiryForm, submitInquiry, type InquirySubmitter } from 'website-kit';
import { FLEXWRAP_INQUIRY_CONFIG } from '../../../config/inquiry-config';
import { flexwrapContent, flexwrapSiteConfig } from '../../../config/site-config';
import { categoryImages } from '../../../content/catalogue/catalogue-images';
import type { InnerPageImage } from '../../../content/inner-page-images';
import { InnerPageBanner } from './inner-page-banner';
import { CataloguePhoto } from './catalogue-photo';

@Component({
  selector: 'app-flexwrap-information',
  imports: [RouterLink, InquiryForm, InnerPageBanner, CataloguePhoto],
  templateUrl: './information-page.html',
  styleUrl: './secondary-pages.scss',
})
export class InformationPage {
  private readonly data = inject(ActivatedRoute).snapshot.data;
  protected readonly page = this.data['page'] as string;
  protected readonly heading = this.data['heading'] as string;
  protected readonly hero = this.data['hero'] as InnerPageImage | undefined;
  protected readonly site = flexwrapSiteConfig;
  protected readonly content = flexwrapContent;
  protected readonly categoryImages = categoryImages;
  protected readonly links = contactLinks(this.site.contact);
  protected readonly inquiryConfig = inject(FLEXWRAP_INQUIRY_CONFIG);
  protected readonly sendInquiry: InquirySubmitter = (submission) =>
    submitInquiry(this.inquiryConfig.endpoint, submission);
}
