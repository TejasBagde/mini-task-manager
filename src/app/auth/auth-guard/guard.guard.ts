import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { map } from 'rxjs';
import { AuthService } from '../auth-service/auth.service';

export const guardGuard: CanActivateFn = (route, state) => {

  const Auth = inject(AuthService);
  return Auth.auth$.pipe(
    map(user => !!user && (user.role === 'Admin' || user.role === 'User'))
  );
  
};

