import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { from, switchMap } from 'rxjs';
import { environment } from 'src/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const apiUrl = environment.server2Url.replace(/\/+$/, '');

  // Skip external API requests
  if (!req.url.startsWith(`${apiUrl}/`)) {
    return next(req);
  }

  const auth = inject(Auth);
  
  return from(auth.authStateReady()).pipe(
    switchMap(() => {
      const user = auth.currentUser;

      if (!user) {
        return next(req);
      }

      return from(user.getIdToken()).pipe(
        switchMap(token => {
          const authReq = req.clone({
            setHeaders: {
              Authorization: `Bearer ${token}`
            }
          });
          return next(authReq);
        })
      );
    })
  );
};
