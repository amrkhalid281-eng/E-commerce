import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { Datum } from '../../core/models/i-brands.interface';
import { IProducts } from '../../core/models/i-products.interface';
import { Stars } from '../../shared/components/stars/stars.component';
import { BrandsService } from '../../shared/services/brands.service';
import { CartService } from '../../shared/services/cart.service';
import { ProductsService } from '../../shared/services/products.service';

@Component({
  imports: [RouterLink, DecimalPipe, Stars],
  selector: 'app-brand-details',
  styleUrl: './brand-details.component.css',
  templateUrl: './brand-details.component.html',
})
export class BrandDetailsComponent implements OnInit {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly brandsService = inject(BrandsService);
  private readonly productsService = inject(ProductsService);
  private readonly cartService = inject(CartService);
  private readonly toastr = inject(ToastrService);

  brandDetails = signal<Datum | null>(null);
  productsList = signal<IProducts[]>([]);
  loading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);
  loadingIds = signal<Set<string>>(new Set());
  addedIds = signal<Set<string>>(new Set());

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loadBrandData(id);
      } else {
        this.loading.set(false);
        this.errorMessage.set('Brand not found.');
      }
    });
  }

  loadBrandData(brandId: string): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      brand: this.brandsService.getBrandById(brandId),
      products: this.productsService.getProductsByBrand(brandId),
    }).subscribe({
      next: ({ brand, products }) => {
        this.brandDetails.set(brand?.data ?? null);
        this.productsList.set(products?.data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Unable to load brand details right now.');
      },
    });
  }

  discountPercent(product: IProducts): number {
    if (!product.priceAfterDiscount || product.priceAfterDiscount >= product.price) return 0;
    return Math.round(((product.price - product.priceAfterDiscount) / product.price) * 100);
  }

  isLoadingProduct(id: string): boolean {
    return this.loadingIds().has(id);
  }

  isAddedProduct(id: string): boolean {
    return this.addedIds().has(id);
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

  addProductCart(productId: string): void {
    if (this.isLoadingProduct(productId)) return;

    this.updateIdSet(this.loadingIds, productId, true);

    this.cartService.addProductToCart(productId).subscribe({
      next: (res) => {
        this.updateIdSet(this.loadingIds, productId, false);
        this.updateIdSet(this.addedIds, productId, true);
        this.cartService.getCount()
        this.toastr.success(res?.message || 'Product added to cart');
      },
      error: (err) => {
        this.updateIdSet(this.loadingIds, productId, false);
        this.toastr.error(err?.error?.message || 'Failed to add product to cart');
      },
    });
  }
}
