/**
 * login.ts — Página de inicio de sesión de Coffee Lakes.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 *
 * 1. REACTIVE FORMS: Usamos FormGroup + FormControl + Validators de Angular.
 *    La alternativa son Template-Driven Forms (con ngModel), pero la profesora
 *    pide Reactive Forms porque ofrecen:
 *    - Validaciones declarativas y testeable
 *    - Estado del formulario en el componente TypeScript (no en el template)
 *    - Mejor manejo de formularios complejos
 *
 * 2. `FormBuilder` es una clase helper que simplifica la creación de FormGroups.
 *    En lugar de `new FormGroup({ email: new FormControl('') })`,
 *    escribimos `fb.group({ email: [''] })` — más conciso.
 *
 * 3. `Validators.required` y `Validators.email` son validadores BUILT-IN de Angular.
 *    Los validadores son funciones que reciben un AbstractControl y devuelven
 *    null (válido) o un objeto de error { [key]: any } (inválido).
 *
 * 4. El estado `isLoading` (signal) deshabilita el botón mientras esperamos
 *    la respuesta de Firebase. Evita doble envío del formulario.
 */
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  // Signal para controlar el estado de carga del botón.
  isLoading = signal(false);

  // Signal para mostrar/ocultar la contraseña (ícono de ojo).
  showPassword = signal(false);

  /**
   * loginForm: el FormGroup principal del formulario.
   *
   * 📚 fb.group() crea un FormGroup con los controles especificados.
   *    Cada control puede tener validadores:
   *    ['valor_inicial', [Validator1, Validator2, ...]]
   */
  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  /** Getters para acceder a los controles desde la plantilla de forma limpia. */
  get email() { return this.loginForm.get('email')!; }
  get password() { return this.loginForm.get('password')!; }

  /**
   * onSubmit: maneja el envío del formulario de login.
   *
   * 📚 `loginForm.invalid`: propiedad de FormGroup que es true si CUALQUIER
   *    control tiene un error de validación. Esto previene el envío de datos incorrectos.
   */
  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      // Marcar todos los controles como "touched" para que aparezcan los errores.
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    try {
      await this.authService.login(
        this.email.value.trim(),
        this.password.value
      );
      this.notifications.success('¡Bienvenido a Coffee Lakes!');
      // Redirigir al catálogo después del login exitoso.
      this.router.navigate(['/']);
    } catch (error: any) {
      // 📚 Firebase lanza errores con códigos específicos como 'auth/wrong-password'.
      //    Los convertimos a mensajes amigables en español.
      this.notifications.error(this.getFirebaseErrorMessage(error.code));
    } finally {
      // `finally` se ejecuta SIEMPRE, tanto si hubo error como si no.
      // Así el botón siempre se rehabilita.
      this.isLoading.set(false);
    }
  }

  /**
   * loginWithGoogle: autenticación federada con Google.
   */
  async loginWithGoogle(): Promise<void> {
    this.isLoading.set(true);
    try {
      await this.authService.loginWithGoogle();
      this.notifications.success('¡Bienvenido con Google!');
      this.router.navigate(['/']);
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        this.notifications.error('Error al iniciar sesión con Google. Intenta de nuevo.');
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  /** Convierte códigos de error de Firebase a mensajes legibles en español. */
  private getFirebaseErrorMessage(code: string): string {
    const messages: Record<string, string> = {
      'auth/user-not-found': 'No existe una cuenta con ese correo.',
      'auth/wrong-password': 'Contraseña incorrecta. Verifica e intenta de nuevo.',
      'auth/invalid-credential': 'Correo o contraseña incorrectos.',
      'auth/too-many-requests': 'Demasiados intentos fallidos. Espera un momento.',
      'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
      'auth/network-request-failed': 'Error de conexión. Revisa tu internet.'
    };
    return messages[code] ?? 'Error al iniciar sesión. Intenta de nuevo.';
  }
}
