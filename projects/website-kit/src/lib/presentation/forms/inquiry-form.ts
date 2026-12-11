import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
  type OnInit,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, type ValidatorFn } from '@angular/forms';
import type { CountryCode } from '../../countries/countries';
import {
  inquiryFieldError,
  inquiryLimits,
  parseInquiryFields,
  type InquiryFields,
} from '../../inquiry/inquiry';
import type { InquirySubmitter } from '../../inquiry/submit-inquiry';
import { CountrySelect } from './country-select';
import { TurnstileChallenge } from './turnstile-challenge';

function fieldValidator(field: keyof InquiryFields): ValidatorFn {
  return (control) => {
    const error = inquiryFieldError(field, control.value);
    return error ? { inquiry: error } : null;
  };
}

function textControl(field: keyof InquiryFields): FormControl<string> {
  return new FormControl('', { nonNullable: true, validators: fieldValidator(field) });
}

@Component({
  selector: 'lib-inquiry-form',
  imports: [ReactiveFormsModule, CountrySelect, TurnstileChallenge],
  templateUrl: './inquiry-form.html',
  styleUrl: './inquiry-form.scss',
})
export class InquiryForm implements OnInit {
  readonly defaultCountry = input.required<CountryCode>();
  readonly turnstileSiteKey = input.required<string>();
  readonly submitInquiry = input.required<InquirySubmitter>();
  readonly formId = input('inquiry');

  protected readonly limits = inquiryLimits;
  protected readonly form = new FormGroup({
    companyName: textControl('companyName'),
    contactPerson: textControl('contactPerson'),
    mobileNumber: textControl('mobileNumber'),
    emailAddress: textControl('emailAddress'),
    country: new FormControl<CountryCode | null>(null, { validators: fieldValidator('country') }),
    additionalMessage: textControl('additionalMessage'),
  });
  protected readonly textFields = [
    { name: 'companyName', label: 'Company Name', type: 'text', autocomplete: 'organization' },
    { name: 'contactPerson', label: 'Contact Person', type: 'text', autocomplete: 'name' },
    { name: 'mobileNumber', label: 'Mobile Number', type: 'tel', autocomplete: 'tel' },
    { name: 'emailAddress', label: 'Email Address', type: 'email', autocomplete: 'email' },
  ] as const;
  protected readonly sending = signal(false);
  protected readonly submitted = signal(false);
  protected readonly feedback = signal<{ kind: 'success' | 'error'; message: string } | null>(null);
  protected readonly token = signal<string | null>(null);
  private readonly countrySelect = viewChild.required(CountrySelect);
  private readonly challenge = viewChild(TurnstileChallenge);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private retry?: { signature: string; requestId: string; startedAt: number };

  ngOnInit(): void {
    this.form.controls.country.setValue(this.defaultCountry());
  }

  protected setCountry(country: CountryCode | null): void {
    this.form.controls.country.setValue(country);
    this.form.controls.country.markAsTouched();
  }

  protected errorFor(field: keyof InquiryFields): string | null {
    const control = this.form.controls[field];
    return control.touched || this.submitted()
      ? (control.getError('inquiry') as string | null)
      : null;
  }

  protected async submit(): Promise<void> {
    if (this.sending()) return;
    this.feedback.set(null);
    this.submitted.set(true);
    this.form.markAllAsTouched();
    const fields = parseInquiryFields(this.form.getRawValue());
    if (!fields || this.form.invalid) {
      this.showError('Check the highlighted fields and try again.');
      afterNextRender(
        () => {
          this.element.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        },
        { injector: this.injector },
      );
      return;
    }

    const token = this.token();
    if (!this.turnstileSiteKey().trim() || !token) {
      this.showError('Complete the verification before sending your inquiry.');
      return;
    }

    this.sending.set(true);
    try {
      const signature = JSON.stringify(fields);
      if (this.retry?.signature !== signature) {
        this.retry = {
          signature,
          requestId: globalThis.crypto.randomUUID(),
          startedAt: Date.now(),
        };
      }
      // Resend retains idempotency keys for 24 hours. Stop an old retry before that window ends.
      if (Date.now() - this.retry.startedAt >= 23 * 60 * 60 * 1000) {
        this.showError(
          'This inquiry could already have been sent. Use the direct contact options to follow up.',
        );
        return;
      }
      await this.submitInquiry()({
        ...fields,
        requestId: this.retry.requestId,
        turnstileToken: token,
      });
      if (this.destroyRef.destroyed) return;
      this.retry = undefined;
      this.form.reset({ country: this.defaultCountry() });
      this.countrySelect().clearSearch();
      this.submitted.set(false);
      this.feedback.set({ kind: 'success', message: 'Your inquiry was sent. Thank you.' });
    } catch {
      if (!this.destroyRef.destroyed) {
        this.showError(
          'We could not confirm your inquiry. Complete verification and try again, or use the direct contact options.',
        );
      }
    } finally {
      if (!this.destroyRef.destroyed) {
        this.sending.set(false);
        this.token.set(null);
        this.challenge()?.reset();
      }
    }
  }

  private showError(message: string): void {
    this.feedback.set({ kind: 'error', message });
  }
}
