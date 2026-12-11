import { getCountry, type CountryCode } from '../countries/countries';

export const inquiryAction = 'inquiry';
export const inquiryTokenLimit = 2048;

export interface InquiryFields {
  companyName: string;
  contactPerson: string;
  mobileNumber: string;
  emailAddress: string;
  country: CountryCode;
  additionalMessage: string;
}

export const inquiryLimits = {
  companyName: 120,
  contactPerson: 100,
  mobileNumber: 32,
  emailAddress: 254,
  country: 2,
  additionalMessage: 2000,
} as const satisfies Record<keyof InquiryFields, number>;

const lineBreakOrTab = /[\t\r\n]/g;

export function inquiryFieldError(field: keyof InquiryFields, value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return 'This field is required.';
  if (value.length > inquiryLimits[field]) {
    return `Enter at most ${inquiryLimits[field]} characters.`;
  }

  const text = value.trim();
  const printable = field === 'additionalMessage' ? value.replace(lineBreakOrTab, '') : value;
  if (
    [...printable].some((character) => {
      const code = character.charCodeAt(0);
      return code < 32 || (code >= 127 && code <= 159) || code === 0x2028 || code === 0x2029;
    })
  ) {
    return 'Remove unsupported characters.';
  }

  if (field === 'country' && !getCountry(value)) return 'Select a country from the list.';
  if (field === 'emailAddress' && !/^[^\s@<>(),:;"\\]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(text)) {
    return 'Enter a valid email address.';
  }
  if (field === 'mobileNumber') {
    const digits = text.replace(/\D/g, '').length;
    if (!/^\+?[\d() .-]+$/.test(text) || digits < 7 || digits > 15) {
      return 'Enter a valid phone number with 7 to 15 digits, including the country code if needed.';
    }
  }
  return null;
}

export function parseInquiryFields(input: unknown): InquiryFields | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;

  const fields = input as Record<string, unknown>;
  const country = getCountry(fields['country']);
  if (!country) return null;

  const value = (name: Exclude<keyof InquiryFields, 'country'>) => {
    const raw = fields[name];
    return typeof raw === 'string' && !inquiryFieldError(name, raw) ? raw.trim() : null;
  };
  const companyName = value('companyName');
  const contactPerson = value('contactPerson');
  const mobileNumber = value('mobileNumber');
  const emailAddress = value('emailAddress');
  const additionalMessage = value('additionalMessage');
  if (!companyName || !contactPerson || !mobileNumber || !emailAddress || !additionalMessage) {
    return null;
  }
  return {
    companyName,
    contactPerson,
    mobileNumber,
    emailAddress,
    country: country.code,
    additionalMessage,
  };
}
