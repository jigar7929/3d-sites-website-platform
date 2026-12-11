import { describe, expect, it, vi } from 'vitest';
import { handleInquiry, type InquiryServiceConfig } from './handler';

const config = {
  turnstileSecret: 'fake-turnstile-secret',
  turnstileHostname: 'flexwrap.example',
  resendApiKey: 'fake-resend-key',
  sender: 'Website <inquiries@flexwrap.example>',
  recipient: 'sales@flexwrap.example',
  subject: 'Website inquiry',
} satisfies InquiryServiceConfig;

const fields = {
  companyName: ' Example Packaging ',
  contactPerson: 'Example Contact',
  mobileNumber: '+44 (0)20 7946 0958',
  emailAddress: 'contact@example.test',
  country: 'GB',
  additionalMessage: 'Please provide a quote.\nA second line.',
  requestId: '82b350a0-65a7-4b2b-936b-94f03bf46c71',
  turnstileToken: 'fake-verification-token',
};

function request(overrides: Record<string, unknown> = {}): Request {
  return new Request('https://flexwrap.example/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://flexwrap.example' },
    body: JSON.stringify({ ...fields, ...overrides }),
  });
}

function acceptedChallenge(): Response {
  return Response.json({ success: true, hostname: 'flexwrap.example', action: 'inquiry' });
}

describe('inquiry Worker', () => {
  it('verifies the challenge and sends a plain-text email with the readable country and Reply-To', async () => {
    const provider = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(acceptedChallenge())
      .mockResolvedValueOnce(Response.json({ id: 'fake-email-id' }));

    const result = await handleInquiry(request(), config, provider);
    expect(result.status).toBe(200);
    expect(await result.json()).toEqual({ ok: true });
    expect(provider).toHaveBeenCalledTimes(2);
    const [siteverifyUrl, verify] = provider.mock.calls[0];
    expect(siteverifyUrl).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    expect(JSON.parse(String(verify?.body))).toEqual({
      secret: config.turnstileSecret,
      response: fields.turnstileToken,
    });
    const [resendUrl, send] = provider.mock.calls[1];
    expect(resendUrl).toBe('https://api.resend.com/emails');
    expect(new Headers(send?.headers).get('idempotency-key')).toBe(`inquiry/${fields.requestId}`);
    expect(JSON.parse(String(send?.body))).toEqual({
      from: config.sender,
      to: [config.recipient],
      reply_to: fields.emailAddress,
      subject: config.subject,
      text: [
        'Company Name: Example Packaging',
        'Contact Person: Example Contact',
        'Mobile Number: +44 (0)20 7946 0958',
        'Email Address: contact@example.test',
        'Country: United Kingdom',
        '',
        'Additional Message:',
        fields.additionalMessage,
      ].join('\n'),
    });
  });

  it.each([
    { companyName: '  ' },
    { contactPerson: '' },
    { mobileNumber: 'not a phone' },
    { emailAddress: 'two@example.test\r\nBcc: somebody@example.test' },
    { country: 'UK' },
    { country: 'India' },
    { additionalMessage: 'x'.repeat(2001) },
  ])('rejects an invalid business field before contacting providers', async (invalid) => {
    const provider = vi.fn<typeof fetch>();
    const result = await handleInquiry(request(invalid), config, provider);
    expect(result.status).toBe(400);
    expect(await result.json()).toEqual({ ok: false, code: 'invalid_fields' });
    expect(provider).not.toHaveBeenCalled();
  });

  it.each(['turnstileSecret', 'turnstileHostname', 'resendApiKey', 'sender', 'recipient'] as const)(
    'fails closed when %s is missing',
    async (name) => {
      const provider = vi.fn<typeof fetch>();
      const result = await handleInquiry(request(), { ...config, [name]: ' ' }, provider);
      expect(result.status).toBe(503);
      expect(await result.json()).toEqual({ ok: false, code: 'inquiries_unavailable' });
      expect(provider).not.toHaveBeenCalled();
    },
  );

  it.each([
    { success: false },
    { success: true, hostname: 'another.example', action: 'inquiry' },
    { success: true, hostname: 'flexwrap.example', action: 'another_form' },
  ])('rejects a failed or mis-scoped verification', async (verification) => {
    const provider = vi.fn<typeof fetch>().mockResolvedValue(Response.json(verification));
    const result = await handleInquiry(request(), config, provider);
    expect(result.status).toBe(403);
    expect(await result.json()).toEqual({ ok: false, code: 'challenge_rejected' });
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it('bounds streamed request bodies without relying on Content-Length', async () => {
    const provider = vi.fn<typeof fetch>();
    const oversized = request({ additionalMessage: 'x'.repeat(25 * 1024) });
    expect(oversized.headers.has('Content-Length')).toBe(false);
    const result = await handleInquiry(oversized, config, provider);
    expect(result.status).toBe(413);
    expect(provider).not.toHaveBeenCalled();
  });

  it('rejects requests from a different browser origin', async () => {
    const provider = vi.fn<typeof fetch>();
    const crossOrigin = request();
    crossOrigin.headers.set('Origin', 'https://another.example');
    expect((await handleInquiry(crossOrigin, config, provider)).status).toBe(403);
    expect(provider).not.toHaveBeenCalled();
  });

  it('retries timeouts with the same payload and prevents a duplicate fake delivery', async () => {
    const acceptedKeys = new Set<string | null>();
    const provider = vi.fn<typeof fetch>().mockImplementation(async (url, init) => {
      if (String(url).includes('siteverify')) return acceptedChallenge();
      const key = new Headers(init?.headers).get('idempotency-key');
      expect(init?.signal).toBeInstanceOf(AbortSignal);
      if (!acceptedKeys.has(key)) {
        acceptedKeys.add(key);
        throw new DOMException('Response lost after delivery', 'TimeoutError');
      }
      return Response.json({ id: 'first-email-id' });
    });

    expect((await handleInquiry(request(), config, provider)).status).toBe(200);
    expect(
      (await handleInquiry(request({ turnstileToken: 'fresh-token' }), config, provider)).status,
    ).toBe(200);
    expect(provider).toHaveBeenCalledTimes(5);
    expect(acceptedKeys).toEqual(new Set([`inquiry/${fields.requestId}`]));
    expect(provider.mock.calls[1][1]?.body).toBe(provider.mock.calls[2][1]?.body);
    expect(provider.mock.calls[2][1]?.body).toBe(provider.mock.calls[4][1]?.body);
  });

  it('never reports success when the email provider does not acknowledge delivery', async () => {
    const provider = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(acceptedChallenge())
      .mockResolvedValueOnce(
        Response.json({ error: 'provider detail', recipient: config.recipient }),
      )
      .mockResolvedValueOnce(Response.json({ error: 'provider detail' }, { status: 503 }));

    const result = await handleInquiry(request(), config, provider);
    expect(result.status).toBe(502);
    expect(await result.json()).toEqual({ ok: false, code: 'delivery_unavailable' });
    expect(provider).toHaveBeenCalledTimes(3);
  });
});
