import { Component, computed, input, model, signal } from '@angular/core';
import { countries, getCountry, type CountryCode } from '../../countries/countries';

@Component({
  selector: 'lib-country-select',
  templateUrl: './country-select.html',
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }

    label {
      display: block;
      margin-block-end: 0.375rem;
    }

    input,
    select {
      box-sizing: border-box;
      inline-size: 100%;
      min-block-size: 2.75rem;
      margin-block-end: 0.75rem;
      padding: 0.5rem;
      font: inherit;
    }

    p {
      margin: 0;
    }
  `,
})
export class CountrySelect {
  readonly controlId = input.required<string>();
  readonly countryCode = model.required<CountryCode | null>();
  readonly name = input('country');
  readonly disabled = input(false);
  readonly errorId = input<string | null>(null);

  protected readonly search = signal('');
  protected readonly matches = computed(() => {
    const search = this.search().trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    return search
      ? countries.filter(({ name }) =>
          name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().includes(search),
        )
      : countries;
  });
  protected readonly currentOutsideMatches = computed(() => {
    const country = getCountry(this.countryCode());
    return country && !this.matches().includes(country) ? country : undefined;
  });

  protected choose(event: Event): void {
    const code = (event.target as HTMLSelectElement).value;
    this.countryCode.set(getCountry(code)?.code ?? null);
  }

  clearSearch(): void {
    this.search.set('');
  }
}
