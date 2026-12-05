import { Component, input } from '@angular/core';

@Component({
  selector: 'lib-website-kit',
  template: `<h1>{{ title() }}</h1><ng-content />`,
})
export class WebsiteKit {
  readonly title = input.required<string>();
}
