import { DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { IOrder } from '../../core/models/i-orders.interface';
import { AuthenticationService } from '../../shared/services/authentication.service';
import { OrdersService } from '../../shared/services/orders.service';

interface OrderStatusMeta {
  label: string;
  badgeClass: string;
  iconClass: string;
}

@Component({
  imports: [RouterLink, DecimalPipe, DatePipe],
  selector: 'app-orders',
  styleUrl: './orders.component.css',
  templateUrl: './orders.component.html',
})
export class OrdersComponent implements OnInit {
  private readonly ordersService = inject(OrdersService);
  private readonly authenticationService = inject(AuthenticationService);
  private readonly cookieService = inject(CookieService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly orders = signal<IOrder[]>([]);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);
  readonly isAuthError = signal<boolean>(false);
  readonly expandedOrderIds = signal<Set<string>>(new Set());

  readonly ordersCount = computed(() => this.orders().length);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadOrders();
    } else {
      this.isLoading.set(false);
    }
  }

  loadOrders(): void {
    if (!this.cookieService.check('userToken')) {
      this.isLoading.set(false);
      this.isAuthError.set(true);
      this.errorMessage.set('Please sign in to view and track your orders.');
      return;
    }

    this.authenticationService.decodeToken();
    const userId = this.authenticationService.userInfo()?.id;

    if (!userId) {
      this.isLoading.set(false);
      this.isAuthError.set(true);
      this.errorMessage.set('Unable to identify your account. Please sign in again.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.isAuthError.set(false);

    this.ordersService.getUserOrders(userId).subscribe({
      next: (res) => {
        const list = Array.isArray(res) ? res : [];
        this.orders.set(list);
        if (list.length > 0) {
          this.expandedOrderIds.set(new Set([list[0]._id]));
        } else {
          this.expandedOrderIds.set(new Set());
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err?.status === 404) {
          this.orders.set([]);
          return;
        }
        if (err?.status === 401) {
          this.isAuthError.set(true);
        }
        this.errorMessage.set(
          err?.error?.message || 'Unable to load your orders right now. Please try again.'
        );
      },
    });
  }

  toggleOrderDetails(orderId: string): void {
    this.expandedOrderIds.update((set) => {
      const next = new Set(set);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  }

  isExpanded(orderId: string): boolean {
    return this.expandedOrderIds().has(orderId);
  }

  getOrderStatus(order: IOrder): OrderStatusMeta {
    if (order.isDelivered) {
      return {
        label: 'Delivered',
        badgeClass: 'bg-green-50 text-green-600',
        iconClass: 'fa-solid fa-circle-check',
      };
    }

    if (order.isPaid) {
      return {
        label: 'On the way',
        badgeClass: 'bg-blue-50 text-blue-600',
        iconClass: 'fa-solid fa-truck',
      };
    }

    return {
      label: 'Processing',
      badgeClass: 'bg-amber-50 text-amber-600',
      iconClass: 'fa-solid fa-clock',
    };
  }

  getOrderItemsCount(order: IOrder): number {
    return (order.cartItems ?? []).reduce((sum, item) => sum + (item.count || 0), 0);
  }

  getOrderSubtotal(order: IOrder): number {
    const itemsSum = (order.cartItems ?? []).reduce(
      (sum, item) => sum + (item.price || 0) * (item.count || 0),
      0
    );
    if (itemsSum > 0) return itemsSum;
    return Math.max(
      0,
      (order.totalOrderPrice || 0) - (order.shippingPrice || 0) - (order.taxPrice || 0)
    );
  }

  getPrimaryImage(order: IOrder): string {
    return order.cartItems?.[0]?.product?.imageCover ?? '';
  }

  getPrimaryTitle(order: IOrder): string {
    return order.cartItems?.[0]?.product?.title ?? 'Order item';
  }

  getExtraItemsCount(order: IOrder): number {
    return Math.max(0, (order.cartItems?.length ?? 0) - 1);
  }

  getOrderDisplayId(order: IOrder): string | number {
    return order.id ?? order._id.slice(-5).toUpperCase();
  }
}
