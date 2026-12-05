import { Component } from '@angular/core';

@Component({
  selector: 'app-film-transition',
  template: `
    <svg viewBox="0 0 1440 104" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 56 C260 132 498 5 852 21 C1105 30 1230 72 1440 13 V104 H0Z" fill="#c9e7fa" />
      <path d="M0 76 C236 127 510 28 816 38 C1099 46 1235 92 1440 37 V104 H0Z" fill="#1479c9" />
      <path d="M0 89 C256 125 502 51 804 57 C1098 64 1231 107 1440 55 V104 H0Z" fill="#0b2e59" />
    </svg>
  `,
  styles: 'svg{display:block;width:100%;height:clamp(2.5rem,6vw,6.5rem)}',
})
export class FilmTransition {}
