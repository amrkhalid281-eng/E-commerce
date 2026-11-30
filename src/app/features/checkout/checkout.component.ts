import { DecimalPipe, DOCUMENT } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { CartService } from '../../shared/services/cart.service';
import { ICartResponse, IShippingAddress } from '../../core/models/i-checkout.interface';
import { OrdersService } from '../../shared/services/orders.service';

type PaymentMethod = 'cash' | 'online';
type CheckoutField = 'city' | 'details' | 'phone';

const SHIPPING_FEE = 50;
const FREE_SHIPPING_FROM = 500;

@Component({
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe],
  selector: 'app-checkout',
  styleUrl: './checkout.component.css',
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  private readonly ordersService = inject(OrdersService);
  private readonly cartService = inject(CartService);
  private readonly toastr = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  // ---------- العربة ----------
  readonly cart = signal<ICartResponse | null>(null);
  readonly cartLoading = signal<boolean>(true);
  readonly cartError = signal<string>('');

  readonly items = computed(() => this.cart()?.data?.products ?? []);
  readonly itemsCount = computed(() => this.items().reduce((sum, item) => sum + item.count, 0));
  readonly subtotal = computed(() => this.cart()?.data?.totalCartPrice ?? 0);
  readonly shipping = computed(() =>
    this.subtotal() === 0 || this.subtotal() >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE,
  );
  readonly total = computed(() => this.subtotal() + this.shipping());

  // ---------- الدفع ----------
  readonly paymentMethod = signal<PaymentMethod>('cash');
  readonly isSubmitting = signal<boolean>(false);

  // ---------- فورم العنوان ----------
  readonly checkoutForm = new FormGroup({
    city: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    details: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5)],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    }),
  });

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cartLoading.set(true);
    this.cartError.set('');

    this.ordersService
      .getCart()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.cart.set(res);
          this.cartLoading.set(false);
        },
        error: (err) => {
          this.cartLoading.set(false);
          if (err?.status === 404) {
            this.cart.set(null);
          } else {
            this.cartError.set(err?.error?.message ?? 'Failed to load your cart.');
          }
        },
      });
  }

  selectPayment(method: PaymentMethod): void {
    this.paymentMethod.set(method);
  }

  submit(): void {
    if (this.isSubmitting()) return;

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    const cartId = this.cart()?.cartId;
    if (!cartId || !this.items().length) return;

    const shippingAddress: IShippingAddress = this.checkoutForm.getRawValue();
    this.isSubmitting.set(true);

    if (this.paymentMethod() === 'cash') {
      this.payCash(cartId, shippingAddress);
    } else {
      this.payOnline(cartId, shippingAddress);
    }
  }

  private payCash(cartId: string, shippingAddress: IShippingAddress): void {
    this.ordersService
      .createCashOrder(cartId, shippingAddress)
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.cartService.count.set(0);
          this.toastr.success('Your order has been placed successfully');
          this.router.navigate(['/orders']);
        },
        error: (err) =>
          this.toastr.error(err?.error?.message ?? 'Failed to place the order, please try again.'),
      });
  }

  private payOnline(cartId: string, shippingAddress: IShippingAddress): void {
    this.ordersService
      .createCheckoutSession(cartId, shippingAddress, this.document.location.origin)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          const url = res?.session?.url;
          if (url) {
            this.document.location.href = url;
          } else {
            this.isSubmitting.set(false);
            this.toastr.error('Could not start the payment, please try again.');
          }
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.toastr.error(err?.error?.message ?? 'Could not start the payment, please try again.');
        },
      });
  }

  isInvalid(field: CheckoutField): boolean {
    const control = this.checkoutForm.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  getInputClasses(isInvalid: boolean, extra = ''): string {
    const state = isInvalid
      ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-100'
      : 'border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100';
    return `w-full rounded-xl border-2 px-4 py-3.5 pl-14 transition-all focus:outline-none ${state} ${extra}`.trim();
  }
}