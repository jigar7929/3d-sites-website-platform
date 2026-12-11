import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-flexwrap-not-found',
  imports: [RouterLink],
  styleUrl: './secondary-pages.scss',
  template: `
    <main id="main-content" tabindex="-1">
      <div class="page-banner">
        <div class="container">
          <h1>Page not found</h1>
          <p>The page you requested could not be found. Use the links below to continue.</p>
          <div class="button-row">
            <a class="button button-primary" routerLink="/">Home</a>
            <a class="button button-secondary" routerLink="/products">Products</a>
          </div>
        </div>
      </div>
    </main>
  `,
})
export class NotFoundPage {}
