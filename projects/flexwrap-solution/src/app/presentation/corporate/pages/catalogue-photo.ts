import { Component, input } from '@angular/core';
import type { NavigationCardImage } from 'website-kit';

@Component({
  selector: 'app-catalogue-photo',
  template: `
    @let photo = image();
    <img
      [src]="photo.src"
      [width]="photo.width"
      [height]="photo.height"
      alt=""
      loading="lazy"
      decoding="async"
    />
    @if (photo.credit; as credit) {
      <small class="photo-credit">{{ credit }}</small>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      aspect-ratio: 20 / 13;
      background: var(--grey);
      border-radius: 0.28rem;
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .photo-credit {
      position: absolute;
      right: 0.25rem;
      bottom: 0.25rem;
      padding: 0.1rem 0.3rem;
      border-radius: 0.18rem;
      color: var(--navy);
      background: #fff;
      font-size: 0.68rem;
      line-height: 1.2;
    }
  `,
})
export class CataloguePhoto {
  readonly image = input.required<NavigationCardImage>();
}
