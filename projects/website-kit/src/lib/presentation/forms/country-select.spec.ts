import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { CountryCode } from '../../countries/countries';
import { CountrySelect } from './country-select';

@Component({
  imports: [CountrySelect],
  template: `
    <form>
      <lib-country-select controlId="country" [(countryCode)]="countryCode" />
    </form>
  `,
})
class ExampleInquiryForm {
  readonly defaultCountry: CountryCode = 'IN';
  readonly countryCode = signal<CountryCode | null>(this.defaultCountry);
}

describe('CountrySelect', () => {
  it('filters country names, submits an ISO code and accepts the configured reset value', async () => {
    const fixture = TestBed.createComponent(ExampleInquiryForm);
    await fixture.whenStable();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    const search = form.querySelector<HTMLInputElement>('input[type="search"]')!;
    const select = form.querySelector<HTMLSelectElement>('select')!;

    expect(select.options).toHaveLength(250);
    expect(select.selectedOptions[0].text).toBe('India');
    expect(new FormData(form).get('country')).toBe('IN');

    search.value = 'ALAND';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect([...select.options].map((option) => option.value)).toEqual(['', 'IN', 'AX', 'NZ']);
    expect(select.value).toBe('IN');

    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    search.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(select);

    select.value = 'AX';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.countryCode()).toBe('AX');
    expect(new FormData(form).get('country')).toBe('AX');

    fixture.componentInstance.countryCode.set(fixture.componentInstance.defaultCountry);
    await fixture.whenStable();
    expect(select.value).toBe('IN');
  });

  it('requires a selection and keeps it visible when a search has no matches', async () => {
    const fixture = TestBed.createComponent(ExampleInquiryForm);
    fixture.componentInstance.countryCode.set(null);
    await fixture.whenStable();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    const search = form.querySelector<HTMLInputElement>('input[type="search"]')!;
    const select = form.querySelector<HTMLSelectElement>('select')!;

    expect(select.validity.valueMissing).toBe(true);
    fixture.componentInstance.countryCode.set('GB');
    search.value = 'no-match';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    expect(form.querySelector('[role="status"]')?.textContent).toBe('No matching countries.');
    expect(select.selectedOptions[0].text).toBe('United Kingdom');
    expect(select.validity.valid).toBe(true);
  });
});
