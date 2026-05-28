/**
 * user.model.ts — Interface TypeScript para el modelo de Usuario.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - Una `interface` en TypeScript define la forma (shape) de un objeto.
 *   Es como un contrato: "cualquier objeto de tipo User DEBE tener estos campos".
 * - Las interfaces solo existen en tiempo de compilación; desaparecen en el JS final.
 *   Son una herramienta de TypeScript para prevenir errores, no generan código.
 * - Usamos interfaces para los modelos de Firestore porque Firestore devuelve
 *   objetos genéricos y necesitamos decirle a TypeScript cuál es la estructura exacta.
 *
 * Colección en Firestore: `users/{uid}`
 * El documento de cada usuario se guarda con su UID de Firebase Auth como ID.
 */
import { Timestamp } from '@angular/fire/firestore';

export interface User {
  uid: string;                    // UID generado por Firebase Auth al registrarse
  email: string;                  // Correo electrónico del usuario
  nombreCompleto: string;         // Nombre completo ingresado en el registro
  role: 'admin' | 'user';         // 📚 Union type: solo puede ser uno de estos dos valores
  createdAt: Timestamp;           // Timestamp de Firestore (como Date pero para Firestore)
}

/**
 * UserProfile: versión simplificada para mostrar en UI (sin campos sensibles).
 * Útil cuando solo necesitas mostrar el nombre y rol sin toda la data.
 */
export interface UserProfile {
  uid: string;
  email: string;
  nombreCompleto: string;
  role: 'admin' | 'user';
}
