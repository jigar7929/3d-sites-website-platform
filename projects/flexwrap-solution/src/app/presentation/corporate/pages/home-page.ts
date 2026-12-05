import { Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { flexwrapContent, flexwrapSiteConfig } from '../../../config/site-config';

@Component({
  selector: 'app-flexwrap-home',
  templateUrl: './home-page.html',
})
export class HomePage {
  protected readonly site = flexwrapSiteConfig;
  protected readonly home = flexwrapContent.homepage;
  protected readonly phone = this.site.contact.phone.replace(/[^+\d]/g, '');
  protected readonly whatsappUrl = `https://wa.me/${this.site.contact.whatsapp.replace(/\D/g, '')}`;

  constructor() {
    inject(Meta).updateTag({
      name: 'description',
      content: this.site.seoByPath['/'].description,
    });
  }
}
