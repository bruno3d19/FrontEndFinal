import { Component, input } from '@angular/core';

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    @switch (name()) {
      @case ('brand') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M8 3v2M16 3v2M5 9h14M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M9 13h6M9 17h4"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      }
      @case ('back') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15 6l-6 6 6 6"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      }
      @case ('cart') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6 6h15l-1.5 9h-11L5 3H2"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle cx="10" cy="20" r="1.5" fill="currentColor" />
          <circle cx="17" cy="20" r="1.5" fill="currentColor" />
        </svg>
      }
      @case ('user') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8" r="3.5" stroke="currentColor" stroke-width="1.8" />
          <path
            d="M5 20c1.5-3 4-4.5 7-4.5s5.5 1.5 7 4.5"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      }
      @case ('kitchen') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6 4v6M18 4v6M4 10h16v2a4 4 0 0 1-4 4v4H8v-4a4 4 0 0 1-4-4v-2Z"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      }
      @case ('delivery') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="7" cy="17" r="2" stroke="currentColor" stroke-width="1.8" />
          <circle cx="17" cy="17" r="2" stroke="currentColor" stroke-width="1.8" />
          <path
            d="M9 17h6M5 17H3v-5l2-4h9l3 4h4v5h-2"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      }
      @case ('search') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="6" stroke="currentColor" stroke-width="1.8" />
          <path d="M16 16l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      }
      @case ('clock') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8" />
          <path d="M12 8v4l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      }
      @case ('check') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6 12l4 4 8-8"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      }
      @case ('trash') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 7h16M9 7V5h6v2M10 11v5M14 11v5M6 7l1 12h10l1-12"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      }
      @case ('empty') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="7" width="16" height="12" rx="2" stroke="currentColor" stroke-width="1.8" />
          <path d="M4 11h16" stroke="currentColor" stroke-width="1.8" />
        </svg>
      }
      @case ('alert') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 4l9 16H3L12 4Z"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linejoin="round"
          />
          <path d="M12 10v4M12 17h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      }
      @case ('food') {
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 11c0-3.3 2.7-6 6-6 2.2 0 4.1 1.2 5.2 3M20 11c0 3.3-2.7 6-6 6-2.2 0-4.1-1.2-5.2-3"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
          <circle cx="12" cy="11" r="2" fill="currentColor" />
        </svg>
      }
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: inherit;
    }

    svg {
      width: var(--icon-size, 1.25rem);
      height: var(--icon-size, 1.25rem);
      display: block;
    }
  `,
})
export class AppIcon {
  readonly name = input.required<
    | 'brand'
    | 'back'
    | 'cart'
    | 'user'
    | 'kitchen'
    | 'delivery'
    | 'search'
    | 'clock'
    | 'check'
    | 'trash'
    | 'empty'
    | 'alert'
    | 'food'
  >();
}
