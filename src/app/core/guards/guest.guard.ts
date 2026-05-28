/**
 * guest.guard.ts — Guard para rutas de invitados (login y registro).
 *
 * Propósito: si el usuario ya está autenticado y trata de ir a /login o /register,
 * lo redirigimos al catálogo principal. No tiene sentido mostrarle el formulario
 * de login a alguien que ya tiene sesión activa.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * Este guard es el opuesto lógico de authGuard:
 * - authGuard: permite si HAY sesión, bloquea si no la hay.
 * - guestGuard: permite si NO HAY sesión, bloquea si la hay.
 *
 * Este guard protege: /login, /register
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { take, map } from 'rxjs/operators';

export const guestGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return authState(auth).pipe(
    take(1),
    map(user => {
      if (!user) {
        // No hay sesión → es un invitado → puede ver login/register.
        return true;
      }
      // Ya tiene sesión → lo mandamos al catálogo.
      return router.createUrlTree(['/']);
    })
  );
};
