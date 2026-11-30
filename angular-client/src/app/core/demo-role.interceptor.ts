import { HttpInterceptorFn } from '@angular/common/http';

export const demoRoleInterceptor: HttpInterceptorFn = (req, next) => {
  if (['POST', 'PATCH', 'DELETE'].includes(req.method) && req.url.includes('/resources')) {
    const cloned = req.clone({ setHeaders: { 'X-Demo-Role': 'editor' } });
    return next(cloned);
  }
  return next(req);
};
