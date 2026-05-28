/**
 * admin.guard.ts — Guard para proteger rutas exclusivas del administrador.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * Este guard tiene DOS niveles de verificación en secuencia:
 * 1. ¿Hay sesión activa? Si no → va a /login
 * 2. ¿El usuario tiene rol 'admin'? Si no → va a / con mensaje de error
 *
 * Para esto necesitamos cargar el perfil del usuario desde Firestore (no solo
 * saber si Firebase Auth tiene sesión), porque el rol está en Firestore, no en Auth.
 *
 * Usamos AuthService.currentUser que ya contiene el perfil completo.
 * Pero hay un problema: al recargar la página, currentUser() puede ser null
 * brevemente mientras el servicio carga desde Firestore. Para evitar esto,
 * esperamos a que isLoading() sea false antes de evaluar el rol.
 *
 * Este guard protege: /admin, /admin/nuevo, /admin/editar/:id
 */
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { take, switchMap, from, map } from 'rxjs';
import { NotificationService } from '../services/notification.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const firestore = inject(Firestore);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  return authState(auth).pipe(
    take(1),
    switchMap(async (user) => {
      // Nivel 1: ¿hay sesión?
      if (!user) {
        return router.createUrlTree(['/login']);
      }

      // Nivel 2: ¿tiene rol admin en Firestore?
      // Leemos el documento del usuario para verificar el rol.
      const userRef = doc(firestore, 'users', user.uid);
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        // El perfil no existe aún (primer login con Google quizá); no es admin.
        notifications.error('No tienes permiso para acceder a esta sección.');
        return router.createUrlTree(['/']);
      }

      const userData = snap.data();
      if (userData['role'] === 'admin') {
        return true; // ✅ Es admin, dejamos pasar.
      }

      // Es user normal, no admin.
      notifications.error('Acceso restringido: solo el administrador puede acceder aquí.');
      return router.createUrlTree(['/']);
    }),
    // `from` convierte la promesa del switchMap a Observable.
    // (switchMap ya lo hace internamente con promesas; aquí es por tipado)
  );
};
