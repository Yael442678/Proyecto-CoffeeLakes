/**
 * product.model.ts — Interface TypeScript para el modelo de Producto (grano de café).
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - Usamos `type` para Tueste porque es un tipo literal union (conjunto fijo de strings).
 *   Podría hacerse con `enum`, pero los `type` literales son más simples y no generan
 *   código JavaScript adicional.
 * - El campo `perfilSabor` es un array de strings porque un café puede tener múltiples
 *   notas de cata. En Firestore, los arrays de strings son un tipo nativo soportado.
 * - `id` es opcional en el input (cuando creas un producto no lo conoces aún;
 *   Firestore lo asigna), pero obligatorio en el output (cuando lo lees de Firestore).
 *
 * Colección en Firestore: `products/{auto-id}`
 */
import { Timestamp } from '@angular/fire/firestore';

/**
 * Tipo de tueste del café. Solo puede ser uno de estos tres valores.
 * En la UI se muestran como opciones del select de Angular Material.
 */
export type Tueste = 'claro' | 'medio' | 'oscuro';

/**
 * Interface principal del producto.
 * Se usa en toda la aplicación: catálogo, admin, formularios.
 */
export interface Product {
  id: string;                   // Auto-generado por Firestore; lo agregamos con idField
  nombre: string;               // Nombre del café (ej: "Niebla de Yirgacheffe")
  origen: string;               // País/región de origen (ej: "Etiopía, Sidama")
  descripcion: string;          // Notas de cata, historia del café
  tueste: Tueste;               // Nivel de tueste: claro, medio u oscuro
  perfilSabor: string[];        // Array de notas: ["cítrico", "floral", "chocolate"]
  precio: number;               // Precio en MXN por bolsa de 250g
  stock: number;                // Unidades disponibles
  imagenUrl: string;            // URL de la imagen en Firebase Storage (o Unsplash)
  disponible: boolean;          // Si aparece o no en el catálogo público
  createdAt: Timestamp;         // Cuándo se creó el documento en Firestore
  updatedAt: Timestamp;         // Última actualización del documento
}

/**
 * ProductInput: lo que el admin llena en el formulario.
 * No incluye id, createdAt ni updatedAt (los pone el servicio, no el usuario).
 *
 * 📚 Omit<T, K> es un tipo utilitario de TypeScript que crea un nuevo tipo
 * copiando T pero SIN las keys K. Muy útil para no repetir toda la interface.
 */
export type ProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

/**
 * Opciones de tueste para mostrar en el formulario select.
 */
export const TUESTE_OPTIONS: { value: Tueste; label: string }[] = [
  { value: 'claro',  label: 'Claro — Acidez brillante, sabores delicados' },
  { value: 'medio',  label: 'Medio — Balance entre acidez y cuerpo' },
  { value: 'oscuro', label: 'Oscuro — Cuerpo pleno, notas intensas' },
];
