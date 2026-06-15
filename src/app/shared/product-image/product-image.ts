import { Component, computed, input, signal } from '@angular/core';

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3Cpath d='M160 120c0-22 18-40 40-40s40 18 40 40-18 40-40 40-40-18-40-40Z' fill='%23fed7aa'/%3E%3Cpath d='M120 210c20-36 56-54 80-54s60 18 80 54' stroke='%23fdba74' stroke-width='8' stroke-linecap='round' fill='none'/%3E%3Ctext x='200' y='260' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='16'%3ESem imagem%3C/text%3E%3C/svg%3E";

@Component({
  selector: 'app-product-image',
  standalone: true,
  template: `
    <img
      [src]="displaySrc()"
      [alt]="alt()"
      loading="lazy"
      decoding="async"
      [class]="imageClass()"
      [class.is-placeholder]="hasErrorState()"
      (error)="onError()"
    />
  `,
  styles: `
    :host {
      display: block;
    }

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    img.is-placeholder {
      object-fit: contain;
      background: var(--color-bg, #f3f4f6);
    }
  `,
})
export class ProductImage {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly imageClass = input<string>('');

  private readonly hasError = signal(false);

  protected readonly hasErrorState = this.hasError;

  readonly displaySrc = computed(() => (this.hasError() ? PLACEHOLDER : this.src()));

  protected onError() {
    this.hasError.set(true);
  }
}
