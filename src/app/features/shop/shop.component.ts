import { Component, inject, signal, WritableSignal } from '@angular/core';
import { ProductsService } from '../../shared/services/products.service';
import { CartService } from '../../shared/services/cart.service';
import { WishlistService } from '../../shared/services/wishlist.service';
import { ToastrService } from 'ngx-toastr';
import { IProducts } from '../../core/models/i-products.interface';
import { Stars } from '../../shared/components/stars/stars.component';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';

@Component({
  imports: [Stars, RouterLink, DecimalPipe],
  selector: 'app-shop',
  styleUrl: './shop.component.css',
  templateUrl: './shop.component.html',
})
export class ShopComponent {
  private readonly productsService = inject(ProductsService)
  private readonly cartService = inject(CartService)
  readonly wishlistService = inject(WishlistService)
  private readonly toastr = inject(ToastrService)
  productsList = signal<IProducts[]>([])
  loading = signal<boolean>(false)
  loadingIds = signal<Set<string>>(new Set())
  addedIds = signal<Set<string>>(new Set())

  isLoadingProduct(id: string): boolean {
    return this.loadingIds().has(id);
  }

  isAddedProduct(id: string): boolean {
    return this.addedIds().has(id);
  }

  discountPercent(product: IProducts): number {
    if (!product.priceAfterDiscount || product.priceAfterDiscount >= product.price) return 0;
    return Math.round(((product.price - product.priceAfterDiscount) / product.price) * 100);
  }

  ngOnInit(): void {
    this.getAllProducts()
  }

  getAllProducts() {
    this.loading.set(true)
    this.productsService.getAllProduct().subscribe({
      next: (res) => {
        // console.log(res);
        this.productsList.set(res.data)
        this.loading.set(false)
      },
      error: (err) => {
        this.loading.set(false)
        // console.log(err);
      }
    })
  }

  private updateIdSet(target: WritableSignal<Set<string>>, id: string, include: boolean): void {
    target.update((set) => {
      const next = new Set(set);
      if (include) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }

  addProductCart(p_id: string) {
    if (this.isLoadingProduct(p_id)) return;

    this.updateIdSet(this.loadingIds, p_id, true);

    this.cartService.addProductToCart(p_id).subscribe({
      next: (res) => {
        this.updateIdSet(this.loadingIds, p_id, false);
        this.updateIdSet(this.addedIds, p_id, true);
        this.cartService.getCount()
        this.toastr.success(res?.message || 'Product added to cart');
        setTimeout(() => this.updateIdSet(this.addedIds, p_id, false), 2500);
      },
      error: (err) => {
        this.updateIdSet(this.loadingIds, p_id, false);
        this.toastr.error(err?.error?.message || 'Failed to add product to cart');
      },
    })
  }

}
