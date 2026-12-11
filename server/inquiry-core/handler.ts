import { getCountry } from '../../projects/website-kit/src/lib/countries/countries';
import {
  inquiryAction,
  inquiryTokenLimit,
  parseInquiryFields,
  type InquiryFields,
} from '../../projects/website-kit/src/lib/inquiry/inquiry';

export interface InquiryServiceConfig {
  readonly turnstileSecret?: string;
  readonly turnstileHostname?: string;
  readonly resendApiKey?: string;
  readonly sender?: string;
  readonly recipient?: string;
  readonly subject: string;
}

const maxBodyBytes = 24 * 1024;
const bodyTimeoutMs = 5000;
const providerTimeoutMs = 5000;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function respond(status: number, code?: string): Response {
  return Response.json(code ? { ok: false, code } : { ok: true }, {
    status,
    headers: { 'Cache-Control': 'no-store', ...(status === 405 ? { Allow: 'POST' } : {}) },
  });
}

async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('missing_body');

  const chunks: Uint8Array[] = [];
  let length = 0;
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => undefined);
  }, bodyTimeoutMs);

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (timedOut) throw new Error('body_timeout');
      if (done) break;
      length += value.byteLength;
      if (length > maxBodyBytes) {
        void reader.cancel().catch(() => undefined);
        throw new RangeError('body_too_large');
      }
      chunks.push(value);
    }

    const decoder = new TextDecoder('utf-8', { fatal: true });
    const text =
      chunks.map((chunk) => decoder.decode(chunk, { stream: true })).join('') + decoder.decode();
    return JSON.parse(text) as unknown;
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}

async function verifyToken(
  provider: typeof fetch,
  token: string,
  secret: string,
  hostname: string,
): Promise<boolean> {
  const response = await provider('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret, response: token }),
    redirect: 'error',
    signal: AbortSignal.timeout(providerTimeoutMs),
  });
  if (!response.ok) throw new Error('verification_unavailable');

  const result = (await response.json()) as {
    success?: boolean;
    hostname?: string;
    action?: string;
  };
  return (
    result?.success === true && result.hostname === hostname && result.action === inquiryAction
  );
}

function emailText(fields: InquiryFields): string {
  return [
    `Company Name: ${fields.companyName}`,
    `Contact Person: ${fields.contactPerson}`,
    `Mobile Number: ${fields.mobileNumber}`,
    `Email Address: ${fields.emailAddress}`,
    `Country: ${getCountry(fields.country)!.name}`,
    '',
    'Additional Message:',
    fields.additionalMessage,
  ].join('\n');
}

async function sendEmail(
  provider: typeof fetch,
  apiKey: string,
  requestId: string,
  email: { from: string; to: string[]; reply_to: string; subject: string; text: string },
): Promise<boolean> {
  const body = JSON.stringify(email);
  // Retry an ambiguous transport or provider failure once with the exact same payload and key.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await provider('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `inquiry/${requestId}`,
        },
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(providerTimeoutMs),
      });
      if (response.ok) {
        const result = (await response.json()) as { id?: string };
        if (typeof result?.id === 'string' && result.id.trim()) return true;
      } else {
        void response.body?.cancel().catch(() => undefined);
        if (response.status < 500) return false;
      }
    } catch {
      // Provider errors and inquiry data stay out of responses and application logs.
    }
  }
  return false;
}

export async function handleInquiry(
  request: Request,
  config: InquiryServiceConfig,
  provider: typeof fetch = fetch,
): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname !== '/api/inquiries') return respond(404, 'not_found');
  if (request.method !== 'POST') return respond(405, 'method_not_allowed');

  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return respond(403, 'origin_rejected');
  const contentType = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') return respond(415, 'unsupported_media_type');
  if (Number(request.headers.get('Content-Length')) > maxBodyBytes) {
    return respond(413, 'body_too_large');
  }

  const { turnstileSecret, turnstileHostname, resendApiKey, sender, recipient, subject } = config;
  if (
    !turnstileSecret?.trim() ||
    !turnstileHostname?.trim() ||
    !resendApiKey?.trim() ||
    !sender?.trim() ||
    !recipient?.trim() ||
    !subject.trim()
  ) {
    return respond(503, 'inquiries_unavailable');
  }

  let data: unknown;
  try {
    data = await readBody(request);
  } catch (error) {
    return error instanceof RangeError
      ? respond(413, 'body_too_large')
      : respond(400, 'invalid_request');
  }

  const fields = parseInquiryFields(data);
  if (!fields) return respond(400, 'invalid_fields');
  const payload = data as Record<string, unknown>;
  const token = payload['turnstileToken'];
  const requestId = payload['requestId'];
  if (typeof requestId !== 'string' || !uuid.test(requestId))
    return respond(400, 'invalid_request');
  if (typeof token !== 'string' || !token.trim() || token.length > inquiryTokenLimit) {
    return respond(403, 'challenge_rejected');
  }

  try {
    if (!(await verifyToken(provider, token, turnstileSecret, turnstileHostname))) {
      return respond(403, 'challenge_rejected');
    }
  } catch {
    return respond(503, 'challenge_unavailable');
  }

  const sent = await sendEmail(provider, resendApiKey, requestId.toLowerCase(), {
    from: sender,
    to: [recipient],
    reply_to: fields.emailAddress,
    subject,
    text: emailText(fields),
  });
  return sent ? respond(200) : respond(502, 'delivery_unavailable');
}
