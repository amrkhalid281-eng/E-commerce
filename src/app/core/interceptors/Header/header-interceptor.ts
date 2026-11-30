import { isPlatformBrowser } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';

export const headerInterceptor: HttpInterceptorFn = (req, next) => {
  let cookieService = inject(CookieService)
  let pLATFORM_ID = inject(PLATFORM_ID)

  const protectedPaths = ['cart', 'wishlist', 'reviews', 'orders', 'addresses', 'users'];

  if (isPlatformBrowser(pLATFORM_ID)) {
    if (protectedPaths.some((p) => req.url.includes(p))) {
      if (cookieService.check('userToken')) {
        req = req.clone({
          setHeaders: {
            token: cookieService.get('userToken')
          }
        })
      }
    }
  }
  return next(req);
};
