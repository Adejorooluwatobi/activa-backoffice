import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

let useRemoteFallback = false;

function rewriteToFallback(url: string): string {
  if (url.startsWith(environment.apiUrl)) {
    return url.replace(environment.apiUrl, environment.fallbackApiUrl);
  }
  if (url.startsWith(environment.apiOrigin)) {
    return url.replace(environment.apiOrigin, environment.fallbackApiOrigin);
  }
  return url;
}

export const apiFailoverInterceptor: HttpInterceptorFn = (req, next) => {
  if (environment.production || !('enableRemoteFallback' in environment && environment.enableRemoteFallback)) {
    return next(req);
  }

  const isLocalTarget =
    req.url.startsWith(environment.apiOrigin) &&
    environment.apiOrigin !== environment.fallbackApiOrigin;

  const activeReq =
    useRemoteFallback && isLocalTarget
      ? req.clone({ url: rewriteToFallback(req.url) })
      : req;

  return next(activeReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 0 && isLocalTarget && !useRemoteFallback) {
        useRemoteFallback = true;
        const fallbackReq = req.clone({ url: rewriteToFallback(req.url) });
        return next(fallbackReq);
      }
      return throwError(() => err);
    })
  );
};
