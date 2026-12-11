import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import worker from '../../../../server/flexwrap-solution/worker';
import { routes } from './app.routes';
import { FLEXWRAP_INQUIRY_CONFIG } from './config/inquiry-config';

const origin = 'https://flexwrap.example';

function setText(form: HTMLFormElement, selector: string, value: string): void {
  const field = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)!;
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

function submit(form: HTMLFormElement): void {
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

describe('FlexWrap inquiry route', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('defaults to India and keeps submission unavailable without a site key', async () => {
    const provider = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', provider);
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/request-a-quote');
    const page = harness.routeNativeElement!;
    const form = page.querySelector<HTMLFormElement>('lib-inquiry-form form')!;

    expect(
      [...form.querySelectorAll('[required][name]')].map((field) => field.getAttribute('name')),
    ).toEqual([
      'companyName',
      'contactPerson',
      'mobileNumber',
      'emailAddress',
      'country',
      'additionalMessage',
    ]);
    expect(form.querySelector('select')?.value).toBe('IN');
    expect(form.querySelector('textarea[name="additionalMessage"]')).not.toBeNull();
    expect(form.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    expect(page.querySelector('a[href^="tel:"]')).not.toBeNull();
    expect(page.querySelector('a[href^="mailto:"]')).not.toBeNull();
    expect(page.querySelector('a[href^="https://wa.me/"]')).not.toBeNull();
    expect(provider).not.toHaveBeenCalled();
  });

  it('preserves values on failure and resets after a successful Worker submission', async () => {
    let verificationCallback: (token: string) => void = () => {
      throw new Error('Widget was not rendered');
    };
    const widget = {
      ready: (render: () => void) => render(),
      render: vi.fn((_element: HTMLElement, options: { callback: (token: string) => void }) => {
        verificationCallback = options.callback;
        return 'fake-widget-id';
      }),
      reset: vi.fn(),
      remove: vi.fn(),
    };
    vi.stubGlobal('turnstile', widget);
    const inquiries: string[] = [];
    const emailRequests: Array<{ key: string | null; body: string }> = [];
    let rejectDelivery = true;
    let finishDelivery: (() => void) | undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(async (input, init) => {
        const url = new URL(String(input), origin);
        if (url.href === `${origin}/api/inquiries`) {
          inquiries.push(String(init?.body));
          return worker.fetch(new Request(url, init), {
            TURNSTILE_SECRET_KEY: 'fake-turnstile-secret',
            TURNSTILE_HOSTNAME: url.hostname,
            RESEND_API_KEY: 'fake-resend-key',
            INQUIRY_FROM: 'website@flexwrap.example',
            INQUIRY_TO: 'sales@flexwrap.example',
          });
        }
        if (url.href === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
          return Response.json({ success: true, hostname: 'flexwrap.example', action: 'inquiry' });
        }
        if (url.href === 'https://api.resend.com/emails') {
          emailRequests.push({
            key: new Headers(init?.headers).get('Idempotency-Key'),
            body: String(init?.body),
          });
          if (rejectDelivery) return Response.json({}, { status: 503 });
          return new Promise<Response>((resolve) => {
            finishDelivery = () => resolve(Response.json({ id: 'fake-message-id' }));
          });
        }
        throw new Error('Unexpected network request in inquiry test');
      }),
    );
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        {
          provide: FLEXWRAP_INQUIRY_CONFIG,
          useValue: {
            endpoint: '/api/inquiries',
            defaultCountry: 'IN',
            turnstileSiteKey: 'fake-public-site-key',
          },
        },
      ],
    });
    const harness = await RouterTestingHarness.create('/request-a-quote');
    const form =
      harness.routeNativeElement!.querySelector<HTMLFormElement>('lib-inquiry-form form')!;
    const country = form.querySelector<HTMLSelectElement>('select[name="country"]')!;
    const search = form.querySelector<HTMLInputElement>('input[type="search"]')!;

    await vi.waitFor(() => expect(widget.render).toHaveBeenCalledOnce());
    setText(form, '[name="companyName"]', '   ');
    submit(form);
    await vi.waitFor(() =>
      expect(form.querySelector('[name="companyName"]')?.getAttribute('aria-invalid')).toBe('true'),
    );
    expect(inquiries).toHaveLength(0);

    setText(form, '[name="companyName"]', 'Example Packaging');
    setText(form, '[name="contactPerson"]', 'Example Contact');
    setText(form, '[name="mobileNumber"]', '+44 20 7946 0958');
    setText(form, '[name="emailAddress"]', 'contact@example.test');
    setText(form, '[name="additionalMessage"]', 'Please provide a quote.');
    setText(form, 'input[type="search"]', 'united kingdom');
    await vi.waitFor(() =>
      expect([...country.options].map((option) => option.value)).toEqual(['', 'IN', 'GB']),
    );
    country.value = 'GB';
    country.dispatchEvent(new Event('change', { bubbles: true }));
    verificationCallback('fake-token-1');
    submit(form);
    await vi.waitFor(() =>
      expect(form.querySelector('[role="alert"]')?.textContent).toContain('could not confirm'),
    );
    expect(country.value).toBe('GB');
    expect(search.value).toBe('united kingdom');
    expect(form.querySelector<HTMLTextAreaElement>('textarea')?.value).toBe(
      'Please provide a quote.',
    );
    expect(emailRequests).toHaveLength(2);

    verificationCallback('fake-token-2');
    rejectDelivery = false;
    submit(form);
    submit(form);
    await vi.waitFor(() => expect(finishDelivery).toBeDefined());
    expect(inquiries).toHaveLength(2);
    expect(form.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    expect(emailRequests[0].key).toBe(emailRequests[2].key);
    expect(JSON.parse(emailRequests[2].body)).toMatchObject({
      reply_to: 'contact@example.test',
      text: expect.stringContaining('Country: United Kingdom'),
    });
    finishDelivery!();

    await vi.waitFor(() =>
      expect(form.querySelector(':scope > p[role="status"]')?.textContent).toContain(
        'Your inquiry was sent',
      ),
    );
    expect(country.value).toBe('IN');
    expect(search.value).toBe('');
    expect(form.querySelector<HTMLTextAreaElement>('textarea')?.value).toBe('');
    expect(form.querySelector<HTMLInputElement>('input[name="companyName"]')?.value).toBe('');
    expect(widget.reset).toHaveBeenCalledTimes(2);
  });
});
