import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import type { BrandConfig, ContactInfo } from '../../contracts/company';
import type { NavigationItem } from '../../contracts/site-config';
import { contactLinks } from './contact-links';

/** Optional card media keyed by the navigation item's href. */
export interface NavigationCardImage {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly credit?: string;
}

@Component({
  selector: 'lib-corporate-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './corporate-header.html',
  styleUrl: './corporate-header.scss',
  host: {
    '(document:click)': 'dismissOutside($event)',
    '(document:keydown.escape)': 'dismissWithEscape()',
  },
})
export class CorporateHeader {
  readonly brand = input.required<BrandConfig & { readonly name: string }>();
  readonly homeHref = input.required<string>();
  readonly navigation = input.required<readonly NavigationItem[]>();
  readonly contact = input<ContactInfo>({});
  readonly utilityText = input<string>();
  readonly primaryAction = input<Pick<NavigationItem, 'label' | 'href'>>();
  readonly overviewLabels = input<Readonly<Record<string, string>>>({});
  readonly cardLabels = input<Readonly<Record<string, string>>>({});
  readonly cardImages = input<Readonly<Partial<Record<string, NavigationCardImage>>>>({});
  protected readonly links = computed(() => contactLinks(this.contact()));
  protected readonly mobileOpen = signal(false);
  protected readonly openGroup = signal<{ index: number; mode: 'hover' | 'manual' } | null>(null);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mobileToggle = viewChild<ElementRef<HTMLButtonElement>>('mobileToggle');

  protected toggleMobile(): void {
    this.mobileOpen.update((open) => !open);
    this.openGroup.set(null);
  }

  protected toggleGroup(index: number): void {
    this.openGroup.update((group) =>
      group?.index === index && group.mode === 'manual' ? null : { index, mode: 'manual' },
    );
  }

  protected showGroup(index: number, event: PointerEvent): void {
    if (event.pointerType === 'mouse' && !this.mobileOpen() && !this.openGroup()) {
      this.openGroup.set({ index, mode: 'hover' });
    }
  }

  protected hideHoveredGroup(index: number, event: PointerEvent): void {
    const disclosure = event.currentTarget as HTMLElement;
    const group = this.openGroup();
    if (
      group?.index === index &&
      group.mode === 'hover' &&
      !disclosure.contains(disclosure.ownerDocument.activeElement)
    ) {
      this.openGroup.set(null);
    }
  }

  protected dismiss(): void {
    this.mobileOpen.set(false);
    this.openGroup.set(null);
  }

  protected dismissOutside(event: MouseEvent): void {
    if (!event.composedPath().includes(this.host.nativeElement)) {
      this.dismiss();
    }
  }

  protected dismissWithEscape(): void {
    const group = this.openGroup();
    if (group) {
      this.openGroup.set(null);
      this.host.nativeElement
        .querySelector<HTMLButtonElement>(`[aria-controls="navigation-group-${group.index}"]`)
        ?.focus();
    } else if (this.mobileOpen()) {
      this.mobileOpen.set(false);
      this.mobileToggle()?.nativeElement.focus();
    }
  }
}
