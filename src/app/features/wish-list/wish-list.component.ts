import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ToastrService } from 'ngx-toastr';
import { IProducts } from '../../core/models/i-products.interface';
import { IWishlist } from '../../core/models/i-wishlist.interface';
import { CartService } from '../../shared/services/cart.service';
import { WishlistService } from '../../shared/services/wishlist.service';

@Component({
  imports: [RouterLink, DecimalPipe],
  selector: 'app-wish-list',
  styleUrl: './wish-list.component.css',
  templateUrl: './wish-list.component.html',
})
export class WishListComponent implements OnInit {
  private readonly wishlistService = inject(WishlistService);
  private readonly cartService = inject(CartService);
  private readonly toastr = inject(ToastrService);
  private readonly cookieService = inject(CookieService);
  private readonly platformId = inject(PLATFORM_ID);

  wishlistItems = signal<IProducts[]>([]);
  isLoading = signal<boolean>(true);
  removingId = signal<string | null>(null);
  addingToCartId = signal<string | null>(null);
  addedToCartIds = signal<Set<string>>(new Set());
  errorMessage = signal<string | null>(null);
  isAuthError = signal<boolean>(false);

  itemCount = computed(() => this.wishlistItems().length);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadWishlist();
    } else {
      this.isLoading.set(false);
    }
  }

  loadWishlist(): void {
    if (!this.cookieService.check('userToken')) {
      this.isLoading.set(false);
      this.isAuthError.set(true);
      this.errorMessage.set('Please sign in to view and manage your wishlist.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.isAuthError.set(false);

    this.wishlistService.getWishlist().subscribe({
      next: (res: IWishlist) => {
        this.wishlistItems.set(res?.data ?? []);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err?.status === 404) {
          this.wishlistItems.set([]);
          return;
        }
        if (err?.status === 401) {
          this.isAuthError.set(true);
        }
        this.errorMessage.set(
          err?.error?.message || 'Unable to load your wishlist right now. Please try again.'
        );
      },
    });
  }

  addToCart(product: IProducts): void {
    const productId = product._id || product.id;
    if (!productId || this.addingToCartId() === productId || !this.isInStock(product)) return;

    this.addingToCartId.set(productId);
    this.cartService.addProductToCart(productId).subscribe({
      next: (res) => {
        this.addingToCartId.set(null);
        this.markAddedToCart(productId);
        if (typeof res?.numOfCartItems === 'number') {
          this.cartService.count.set(res.numOfCartItems);
        } else {
          this.cartService.getCount();
        }
        this.toastr.success(res?.message || 'Product added to cart');
      },
      error: (err) => {
        this.addingToCartId.set(null);
        this.toastr.error(err?.error?.message || 'Failed to add product to cart');
      },
    });
  }

  removeFromWishlist(productId: string): void {
    if (!productId || this.removingId() === productId) return;

    this.removingId.set(productId);
    this.wishlistService.removeProductFromWishlist(productId).subscribe({
      next: (res) => {
        this.wishlistItems.update((items) =>
          items.filter((item) => (item._id || item.id) !== productId)
        );
        this.removingId.set(null);
        this.toastr.success(res?.message || 'Product removed from wishlist');
      },
      error: (err) => {
        this.removingId.set(null);
        this.toastr.error(err?.error?.message || 'Failed to remove product from wishlist');
      },
    });
  }

  hasDiscount(product: IProducts): boolean {
    return (
      product.priceAfterDiscount !== undefined &&
      product.priceAfterDiscount > 0 &&
      product.priceAfterDiscount < product.price
    );
  }

  isInStock(product: IProducts): boolean {
    return product.quantity === undefined || product.quantity > 0;
  }

  isAddedToCart(productId: string): boolean {
    return this.addedToCartIds().has(productId);
  }

  private markAddedToCart(productId: string): void {
    this.addedToCartIds.update((set) => {
      const next = new Set(set);
      next.add(productId);
      return next;
    });

    setTimeout(() => {
      this.addedToCartIds.update((set) => {
        const next = new Set(set);
        next.delete(productId);
        return next;
      });
    }, 2500);
  }
}
