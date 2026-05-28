/**
 * register.ts — Página de registro de nuevos usuarios.
 *
 * 📚 IMPORTANTE PARA DEFENDER — Esta página tiene las validaciones más complejas:
 *
 * 1. VALIDACIONES DE CONTRASEÑA:
 *    - Mínimo 8, máximo 20 caracteres → minLength, maxLength
 *    - Solo letras, dígitos y guion bajo → pattern con regex
 *    - Al menos una mayúscula → pattern con regex (o custom validator)
 *    - Al menos un dígito → pattern con regex (o custom validator)
 *    Usamos `Validators.pattern()` con expresiones regulares.
 *
 * 2. CUSTOM VALIDATOR A NIVEL FORMGROUP (`passwordMatchValidator`):
 *    La confirmación de contraseña requiere comparar DOS campos.
 *    Un validador a nivel de FormControl solo conoce su propio valor.
 *    Un validador a nivel de FormGroup conoce TODOS los controles.
 *    Por eso `passwordMatchValidator` se aplica al FormGroup, no al FormControl.
 *
 * 3. ¿Qué es ValidatorFn?
 *    Es el tipo de una función validadora en Angular Reactive Forms.
 *    Recibe un `AbstractControl` (puede ser FormControl o FormGroup) y devuelve:
 *    - null → el control es VÁLIDO
 *    - { [key: string]: any } → el control es INVÁLIDO (el objeto describe el error)
 *
 * 4. Los errores del FormGroup aparecen en el FormGroup mismo (group.errors),
 *    no en los FormControls individuales. Por eso los verificamos en la plantilla
 *    con `registerForm.hasError('passwordMismatch')`.
 */
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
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

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOM VALIDATORS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * passwordMatchValidator — Validador que verifica que password === confirmPassword.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * Este validador se aplica al FORMGROUP (no al FormControl de confirmPassword) porque
 * necesita acceder a DOS controles al mismo tiempo: 'password' y 'confirmPassword'.
 * Un validador de FormControl solo puede ver su propio valor.
 *
 * - Recibe: el FormGroup completo (como AbstractControl)
 * - Devuelve: null si coinciden, { passwordMismatch: true } si no coinciden
 *
 * Los errores del FormGroup se leen con: form.hasError('passwordMismatch')
 * Y en la plantilla: registerForm.hasError('passwordMismatch') && confirmPassword.touched
 */
export const passwordMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  // null = válido; objeto = inválido
  return password === confirm ? null : { passwordMismatch: true };
};

/**
 * hasUppercase — Validador personalizado: verifica al menos una letra mayúscula.
 * Se aplica al FormControl de password.
 */
const hasUppercase: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  return /[A-Z]/.test(control.value) ? null : { noUppercase: true };
};

/**
 * hasDigit — Validador personalizado: verifica al menos un dígito.
 */
const hasDigit: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  return /[0-9]/.test(control.value) ? null : { noDigit: true };
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-register',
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
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notifications = inject(NotificationService);
  private router = inject(Router);

  isLoading = signal(false);
  showPassword = signal(false);
  showConfirm = signal(false);

  /**
   * registerForm: FormGroup con todos los campos del registro.
   *
   * 📚 El segundo argumento de fb.group() es la configuración del grupo.
   * `validators` a nivel de grupo se ejecutan cuando CUALQUIER control cambia.
   * Usamos `passwordMatchValidator` aquí para comparar ambas contraseñas.
   */
  registerForm: FormGroup = this.fb.group(
    {
      nombreCompleto: [
        '',
        [Validators.required, Validators.minLength(2), Validators.maxLength(60)]
      ],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),   // mínimo 8 caracteres
          Validators.maxLength(20),  // máximo 20 caracteres
          // 📚 Validators.pattern() acepta una regex o un string de regex.
          //    Esta regex permite: letras (a-z A-Z), dígitos (0-9) y guion bajo (_)
          //    El ^ al inicio y $ al final significan "TODA la cadena debe cumplir esto".
          Validators.pattern(/^[a-zA-Z0-9_]+$/),
          hasUppercase,  // al menos una mayúscula
          hasDigit       // al menos un dígito
        ]
      ],
      confirmPassword: ['', [Validators.required]]
    },
    {
      // 📚 Este es el validador a nivel de FormGroup (no de FormControl).
      //    Se ejecuta después de que los validadores individuales pasen.
      validators: [passwordMatchValidator]
    }
  );

  /** Getters — acceso limpio a los controles en la plantilla */
  get nombreCompleto() { return this.registerForm.get('nombreCompleto')!; }
  get email()          { return this.registerForm.get('email')!; }
  get password()       { return this.registerForm.get('password')!; }
  get confirmPassword(){ return this.registerForm.get('confirmPassword')!; }

  async onSubmit(): Promise<void> {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    try {
      await this.authService.register(
        this.email.value.trim(),
        this.password.value,
        this.nombreCompleto.value.trim()
      );
      this.notifications.success('¡Cuenta creada exitosamente! Bienvenido a Coffee Lakes.');
      this.router.navigate(['/']);
    } catch (error: any) {
      this.notifications.error(this.getFirebaseErrorMessage(error.code));
    } finally {
      this.isLoading.set(false);
    }
  }

  async loginWithGoogle(): Promise<void> {
    this.isLoading.set(true);
    try {
      await this.authService.loginWithGoogle();
      this.notifications.success('¡Bienvenido con Google!');
      this.router.navigate(['/']);
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        this.notifications.error('Error al conectar con Google. Intenta de nuevo.');
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  private getFirebaseErrorMessage(code: string): string {
    const messages: Record<string, string> = {
      'auth/email-already-in-use': 'Ya existe una cuenta con este correo. ¿Olvidaste tu contraseña?',
      'auth/invalid-email': 'El formato del correo no es válido.',
      'auth/weak-password': 'La contraseña es demasiado débil.',
      'auth/network-request-failed': 'Error de conexión. Revisa tu internet.'
    };
    return messages[code] ?? 'Error al crear la cuenta. Intenta de nuevo.';
  }
}
