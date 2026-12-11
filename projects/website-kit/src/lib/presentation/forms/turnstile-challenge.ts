import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { inquiryAction } from '../../inquiry/inquiry';

interface TurnstileApi {
  ready(callback: () => void): void;
  render(
    element: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      size: 'flexible';
      'response-field': false;
      callback: (token: string) => void;
      'expired-callback': () => void;
      'timeout-callback': () => void;
      'error-callback': () => void;
    },
  ): string | undefined;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

let scriptLoading: Promise<TurnstileApi> | undefined;

function loadTurnstile(document: Document): Promise<TurnstileApi> {
  const browser = document.defaultView as (Window & { turnstile?: TurnstileApi }) | null;
  if (browser?.turnstile) return Promise.resolve(browser.turnstile);

  scriptLoading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const fail = () => {
      clearTimeout(timeout);
      script.remove();
      reject(new Error('challenge_script_unavailable'));
    };
    const timeout = setTimeout(fail, 12000);
    script.onerror = fail;
    script.onload = () => {
      clearTimeout(timeout);
      if (browser?.turnstile) resolve(browser.turnstile);
      else fail();
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    scriptLoading = undefined;
    throw error;
  });
  return scriptLoading;
}

@Component({
  selector: 'lib-turnstile-challenge',
  template: `
    <div #challenge></div>
    <p role="status">
      {{ unavailable() ? 'Verification is unavailable. Use the direct contact options.' : '' }}
    </p>
  `,
})
export class TurnstileChallenge {
  readonly siteKey = input.required<string>();
  readonly tokenChange = output<string | null>();
  protected readonly unavailable = signal(false);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly challenge = viewChild.required<ElementRef<HTMLDivElement>>('challenge');
  private api?: TurnstileApi;
  private widgetId?: string;

  constructor() {
    afterNextRender(() => {
      void loadTurnstile(this.document)
        .then((api) => {
          if (this.destroyRef.destroyed) return;
          this.api = api;
          api.ready(() => {
            if (this.destroyRef.destroyed) return;
            try {
              this.widgetId = api.render(this.challenge().nativeElement, {
                sitekey: this.siteKey(),
                action: inquiryAction,
                size: 'flexible',
                'response-field': false,
                callback: (token) => {
                  this.unavailable.set(false);
                  this.tokenChange.emit(token);
                },
                'expired-callback': () => this.tokenChange.emit(null),
                'timeout-callback': () => this.tokenChange.emit(null),
                'error-callback': () => this.markUnavailable(),
              });
              if (this.widgetId === undefined) this.markUnavailable();
            } catch {
              this.markUnavailable();
            }
          });
        })
        .catch(() => {
          if (!this.destroyRef.destroyed) this.markUnavailable();
        });
    });
    this.destroyRef.onDestroy(() => {
      if (this.widgetId !== undefined) this.api?.remove(this.widgetId);
    });
  }

  reset(): void {
    this.tokenChange.emit(null);
    try {
      if (this.widgetId !== undefined) this.api?.reset(this.widgetId);
    } catch {
      this.markUnavailable();
    }
  }

  private markUnavailable(): void {
    this.unavailable.set(true);
    this.tokenChange.emit(null);
  }
}
