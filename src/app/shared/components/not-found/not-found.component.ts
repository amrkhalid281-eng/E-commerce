import { Component, PLATFORM_ID, inject } from '@angular/core';
import { DOCUMENT, Location, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-not-found',
  styleUrl: './not-found.component.css',
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  goBack(): void {
    if (isPlatformBrowser(this.platformId) && window.history.length > 1) {
      this.location.back();
      return;
    }
    void this.router.navigateByUrl('/home');
  }

  scrollToContact(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth' });
  }
}
