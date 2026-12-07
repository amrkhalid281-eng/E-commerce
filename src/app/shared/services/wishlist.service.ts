import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { computed, inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { ToastrService } from 'ngx-toastr';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IWishlist, IWishlistMutation } from '../../core/models/i-wishlist.interface';

@Service()
export class WishlistService {
  private readonly httpClient = inject(HttpClient);
  private readonly cookieService = inject(CookieService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly toastr = inject(ToastrService);

  readonly wishlistIds = signal<Set<string>>(new Set());
  readonly wishlistCount = computed(() => this.wishlistIds().size);
  readonly togglingIds = signal<Set<string>>(new Set());

  isInWishlist(productId: string): boolean {
    return this.wishlistIds().has(productId);
  }

  isToggling(productId: string): boolean {
    return this.togglingIds().has(productId);
  }

  setToggling(productId: string, loading: boolean): void {
    this.togglingIds.update((set) => {
      const next = new Set(set);
      if (loading) {
        next.add(productId);
      } else {
        next.delete(productId);
      }
      return next;
    });
  }

  addProductToWishlist(productId: string): Observable<IWishlistMutation> {
    return this.httpClient
      .post<IWishlistMutation>(`${environment.baseUrl}/api/v1/wishlist`, {
        productId,
      })
      .pipe(
        tap((res) => {
          if (Array.isArray(res?.data)) {
            this.wishlistIds.set(new Set(res.data));
          } else {
            this.wishlistIds.update((set) => new Set(set).add(productId));
          }
        })
      );
  }

  getWishlist(): Observable<IWishlist> {
    return this.httpClient.get<IWishlist>(`${environment.baseUrl}/api/v1/wishlist`).pipe(
      tap((res) => {
        const ids = (res?.data ?? []).map((item) => item._id || item.id).filter(Boolean);
        this.wishlistIds.set(new Set(ids));
      })
    );
  }

  removeProductFromWishlist(productId: string): Observable<IWishlistMutation> {
    return this.httpClient
      .delete<IWishlistMutation>(`${environment.baseUrl}/api/v1/wishlist/${productId}`)
      .pipe(
        tap((res) => {
          if (Array.isArray(res?.data)) {
            this.wishlistIds.set(new Set(res.data));
          } else {
            this.wishlistIds.update((set) => {
              const next = new Set(set);
              next.delete(productId);
              return next;
            });
          }
        })
      );
  }

  syncWishlistIds(): void {
    if (!isPlatformBrowser(this.platformId) || !this.cookieService.check('userToken')) {
      this.wishlistIds.set(new Set());
      return;
    }

    this.getWishlist().subscribe({
      error: () => {
        // Silent background sync; explicit views handle error states.
      },
    });
  }

  clearLocalState(): void {
    this.wishlistIds.set(new Set());
  }

  toggleWishlist(productId: string): void {
    if (!productId || !isPlatformBrowser(this.platformId) || this.isToggling(productId)) {
      return;
    }

    if (!this.cookieService.check('userToken')) {
      this.toastr.warning('Please sign in to save items to your wishlist');
      return;
    }

    const currentlyInWishlist = this.isInWishlist(productId);
    this.setToggling(productId, true);

    const request$ = currentlyInWishlist
      ? this.removeProductFromWishlist(productId)
      : this.addProductToWishlist(productId);

    request$.subscribe({
      next: (res) => {
        this.setToggling(productId, false);
        this.toastr.success(
          res?.message ||
            (currentlyInWishlist ? 'Product removed from wishlist' : 'Product added to wishlist')
        );
      },
      error: (err) => {
        this.setToggling(productId, false);
        this.toastr.error(err?.error?.message || 'Failed to update wishlist');
      },
    });
  }
}
