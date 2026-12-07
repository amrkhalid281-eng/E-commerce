import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
    ICheckoutSessionResponse,
    IOrderResponse,
    IShippingAddress,
} from '../../core/models/i-checkout.interface';
import { IOrder } from '../../core/models/i-orders.interface';

@Service()
export class OrdersService {
    private readonly httpClient = inject(HttpClient);
    private readonly base = `${environment.baseUrl}/api/v1`;

    getCart(): Observable<any> {
        return this.httpClient.get(`${this.base}/orders`);
    }

        getUserOrders(userId: string): Observable < IOrder[] > {
            return this.httpClient.get<IOrder[]>(`${this.base}/orders/user/${userId}`);
        }

        createCashOrder(cartId: string, shippingAddress: IShippingAddress): Observable < IOrderResponse > {
            return this.httpClient.post<IOrderResponse>(`${this.base}/orders/${cartId}`, {
                shippingAddress,
            });
        }

        createCheckoutSession(
            cartId: string,
            shippingAddress: IShippingAddress,
            returnUrl: string,
        ): Observable < ICheckoutSessionResponse > {
            return this.httpClient.post<ICheckoutSessionResponse>(
                `${this.base}/orders/checkout-session/${cartId}`,
                { shippingAddress },
                { params: { url: returnUrl } },
            );
        }
    }