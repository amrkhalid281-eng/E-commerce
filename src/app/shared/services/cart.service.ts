import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Service()
export class CartService {
    private readonly httpClient = inject(HttpClient)

    count=signal<number>(0)

    getCount(){
        this.getLoggedUserCart().subscribe({
            next:(res)=>{this.count.set(res.numOfCartItems)}
        })
    }

    getLoggedUserCart(): Observable<any> {
        return this.httpClient.get(`${environment.baseUrl}/api/v2/cart`)
    }

    addProductToCart(p_id: string): Observable<any> {
        return this.httpClient.post(`${environment.baseUrl}/api/v2/cart`, { 'productId': p_id })
    }

    updateCartProductQuantity(cart_product_id: string, quantity: number): Observable<any> {
        return this.httpClient.put(`${environment.baseUrl}/api/v2/cart/${cart_product_id}`, { "count": quantity })
    }

    removeCartProduct(cart_product_id: string): Observable<any> {
        return this.httpClient.delete(`${environment.baseUrl}/api/v2/cart/${cart_product_id}`)
    }

    removeAllCartProduct(): Observable<any> {
        return this.httpClient.delete(`${environment.baseUrl}/api/v2/cart`)
    }

    applyCouponCode(couponCode: string): Observable<any> {
        return this.httpClient.post(`${environment.baseUrl}/api/v2/cart/applyCoupon`, { "couponCode": couponCode })
    }
}
