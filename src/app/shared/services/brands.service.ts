import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Service()
export class BrandsService {
    private httpClient = inject(HttpClient)

    getBrands(): Observable<any> {
        return this.httpClient.get(`${environment.baseUrl}/api/v1/brands`)
    }
    getBrandById(id: string): Observable<any> {
        return this.httpClient.get(`${environment.baseUrl}/api/v1/brands/${id}`)
    }
}
