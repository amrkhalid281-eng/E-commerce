import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stars',
  standalone: true,
  template: `
    <span class="relative inline-flex text-base" role="img" [attr.aria-label]="rating() + ' out of 5'">
      <!-- الخلفية: نجوم رمادي -->
      <span class="flex text-gray-300">
        @for (s of stars; track s) { <i class="fa-solid fa-star px-0.5"></i> }
      </span>
      <!-- الأمام: نجوم صفرا بعرض النسبة -->
      <span class="absolute inset-y-0 left-0 flex overflow-hidden text-yellow-400" [style.width.%]="percent()">
        @for (s of stars; track s) { <i class="fa-solid fa-star px-0.5"></i> }
      </span>
    </span>
  `,
})
export class Stars {
  readonly rating = input.required<number>();
  readonly stars = [1, 2, 3, 4, 5];
  readonly percent = computed(() => (Math.min(Math.max(this.rating() ?? 0, 0), 5) / 5) * 100);
}