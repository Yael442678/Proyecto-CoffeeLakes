/**
 * navbar.ts — Barra de navegación principal de Coffee Lakes.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - Este componente usa `inject(AuthService)` para acceder al estado del usuario.
 *   Como AuthService es `providedIn: 'root'`, la misma instancia que tiene el estado
 *   actualizado es la que usamos aquí. No hay sincronización manual necesaria.
 * - Los links del navbar cambian REACTIVAMENTE según el rol del usuario gracias a signals.
 *   Usamos `@if` (nueva sintaxis de Angular 17+) en la plantilla para mostrar/ocultar.
 * - `routerLink` es la directiva de Angular Router para navegar entre páginas SPA.
 *   Evita la recarga completa de la página (que haría un <a href="..."> normal).
 * - `routerLinkActive="active"` agrega la clase CSS "active" automáticamente cuando
 *   la ruta actual coincide con el link.
 */
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  // Inyectamos el servicio de autenticación para saber quién está logueado.
  protected auth = inject(AuthService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  /**
   * logout: cierra la sesión y redirige al login.
   * Async porque AuthService.logout() es una promesa (operación de red a Firebase).
   */
  async logout(): Promise<void> {
    try {
      await this.auth.logout();
      this.notifications.success('¡Hasta pronto! Sesión cerrada.');
      this.router.navigate(['/login']);
    } catch {
      this.notifications.error('Error al cerrar sesión. Intenta de nuevo.');
    }
  }
}
