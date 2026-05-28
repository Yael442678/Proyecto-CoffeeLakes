/**
 * auth.service.ts — Servicio de Autenticación con Firebase Auth.
 *
 * Este servicio es el "cerebro" de la autenticación en toda la app.
 * Gestiona: login, registro, login con Google, logout, y el estado del usuario actual.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 *
 * 1. `@Injectable({ providedIn: 'root' })`: registra este servicio en el inyector RAÍZ.
 *    Significa que solo existe UNA instancia del servicio en toda la app (Singleton).
 *    Cualquier componente que haga `inject(AuthService)` obtiene la misma instancia.
 *    Si usáramos `providedIn: 'any'`, habría múltiples instancias (no lo queremos aquí).
 *
 * 2. `inject()` es la función moderna de Angular 14+ para inyección de dependencias.
 *    Reemplaza el viejo patrón de constructor: `constructor(private auth: Auth)`.
 *    Solo funciona en el contexto de "injection" (dentro de constructores, inicializadores
 *    de campos, o funciones de factory). No funciona en métodos arbitrarios.
 *
 * 3. `signal<User | null>(null)`: un Signal es una caja reactiva que notifica a los
 *    consumidores cuando su valor cambia. Es similar a useState de React, pero integrado
 *    en Angular y sin necesidad de hooks.
 *    - Para LEER: `authService.currentUser()` (se llama como función)
 *    - Para ESCRIBIR: `this.currentUser.set(nuevoValor)` (solo dentro del servicio)
 *
 * 4. `authState(this.auth)`: función de AngularFire que devuelve un Observable<User | null>.
 *    Emite el usuario actual cada vez que cambia el estado de Auth en Firebase.
 *    Es la fuente de verdad del estado de autenticación.
 *
 * 5. Firebase Auth maneja las contraseñas con bcrypt equivalente.
 *    NO escribimos hashing manual. Firebase lo hace automáticamente.
 *    Las contraseñas NUNCA se guardan en Firestore, solo en Firebase Auth.
 */
import { Injectable, inject, signal, computed } from '@angular/core';
import {
  Auth,
  authState,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  User as FirebaseUser
} from '@angular/fire/auth';
import {
  Firestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from '@angular/fire/firestore';
import { User } from '../models/user.model';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap, of } from 'rxjs';
import { map } from 'rxjs/operators';

