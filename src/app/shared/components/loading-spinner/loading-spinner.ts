/**
 * loading-spinner.ts — Componente reutilizable de indicador de carga.
 *
 * 📚 `@Input()` permite que el padre personalice el spinner:
 *   <app-loading-spinner message="Cargando productos..." />
 *
 * Sin parámetros usa valores por defecto.
 */
import { Component, Input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading-spinner',
  imports: [MatProgressSpinnerModule],
  template: `
    <div class="spinner-wrapper">
      <mat-spinner diameter="48" color="primary" />
      @if (message) {
        <p class="spinner-message">{{ message }}</p>
      }
    </div>
  `,
  styles: [`
    .spinner-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px;
      gap: 16px;
    }
    .spinner-message {
      color: var(--color-texto-secundario);
      font-size: 0.9rem;
      margin: 0;
    }
  `]
})
export class LoadingSpinnerComponent {
  // 📚 @Input() declara una propiedad que el componente padre puede pasar como atributo.
  @Input() message = '';
}
