import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Service()
export class ProductsService {
    private readonly httpClient=inject(HttpClient)

    getAllProduct():Observable<any>{
        return this.httpClient.get(`${environment.baseUrl}/api/v1/products`)
    }
    getSpecificProduct(pId:string):Observable<any>{
        return this.httpClient.get(`${environment.baseUrl}/api/v1/products/${pId}`)
    }
    getProductsByBrand(brandId: string): Observable<any> {
        return this.httpClient.get(`${environment.baseUrl}/api/v1/products`, {
            params: { brand: brandId },
        });
    }
}
