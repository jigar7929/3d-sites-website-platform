import { Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { contactLinks, InquiryForm, submitInquiry, type InquirySubmitter } from 'website-kit';
import { FLEXWRAP_INQUIRY_CONFIG } from '../../../config/inquiry-config';
import { flexwrapContent, flexwrapSiteConfig } from '../../../config/site-config';

@Component({
  selector: 'app-flexwrap-information',
  imports: [RouterLink, InquiryForm],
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
  protected readonly inquiryConfig = inject(FLEXWRAP_INQUIRY_CONFIG);
  protected readonly sendInquiry: InquirySubmitter = (submission) =>
    submitInquiry(this.inquiryConfig.endpoint, submission);

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: this.data['description'] });
  }
}
