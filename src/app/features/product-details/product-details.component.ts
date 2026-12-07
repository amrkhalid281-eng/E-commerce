import { Component, computed, inject, OnDestroy, OnInit, signal, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CarouselComponent, CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { ProductsService } from '../../shared/services/products.service';
import { WishlistService } from '../../shared/services/wishlist.service';
import { IProducts } from '../../core/models/i-products.interface';
import { Stars } from '../../shared/components/stars/stars.component';
import { CartService } from '../../shared/services/cart.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  imports: [RouterLink, Stars, DecimalPipe, CarouselModule],
  selector: 'app-product-details',
  styleUrl: './product-details.component.css',
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent implements OnInit, OnDestroy {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly productsService = inject(ProductsService);
  readonly wishlistService = inject(WishlistService);
  private readonly cartService = inject(CartService);
  private readonly toastr = inject(ToastrService);

  private readonly owlCar = viewChild<CarouselComponent>('owlCar');

  isAdding = signal(false);
  justAdded = signal(false);
  private addedTimer?: ReturnType<typeof setTimeout>;

  // slider Prop
  customOptions: OwlOptions = {
    loop: false,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: false,
    dots: false,
    nav: false,
    margin: 8,
    navSpeed: 700,
    slideBy: 1,
    responsive: {
      0: { items: 3 },
      400: { items: 3 },
      740: { items: 4 },
      940: { items: 5 },
    },
  };

  pDetails = signal<IProducts>({} as IProducts);
  activeIndex = signal(0);

  gallery = computed(() => {
    const p = this.pDetails();
    const list = p.images?.length ? p.images : [p.imageCover];
    return list.filter(Boolean);
  });

  discountPercent = computed(() => {
    const p = this.pDetails();
    if (!p.priceAfterDiscount || p.priceAfterDiscount >= p.price) return 0;
    return Math.round(((p.price - p.priceAfterDiscount) / p.price) * 100);
  });

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe((param) => {
      const id = param.get('id');
      if (id) this.getProductDetails(id);
    });
  }

  private getProductDetails(id: string): void {
    this.productsService.getSpecificProduct(id).subscribe({
      next: (res) => {
        this.pDetails.set(res.data);
        this.activeIndex.set(0);
        this.justAdded.set(false);
        this.cartService.getCount()
      },
    });
  }

  selectImage(index: number, event: Event): void {
    const previous = this.activeIndex();
    this.activeIndex.set(index);

    const stage = (event.currentTarget as HTMLElement).closest('.owl-stage');
    const outer = stage?.closest('.owl-stage-outer');
    if (!stage || !outer) return;

    const box = outer.getBoundingClientRect();
    const visible = Array.from(stage.children)
      .map((el, i) => {
        const r = el.getBoundingClientRect();
        return r.left >= box.left - 1 && r.right <= box.right + 1 ? i : -1;
      })
      .filter((i) => i >= 0);
    if (!visible.length) return;
    const first = visible[0];
    const last = visible[visible.length - 1];
    const total = stage.children.length;

    if (index > previous && index > first && last < total - 1) {
      this.owlCar()?.next();
    }
    else if (index < previous && index < last && first > 0) {
      this.owlCar()?.prev();
    }
  }

  addToCart(): void {
    const id = this.pDetails()._id;
    if (!id || this.isAdding()) return;

    this.isAdding.set(true);
    this.cartService.addProductToCart(id).subscribe({
      next: (res) => {
        this.isAdding.set(false);
        this.justAdded.set(true);
        this.cartService.count.set(res.numOfCartItems);
        this.toastr.success(res?.message || 'Product added to cart');

        clearTimeout(this.addedTimer);
        this.addedTimer = setTimeout(() => this.justAdded.set(false), 2500);
      },
      error: (err) => {
        this.isAdding.set(false);
        this.toastr.error(err?.error?.message || 'Failed to add product to cart');
      },
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.addedTimer);
  }
}