import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ICart } from '../../core/models/i-cart.interface';
import { CartService } from '../../shared/services/cart.service';

@Component({
  imports: [RouterLink, DecimalPipe, FormsModule],
  selector: 'app-cart',
  styleUrl: './cart.component.css',
  templateUrl: './cart.component.html',
})
export class CartComponent implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly toastr = inject(ToastrService);
  private readonly platformId = inject(PLATFORM_ID);

  cartDetials = signal<ICart>({} as ICart);
  isLoading = signal<boolean>(true);
  updatingItemId = signal<string | null>(null);
  isClearing = signal<boolean>(false);
  showPromoInput = signal<boolean>(false);
  promoCode = signal<string>('');
  isApplyingPromo = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  cartItems = computed(() => this.cartDetials()?.data?.products ?? []);
  itemCount = computed(() => this.cartDetials()?.numOfCartItems ?? 0);
  subtotal = computed(() => this.cartDetials()?.data?.totalCartPrice ?? 0);
  totalAfterDiscount = computed(() => this.cartDetials()?.data?.totalAfterDiscount);
  finalTotal = computed(() => {
    const discounted = this.totalAfterDiscount();
    return discounted !== undefined && discounted < this.subtotal() ? discounted : this.subtotal();
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCart();
    } else {
      this.isLoading.set(false);
    }
  }

  loadCart(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.cartService.getLoggedUserCart().subscribe({
      next: (res: ICart) => {
        this.cartDetials.set(res);
        this.isLoading.set(false);
        this.cartService.getCount()
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err?.status === 404) {
          this.cartDetials.set({} as ICart);
          return;
        }
        this.errorMessage.set(
          err?.error?.message || 'Unable to load your shopping cart right now. Please sign in and try again.'
        );
      },
    });
  }

  updateQuantity(productId: string, newCount: number): void {
    if (newCount < 1 || this.updatingItemId() === productId) return;

    this.updatingItemId.set(productId);
    this.cartService.updateCartProductQuantity(productId, newCount).subscribe({
      next: (res: ICart) => {
        this.cartDetials.set(res);
        this.updatingItemId.set(null);
      },
      error: (err) => {
        this.updatingItemId.set(null);
        this.toastr.error(err?.error?.message || 'Failed to update quantity');
      },
    });
  }

  removeItem(productId: string): void {
    if (this.updatingItemId() === productId) return;

    this.updatingItemId.set(productId);
    this.cartService.removeCartProduct(productId).subscribe({
      next: (res: ICart) => {
        this.cartDetials.set(res);
        this.updatingItemId.set(null);
        this.cartService.getCount()
        this.toastr.success('Item removed from cart');
      },
      error: (err) => {
        this.updatingItemId.set(null);
        this.toastr.error(err?.error?.message || 'Failed to remove item');
      },
    });
  }

  clearCart(): void {
    if (this.isClearing() || this.cartItems().length === 0) return;

    this.isClearing.set(true);
    this.cartService.removeAllCartProduct().subscribe({
      next: () => {
        this.cartDetials.set({} as ICart);
        this.isClearing.set(false);
        this.cartService.getCount()
        this.toastr.success('Cart cleared');
      },
      error: (err) => {
        this.isClearing.set(false);
        this.toastr.error(err?.error?.message || 'Failed to clear cart');
      },
    });
  }

  togglePromoInput(): void {
    this.showPromoInput.update((v) => !v);
  }

  applyPromoCode(): void {
    const code = this.promoCode().trim();
    if (!code || this.isApplyingPromo()) return;

    this.isApplyingPromo.set(true);
    this.cartService.applyCouponCode(code).subscribe({
      next: (res: ICart) => {
        this.cartDetials.set(res);
        this.isApplyingPromo.set(false);
        this.showPromoInput.set(false);
        this.toastr.success('Promo code applied successfully');
      },
      error: (err) => {
        this.isApplyingPromo.set(false);
        this.toastr.error(err?.error?.message || 'Invalid or expired promo code');
      },
    });
  }

  getSku(id: string | undefined): string {
    return id ? id.slice(-6).toUpperCase() : 'N/A';
  }
}
