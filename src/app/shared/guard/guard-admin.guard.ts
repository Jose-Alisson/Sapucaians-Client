import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { lastValueFrom } from 'rxjs';

export const guardAdminGuard: CanActivateFn = async (route, state) => {
  
  const router = inject(Router)
  const auth = inject(AuthService)

  try {
    if (auth.token()) {
      let me = await lastValueFrom(auth.me())
      return route.data?.['roles']?.includes(me.role)
    }
  }catch (e){
    console.log(e)
  }

  router.navigate(['client'])
  return false;
};
