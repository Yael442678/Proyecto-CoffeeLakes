/**
 * auth.guard.ts — Guard para proteger rutas que requieren autenticación.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 *
 * 1. `CanActivateFn` es el tipo moderno de guard en Angular 14+.
 *    Antes se hacía con clases que implementaban `CanActivate`. Ahora es una función.
 *    La función recibe la ruta (ActivatedRouteSnapshot) y el estado del router.
 *    Si retorna `true` → Angular activa la ruta (muestra el componente).
 *    Si retorna `UrlTree` → Angular redirige a esa URL en lugar de activar la ruta.
 *    Si retorna `Observable<boolean | UrlTree>` → Angular espera la resolución.
 *
 * 2. ¿Por qué retornamos un Observable en lugar de un boolean directo?
 *    Firebase Auth restaura la sesión desde localStorage de forma ASÍNCRONA.
 *    Si el guard devolviera `authService.currentUser() !== null` síncrono,
 *    al recargar la página siempre sería null (aún no se ha restaurado la sesión).
 *    Al usar authState$ (Observable), esperamos el primer valor de Firebase antes
 *    de decidir si dejar pasar o redirigir.
 *
 * 3. `take(1)`: toma solo el PRIMER valor del Observable y cierra la suscripción.
 *    Sin esto, el Observable quedaría abierto para siempre esperando más cambios.
 *    En un guard, solo necesitamos saber el estado ACTUAL de auth, no los futuros.
 *
 * Este guard protege: /perfil, /info/nosotros, /info/contacto
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { take, map } from 'rxjs/operators';

export const authGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  // 📚 authState() devuelve Observable<User | null>.
  // Retornamos este Observable directamente al router; Angular lo resuelve.
  return authState(auth).pipe(
    take(1), // Solo el primer valor (estado actual de auth)
    map(user => {
      if (user) {
        // Hay sesión activa → permitimos el acceso.
        return true;
      }
      // No hay sesión → redirigimos al login.
      // 📚 createUrlTree() crea un UrlTree que el router usa para redirigir.
      //    Es preferible a `router.navigate()` dentro de un guard porque
      //    permite cancelar la navegación actual y hacer la nueva de forma limpia.
      return router.createUrlTree(['/login']);
    })
  );
};
