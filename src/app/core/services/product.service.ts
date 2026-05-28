/**
 * product.service.ts — CRUD completo de productos de café con Firestore.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 *
 * 1. ¿Por qué Firestore y no Realtime Database?
 *    - Firestore tiene un modelo de datos en documentos y colecciones (como MongoDB).
 *    - Permite consultas más potentes: filtros compuestos, ordenamientos combinados.
 *    - Es el recomendado por Firebase para nuevos proyectos desde 2019.
 *    - Realtime DB es mejor para casos de BAJA LATENCIA EXTREMA (chats en tiempo real,
 *      juegos multijugador), que no es nuestro caso (una tienda de café).
 *
 * 2. `collectionData(ref, { idField: 'id' })`: función de AngularFire que devuelve
 *    un Observable<Product[]> que emite cada vez que la colección cambia en Firestore.
 *    El parámetro `idField: 'id'` le dice a AngularFire que ponga el ID del documento
 *    en el campo 'id' del objeto (porque Firestore no lo incluye automáticamente).
 *
 * 3. `docData(ref, { idField: 'id' })`: igual pero para un solo documento.
 *    Retorna Observable<Product | undefined> (undefined si el documento no existe).
 *
 * 4. Las funciones de escritura (addDoc, updateDoc, deleteDoc) son PROMESAS (async/await),
 *    no Observables. Se llaman una vez y terminan. Los Observables son para la lectura
 *    reactiva (se mantienen "vivos" y notifican cambios).
 */
import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  docData,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  where,
  orderBy
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Product, ProductInput } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private firestore = inject(Firestore);

  // Referencia a la colección "products" en Firestore.
  // 📚 `collection(firestore, 'products')` es la API modular de Firebase v9+.
  //    En la API v8 antigua sería: this.firestore.collection('products').
  private productsRef = collection(this.firestore, 'products');

  /**
   * getAll: retorna todos los productos, ordenados por fecha de creación descendente.
   * El Observable se mantiene activo y emite nuevos valores cuando Firestore cambia.
   *
   * 📚 En la plantilla, puedes usar el pipe async para suscribirte automáticamente:
   *   <div *ngFor="let p of products$ | async">{{ p.nombre }}</div>
   * O convertirlo a Signal con toSignal() para leerlo sin async pipe.
   */
  getAll(): Observable<Product[]> {
    // Ordenamos por createdAt descendente para mostrar los más nuevos primero.
    const q = query(this.productsRef, orderBy('createdAt', 'desc'));
    return collectionData(q, { idField: 'id' }) as Observable<Product[]>;
  }

  /**
   * getAvailable: retorna solo productos disponibles (disponible === true).
   * Para el catálogo público, que no muestra productos agotados o pausados.
   */
  getAvailable(): Observable<Product[]> {
    const q = query(
      this.productsRef,
      where('disponible', '==', true),
      orderBy('createdAt', 'desc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<Product[]>;
  }

  /**
   * getById: retorna un Observable con los datos de UN producto específico.
   * Si el documento no existe, emite undefined.
   *
   * @param id - ID del documento en Firestore (auto-generado por addDoc).
   */
  getById(id: string): Observable<Product | undefined> {
    const docRef = doc(this.firestore, 'products', id);
    return docData(docRef, { idField: 'id' }) as Observable<Product | undefined>;
  }

  /**
   * create: agrega un nuevo producto a Firestore.
   * Firestore genera automáticamente el ID del documento.
   * Retorna la promesa con el DocumentReference (que contiene el nuevo ID).
   *
   * @param product - Datos del producto SIN id, createdAt ni updatedAt.
   */
  async create(product: ProductInput): Promise<string> {
    // addDoc genera un ID único automáticamente (no necesitamos hacerlo manualmente).
    const docRef = await addDoc(this.productsRef, {
      ...product,
      // 📚 serverTimestamp(): le dice a Firestore que use el timestamp del servidor,
      //    no el reloj del cliente. Importante para consistencia en tiempo real.
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id; // Retornamos el ID para poder redirigir al detalle si se necesita.
  }

  /**
   * update: actualiza campos específicos de un producto existente.
   * No reemplaza el documento completo, solo los campos que le pasamos.
   *
   * 📚 updateDoc (Partial update) vs setDoc (full replace):
   *   - updateDoc: actualiza SOLO los campos que le pasas (merge implícito).
   *   - setDoc: REEMPLAZA el documento completo (borra campos que no incluyas).
   *   Aquí usamos updateDoc para no perder createdAt accidentalmente.
   *
   * @param id - ID del documento a actualizar.
   * @param product - Campos a actualizar (no necesitas pasarlos todos).
   */
  async update(id: string, product: Partial<ProductInput>): Promise<void> {
    const docRef = doc(this.firestore, 'products', id);
    await updateDoc(docRef, {
      ...product,
      updatedAt: serverTimestamp() // Siempre actualizamos el timestamp de modificación.
    });
  }

  /**
   * delete: elimina el documento del producto de Firestore.
   * NOTA: No elimina la imagen de Storage automáticamente. El admin debe hacerlo
   * manualmente o hay que agregar esa lógica en el StorageService.
   *
   * @param id - ID del documento a eliminar.
   */
  async delete(id: string): Promise<void> {
    const docRef = doc(this.firestore, 'products', id);
    await deleteDoc(docRef);
  }
}
