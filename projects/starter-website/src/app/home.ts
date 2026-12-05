import { Component } from '@angular/core';
import { WebsiteKit } from 'website-kit';
import { starterSiteConfig } from './site-config';

@Component({
  selector: 'app-home',
  imports: [WebsiteKit],
  template: `
    <main>
      <lib-website-kit [title]="company.name">
        @if (company.introduction; as introduction) {
          <p>{{ introduction }}</p>
        }
      </lib-website-kit>
    </main>
  `,
})
export class Home {
  protected readonly company = starterSiteConfig.company;
}