// Email del admin definido aquí para fácil mantenimiento.
const ADMIN_EMAIL = 'yaeldaa17@gmail.com';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // 📚 inject() en vez de constructor injection. Más conciso y funciona igual.
  private auth = inject(Auth);
  private firestore = inject(Firestore);

  /**
   * currentUser: Signal que contiene el perfil completo del usuario logueado
   * (leído de Firestore), o null si no hay sesión.
   *
   * 📚 ¿Por qué Signal y no Observable?
   * - Los Signals son síncronos y se leen directamente en la plantilla: {{ user() }}
   * - Los Observables son asíncronos y requieren el pipe `async` en la plantilla.
   * - Para el estado global del usuario, Signal es más conveniente porque
   *   muchos componentes lo leen de forma reactiva sin suscribirse manualmente.
   */
  currentUser = signal<User | null>(null);

  /**
   * isLoading: true mientras Firebase está restaurando la sesión del localStorage.
   * Evita que los guards redirijdan al usuario antes de saber si está autenticado.
   */
  isLoading = signal<boolean>(true);

  /**
   * authState$: Observable del estado de autenticación de Firebase.
   * Emite FirebaseUser cuando hay sesión, o null cuando no la hay.
   * Lo exponemos para usarlo en los guards (retornar Observable es válido en guards).
   */
  readonly authState$ = authState(this.auth);

  /**
   * isAdmin: computed signal. Se recalcula automáticamente cuando currentUser cambia.
   *
   * 📚 `computed()` es como un getter reactivo: su valor depende de otros signals.
   * Si currentUser() cambia, isAdmin() también se actualiza automáticamente,
   * y cualquier componente que lo use en la plantilla se re-renderiza.
   */
  readonly isAdmin = computed(() => this.currentUser()?.role === 'admin');

  constructor() {
    // 📚 onAuthStateChanged (vía authState observable) se ejecuta automáticamente
    // cuando Firebase restaura la sesión desde localStorage al cargar la app,
    // y también cuando el usuario hace login o logout.
    this.authState$.pipe(
      // switchMap: cancela la petición anterior si llega un nuevo valor.
      // Si el usuario hace logout mientras se carga el perfil, cancela la carga.
      switchMap((firebaseUser: FirebaseUser | null) => {
        if (!firebaseUser) {
          // No hay sesión: retornamos null directamente.
          return of(null);
        }
        // Hay sesión: buscamos el perfil en Firestore.
        return this.loadUserProfile(firebaseUser.uid);
      })
    ).subscribe((user) => {
      this.currentUser.set(user);
      this.isLoading.set(false);
    });
  }

  /**
   * loadUserProfile: carga el documento del usuario desde Firestore.
   * Retorna un Observable que emite el User o null.
   *
   * 📚 Usamos `of()` de RxJS para convertir promesas a Observables dentro de switchMap.
   */
  private async loadUserProfile(uid: string): Promise<User | null> {
    const userRef = doc(this.firestore, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as User;
    }
    return null;
  }

  /**
   * login: autentica con email y contraseña usando Firebase Auth.
   *
   * 📚 Las contraseñas las maneja Firebase completamente.
   *    Nunca llegan a nuestro código en texto plano; Firebase las hashea
   *    con bcrypt y las guarda en sus servidores seguros.
   *
   * @throws FirebaseError si las credenciales son incorrectas o el usuario no existe.
   */
  async login(email: string, password: string): Promise<void> {
    const credential = await signInWithEmailAndPassword(this.auth, email, password);
    // Después del login, authState$ emite automáticamente y actualiza currentUser.
    // console.log para debug: console.log('Login exitoso:', credential.user.uid);
  }

  /**
   * register: crea un nuevo usuario en Firebase Auth y guarda su perfil en Firestore.
   *
   * 📚 IMPORTANTE PARA DEFENDER:
   * Hay DOS operaciones aquí en secuencia:
   * 1. createUserWithEmailAndPassword → crea la cuenta en Firebase Auth (con contraseña hasheada)
   * 2. setDoc → crea el documento del perfil en Firestore (sin contraseña, solo metadatos)
   *
   * El rol se asigna automáticamente: si el email es el del admin, le damos 'admin'.
   * Esto es solo una medida de conveniencia; en producción real, el rol se asignaría
   * desde un backend seguro con Cloud Functions.
   */
  async register(email: string, password: string, nombreCompleto: string): Promise<void> {
    const credential = await createUserWithEmailAndPassword(this.auth, email, password);
    const uid = credential.user.uid;

    // 📚 IMPORTANTE PARA DEFENDER:
    // El rol 'admin' se asigna si el email coincide con el admin predefinido.
    // En una app real y segura, esto se haría en un Cloud Function (backend),
    // no en el cliente, para evitar que alguien manipule el código.
    const role: 'admin' | 'user' = email === ADMIN_EMAIL ? 'admin' : 'user';

    // Guardamos el perfil en Firestore. serverTimestamp() genera el timestamp
    // en el servidor de Firestore (no en el reloj del cliente, que podría estar mal).
    const userDoc: Omit<User, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
      uid,
      email,
      nombreCompleto,
      role,
      createdAt: serverTimestamp() as any
    };

    // setDoc crea o REEMPLAZA el documento. El ID del documento es el UID del usuario.
    await setDoc(doc(this.firestore, 'users', uid), userDoc);
  }

  /**
   * loginWithGoogle: autenticación federada con Google.
   *
   * 📚 IMPORTANTE PARA DEFENDER:
   * `signInWithPopup` abre una ventana emergente de Google donde el usuario
   * selecciona su cuenta. Google devuelve un token de OAuth que Firebase valida.
   * Nosotros nunca vemos la contraseña de Google del usuario.
   *
   * Después del login con Google, verificamos si ya existe el perfil en Firestore.
   * Si no existe (primer login), lo creamos. Si ya existe, no lo sobreescribimos.
   */
  async loginWithGoogle(): Promise<void> {
    const provider = new GoogleAuthProvider();
    const credential = await signInWithPopup(this.auth, provider);
    const firebaseUser = credential.user;

    // Verificar si ya tiene perfil en Firestore
    const userRef = doc(this.firestore, 'users', firebaseUser.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      // Primer login con Google: crear perfil
      const role: 'admin' | 'user' = firebaseUser.email === ADMIN_EMAIL ? 'admin' : 'user';
      await setDoc(userRef, {
        uid: firebaseUser.uid,
        email: firebaseUser.email ?? '',
        nombreCompleto: firebaseUser.displayName ?? '',
        role,
        createdAt: serverTimestamp()
      });
    }
    // authState$ detectará el cambio y actualizará currentUser automáticamente.
  }

  /**
   * logout: cierra la sesión del usuario.
   * Firebase limpia el token del localStorage automáticamente.
   * authState$ emite null, lo que actualiza currentUser a null.
   */
  async logout(): Promise<void> {
    await signOut(this.auth);
    // currentUser se pone a null automáticamente vía la suscripción en constructor.
  }
}
