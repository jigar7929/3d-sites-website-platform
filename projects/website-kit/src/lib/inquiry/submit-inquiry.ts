import type { InquiryFields } from './inquiry';

export interface InquirySubmission extends InquiryFields {
  readonly turnstileToken: string;
  readonly requestId: string;
}

export type InquirySubmitter = (submission: InquirySubmission) => Promise<void>;

export async function submitInquiry(
  endpoint: string,
  submission: InquirySubmission,
): Promise<void> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submission),
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error('inquiry_failed');

  const result = (await response.json()) as { ok?: boolean };
  if (result?.ok !== true) throw new Error('inquiry_failed');
}
