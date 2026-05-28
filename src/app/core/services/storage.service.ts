/**
 * storage.service.ts — Servicio para subir imágenes a Firebase Storage.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - Firebase Storage es un servicio de almacenamiento de archivos binarios
 *   (imágenes, videos, PDFs, etc.). Es diferente de Firestore (que guarda documentos JSON).
 * - La URL pública que devuelve `getDownloadURL()` es la que guardamos en el campo
 *   `imagenUrl` del producto en Firestore. Solo guardamos la URL, no el archivo.
 * - Los archivos se organizan en "paths" dentro de Storage: products/{productId}/{filename}
 *
 * Flujo para subir una imagen:
 *   1. Usuario selecciona imagen con <input type="file">
 *   2. Llamamos uploadProductImage() con el File y el ID del producto
 *   3. Firebase Storage guarda el archivo y devuelve una URL pública
 *   4. Guardamos esa URL en el documento del producto en Firestore
 */
import { Injectable, inject } from '@angular/core';
import {
  Storage,
  ref,
  uploadBytes,
  getDownloadURL
} from '@angular/fire/storage';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private storage = inject(Storage);

  /**
   * uploadProductImage: sube una imagen a Firebase Storage y retorna su URL pública.
   *
   * @param file - El objeto File del input[type=file]
   * @param productId - ID del producto (para organizar las imágenes por producto)
   * @returns La URL pública de la imagen en Firebase Storage
   *
   * 📚 El path en Storage: `products/abc123/imagen.jpg`
   *    - `products/` es la carpeta raíz de imágenes de productos
   *    - `{productId}/` es una subcarpeta por producto (para organizar)
   *    - `{timestamp}-{filename}` evita colisiones de nombre si suben varias veces
   */
  async uploadProductImage(file: File, productId: string): Promise<string> {
    // Generamos un nombre único para evitar sobreescribir imágenes anteriores.
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name.replace(/\s+/g, '_')}`;

    // Creamos la referencia al path en Storage (no sube nada todavía, solo apunta).
    const storageRef = ref(this.storage, `products/${productId}/${fileName}`);

    // uploadBytes sube el archivo y devuelve una promesa con el resultado.
    const snapshot = await uploadBytes(storageRef, file);

    // getDownloadURL obtiene la URL pública accesible desde cualquier browser.
    const url = await getDownloadURL(snapshot.ref);
    return url;
  }

  /**
   * uploadTempImage: sube imagen antes de tener el ID del producto (para crear).
   * Usa 'temp' como folder temporal; después de crear el producto se puede reorganizar.
   *
   * En este proyecto por simplicidad dejamos el archivo en 'temp/'.
   * La URL se guarda en el producto de todas formas.
   */
  async uploadTempImage(file: File): Promise<string> {
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name.replace(/\s+/g, '_')}`;
    const storageRef = ref(this.storage, `products/temp/${fileName}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  }
}
