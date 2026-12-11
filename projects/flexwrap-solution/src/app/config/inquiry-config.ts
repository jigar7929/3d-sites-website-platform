import { InjectionToken } from '@angular/core';
import type { CountryCode } from 'website-kit';

interface FlexWrapInquiryConfig {
  readonly endpoint: string;
  readonly defaultCountry: CountryCode;
  readonly turnstileSiteKey: string;
}

export const FLEXWRAP_INQUIRY_CONFIG = new InjectionToken<FlexWrapInquiryConfig>(
  'FlexWrap inquiry configuration',
  {
    factory: () => ({
      endpoint: '/api/inquiries',
      defaultCountry: 'IN',
      turnstileSiteKey: '',
    }),
  },
);
