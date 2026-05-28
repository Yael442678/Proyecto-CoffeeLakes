/**
 * app.routes.ts — Definición de todas las rutas de Coffee Lakes.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - Angular Router mapea URLs a componentes. Cuando el usuario va a "/login",
 *   Angular busca aquí qué componente cargar y lo inyecta en el <router-outlet>.
 * - `loadComponent` usa lazy loading: el código del componente se descarga solo
 *   cuando el usuario navega a esa ruta. Esto mejora el tiempo de carga inicial.
 * - `canActivate` ejecuta uno o más guards ANTES de activar la ruta.
 *   Si el guard devuelve false o una URL, la navegación se cancela/redirige.
 *
 * Estructura de rutas:
 *   /              → Catálogo público (cualquier visitante)
 *   /producto/:id  → Detalle de producto (público)
 *   /login         → Login (solo si NO está autenticado — guestGuard)
 *   /register      → Registro (solo si NO está autenticado — guestGuard)
 *   /perfil        → Perfil del usuario (solo autenticados — authGuard)
 *   /info/nosotros → Página informativa (solo autenticados NO admin — authGuard)
 *   /info/contacto → Página de contacto (solo autenticados NO admin — authGuard)
 *   /admin         → Dashboard admin (solo admin — adminGuard)
 *   /admin/nuevo   → Crear producto (solo admin — adminGuard)
 *   /admin/editar/:id → Editar producto (solo admin — adminGuard)
 *   **             → 404 personalizado
 */
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  // ── Rutas públicas ──────────────────────────────────────────────────────────
  {
    path: '',
    // 📚 loadComponent carga el componente de forma lazy (asíncrona).
    // La función flecha devuelve un import() dinámico. Angular espera la promesa
    // y luego usa el componente exportado (.then(m => m.CatalogComponent)).
    loadComponent: () =>
      import('./features/catalog/catalog').then(m => m.CatalogComponent),
    title: 'Coffee Lakes — Catálogo'
  },
  {
    path: 'producto/:id',
    // :id es un parámetro de ruta. El componente lo lee con ActivatedRoute.
    loadComponent: () =>
      import('./features/catalog/product-detail/product-detail').then(m => m.ProductDetailComponent),
    title: 'Detalle del Producto — Coffee Lakes'
  },

  // ── Rutas de autenticación (solo para no autenticados) ──────────────────────
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then(m => m.LoginComponent),
    canActivate: [guestGuard], // Si ya estás logueado, te manda al catálogo
    title: 'Iniciar Sesión — Coffee Lakes'
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register').then(m => m.RegisterComponent),
    canActivate: [guestGuard],
    title: 'Crear Cuenta — Coffee Lakes'
  },

  // ── Rutas para usuarios autenticados (cualquier rol) ─────────────────────────
  {
    path: 'perfil',
    loadComponent: () =>
      import('./features/perfil/perfil').then(m => m.PerfilComponent),
    canActivate: [authGuard],
    title: 'Mi Perfil — Coffee Lakes'
  },
  {
    path: 'info/nosotros',
    loadComponent: () =>
      import('./features/info/nosotros/nosotros').then(m => m.NosotrosComponent),
    canActivate: [authGuard],
    title: 'Nosotros — Coffee Lakes'
  },
  {
    path: 'info/contacto',
    loadComponent: () =>
      import('./features/info/contacto/contacto').then(m => m.ContactoComponent),
    canActivate: [authGuard],
    title: 'Contacto — Coffee Lakes'
  },

  // ── Rutas de administrador ───────────────────────────────────────────────────
  {
    path: 'admin',
    loadComponent: () =>
      import('./features/admin/admin-dashboard/admin-dashboard').then(m => m.AdminDashboardComponent),
    canActivate: [adminGuard],
    title: 'Panel Admin — Coffee Lakes'
  },
  {
    path: 'admin/nuevo',
    loadComponent: () =>
      import('./features/admin/product-form/product-form').then(m => m.ProductFormComponent),
    canActivate: [adminGuard],
    title: 'Nuevo Producto — Coffee Lakes'
  },
  {
    path: 'admin/editar/:id',
    loadComponent: () =>
      import('./features/admin/product-form/product-form').then(m => m.ProductFormComponent),
    canActivate: [adminGuard],
    title: 'Editar Producto — Coffee Lakes'
  },

  // ── Ruta comodín: 404 ────────────────────────────────────────────────────────
  {
    // '**' captura cualquier ruta que no coincida con las anteriores.
    // 📚 IMPORTANTE: esta ruta SIEMPRE debe ir al FINAL.
    // Angular evalúa las rutas en orden; si pusiera ** al inicio, capturaría todo.
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found').then(m => m.NotFoundComponent),
    title: 'Página no encontrada — Coffee Lakes'
  }
];
