import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../../environments/environment';

@Service()
export class WishlistService {
    private readonly httpClient = inject(HttpClient)

    addProductToWishlist(productId: string) {
        return this.httpClient.post(`${environment.baseUrl}/api/v1/wishlist`, {
            "productId": productId
        })
    }

    getWishlist() {
        return this.httpClient.get(`${environment.baseUrl}/api/v1/wishlist`)
    }

    removeProductFromWishlist(productId: string) {
        return this.httpClient.delete(`${environment.baseUrl}/api/v1/wishlist/${productId}`)
    }
}
