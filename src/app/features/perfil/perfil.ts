/**
 * perfil.ts — Página de perfil del usuario autenticado.
 *
 * 📚 Usa AuthService para leer el usuario actual mediante su signal.
 *    Como currentUser es un signal, los datos siempre están actualizados
 *    sin necesidad de hacer una petición adicional a Firestore.
 */
import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-perfil',
  imports: [
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    RouterLink
  ],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css'
})
export class PerfilComponent {
  // 📚 `protected` permite acceder a la propiedad desde la plantilla del componente
  //    pero no desde componentes externos. Más seguro que `public`.
  protected auth = inject(AuthService);
}
