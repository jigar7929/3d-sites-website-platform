import { Component } from '@angular/core';
import { WebsiteKit } from 'website-kit';

@Component({
  selector: 'app-home',
  imports: [WebsiteKit],
  template: `<main><lib-website-kit title="Starter website"><p>A foundation for your website.</p></lib-website-kit></main>`,
})
export class Home {}
