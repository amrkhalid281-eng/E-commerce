import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IAddressBody, IAddressResponse } from '../../core/models/i-address.interface';

@Service()
export class AddressService {
    private readonly httpClient = inject(HttpClient);
    private readonly url = `${environment.baseUrl}/api/v1/addresses`;

    getAddresses(): Observable<IAddressResponse> {
        return this.httpClient.get<IAddressResponse>(this.url);
    }

    addAddress(body: IAddressBody): Observable<IAddressResponse> {
        return this.httpClient.post<IAddressResponse>(this.url, body);
    }

    updateAddress(id: string, body: IAddressBody): Observable<IAddressResponse> {
        return this.httpClient.put<IAddressResponse>(`${this.url}/${id}`, body);
    }

    removeAddress(id: string): Observable<IAddressResponse> {
        return this.httpClient.delete<IAddressResponse>(`${this.url}/${id}`);
    }
}