import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CookieService } from 'ngx-cookie-service';
import { jwtDecode } from "jwt-decode";
import { ILoggedUser } from '../../core/models/i-logged-user.interface';
@Service()
export class AuthenticationService {
    private readonly httpClient = inject(HttpClient)
    private readonly cookieService = inject(CookieService)

    isloggin = signal<boolean>(false)
    userInfo = signal<ILoggedUser>({} as ILoggedUser)

    signUp(formData: object): Observable<any> {
        return this.httpClient.post(`${environment.baseUrl}/api/v1/auth/signup`, formData)
    }

    signIn(formData: object): Observable<any> {
        return this.httpClient.post(`${environment.baseUrl}/api/v1/auth/signin`, formData)
    }

    forgotPassword(email: string): Observable<any> {
        return this.httpClient.post(`${environment.baseUrl}/api/v1/auth/forgotPasswords`, { 'email': email })
    }

    resetPassword(formData: object): Observable<any> {
        return this.httpClient.put(`${environment.baseUrl}/api/v1/auth/resetPassword`, formData)
    }

    verifyResetCode(formData: object): Observable<any> {
        return this.httpClient.post(`${environment.baseUrl}/api/v1/auth/verifyResetCode`, formData)
    }

    updatePassword(formData: object): Observable<any> {
        return this.httpClient.put(`${environment.baseUrl}/api/v1/users/changeMyPassword`, formData)
    }

    updateMyProfile(formData: object): Observable<any> {
        return this.httpClient.put(`${environment.baseUrl}/api/v1/users/updateMe`, formData)
    }

    getAllUsers() {
        return this.httpClient.get(`${environment.baseUrl}/api/v1/users`)
    }

    verifyToken(): Observable<any> {
        return this.httpClient.get(`${environment.baseUrl}/api/v1/auth/verifyToken`)
    }

    decodeToken() {
        if (this.cookieService.get('userToken')) {
            this.userInfo.set(jwtDecode(this.cookieService.get('userToken')))
        }
    }

    logout() {
        this.cookieService.delete('userToken');
        this.isloggin.set(false)
        this.userInfo.set({} as ILoggedUser)
    }
}
