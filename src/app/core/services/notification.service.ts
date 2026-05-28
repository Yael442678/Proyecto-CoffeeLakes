/**
 * notification.service.ts — Wrapper sobre MatSnackBar para notificaciones.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - La profesora pide que NO usemos alert() nativo del browser.
 *   MatSnackBar es el componente de Angular Material para mensajes no intrusivos.
 *   Aparece en la parte inferior de la pantalla por unos segundos y desaparece.
 * - Al crear un servicio wrapper, centralizamos la configuración de los snackbars
 *   (duración, posición, estilos). Si mañana quiero cambiar la duración de todos
 *   los mensajes de error, solo lo cambio aquí, no en 20 componentes diferentes.
 * - Este patrón se llama "Facade" o "Wrapper": simplifica una API compleja
 *   (MatSnackBar tiene muchas opciones) en métodos simples (success, error, info).
 */
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  // 📚 inject() en lugar de constructor injection — mismo resultado, menos boilerplate.
  private snackBar = inject(MatSnackBar);

  /**
   * success: muestra un mensaje de éxito en verde musgo.
   * @param message - Texto a mostrar
   * @param duration - Milisegundos antes de desaparecer (default: 3000ms)
   */
  success(message: string, duration = 3000): void {
    this.snackBar.open(message, 'Cerrar', {
      duration,
      panelClass: ['snack-success'], // Clase CSS definida en styles.css
      horizontalPosition: 'right',
      verticalPosition: 'bottom'
    });
  }

  /**
   * error: muestra un mensaje de error en terracota.
   * Los errores duran un poco más para que el usuario tenga tiempo de leerlos.
   */
  error(message: string, duration = 4500): void {
    this.snackBar.open(message, 'Cerrar', {
      duration,
      panelClass: ['snack-error'],
      horizontalPosition: 'right',
      verticalPosition: 'bottom'
    });
  }

  /**
   * info: muestra un mensaje informativo neutro.
   */
  info(message: string, duration = 3000): void {
    this.snackBar.open(message, 'Cerrar', {
      duration,
      panelClass: ['snack-info'],
      horizontalPosition: 'right',
      verticalPosition: 'bottom'
    });
  }
}
