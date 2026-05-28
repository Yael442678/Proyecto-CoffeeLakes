/**
 * app.config.ts — Configuración principal de la aplicación Angular.
 *
 * En Angular 17+ con standalone components (sin NgModule), toda la configuración
 * global de la app se declara aquí: router, animaciones, Firebase, etc.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - `ApplicationConfig` es el tipo que describe los "providers" globales de la app.
 * - Los "providers" son servicios o funciones que Angular registra en el inyector
 *   raíz, disponibles en TODA la aplicación.
 * - En el viejo modelo con NgModule, esto se hacía en `AppModule`. Ahora todo está aquí.
 * - Angular lee esta config en `main.ts` al llamar `bootstrapApplication(App, appConfig)`.
 */
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

// AngularFire: la librería oficial de Angular para conectar con Firebase.
// Cada módulo de Firebase (Auth, Firestore, Storage) se importa por separado
// para que el bundler pueda hacer tree-shaking (eliminar código no usado).
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getStorage, provideStorage } from '@angular/fire/storage';

// Las credenciales de Firebase viven en environment.ts (no hardcodeadas aquí).
import { environment } from '../environment/environment';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // Captura errores no manejados en el browser y los reporta a Angular.
    provideBrowserGlobalErrorListeners(),

    // 📚 provideRouter: registra el sistema de rutas de Angular.
    // `withViewTransitions()` activa las View Transitions API del browser
    // para animaciones suaves al navegar entre páginas.
    provideRouter(routes, withViewTransitions()),

    // 📚 provideAnimationsAsync: activa las animaciones de Angular Material
    // de forma lazy (se cargan cuando se necesitan, mejorando el tiempo inicial).
    provideAnimationsAsync(),

    // 📚 provideFirebaseApp: inicializa la app de Firebase con nuestra config.
    // Solo se puede llamar una vez; registra el "app" de Firebase globalmente.
    provideFirebaseApp(() => initializeApp(environment.firebase)),

    // Registra Firebase Auth para que podamos inyectarlo con inject(Auth).
    provideAuth(() => getAuth()),

    // Registra Firestore para que podamos inyectarlo con inject(Firestore).
    provideFirestore(() => getFirestore()),

    // Registra Firebase Storage para subir imágenes.
    provideStorage(() => getStorage()),
  ]
};

