import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
    ICartResponse,
    ICheckoutSessionResponse,
    IOrderResponse,
    IShippingAddress,
} from '../../core/models/i-checkout.interface';

@Service()
export class OrdersService {
    private readonly httpClient = inject(HttpClient);
    private readonly base = `${environment.baseUrl}/api/v1`;

    getCart(): Observable<ICartResponse> {
        return this.httpClient.get<ICartResponse>(`${this.base}/cart`);
    }

    createCashOrder(cartId: string, shippingAddress: IShippingAddress): Observable<IOrderResponse> {
        return this.httpClient.post<IOrderResponse>(`${this.base}/orders/${cartId}`, {
        shippingAddress,
        });
    }

    createCheckoutSession(
        cartId: string,
        shippingAddress: IShippingAddress,
        returnUrl: string,
    ): Observable<ICheckoutSessionResponse> {
        return this.httpClient.post<ICheckoutSessionResponse>(
        `${this.base}/orders/checkout-session/${cartId}`,
        { shippingAddress },
        { params: { url: returnUrl } },
        );
    }
}