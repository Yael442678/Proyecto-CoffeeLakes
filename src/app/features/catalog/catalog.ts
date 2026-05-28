/**
 * catalog.ts — Catálogo público de productos de café.
 *
 * Esta es la página principal de Coffee Lakes: muestra todos los granos disponibles.
 * Es pública — cualquier visitante puede verla, sin necesitar cuenta.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 *
 * 1. `toSignal()` de `@angular/core/rxjs-interop`:
 *    Convierte un Observable a un Signal. Esto permite usar el valor en la plantilla
 *    directamente con {{ products() }} sin necesitar el pipe `async`.
 *    Angular maneja la suscripción y desuscripción automáticamente.
 *    Es la forma moderna de conectar Observables con la UI en Angular 17+.
 *
 * 2. ¿Por qué `initialValue: []`?
 *    Antes de que Firestore responda, el Observable no ha emitido nada.
 *    `initialValue: []` establece el valor inicial del Signal como array vacío,
 *    así el @for en la plantilla no falla con undefined.
 *
 * 3. El filtrado por término de búsqueda se hace con `computed()`:
 *    Crea un Signal derivado que se recalcula automáticamente cuando
 *    `products()` o `searchTerm()` cambian. Es reactivo "gratis".
 */
import { Component, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-catalog',
  imports: [
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
    FormsModule,
    ProductCardComponent,
    LoadingSpinnerComponent
  ],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css'
})
export class CatalogComponent {
  private productService = inject(ProductService);

  readonly products = toSignal(
    this.productService.getAvailable(),
    { initialValue: [] as Product[] }
  );

  searchTerm = signal('');

  readonly filteredProducts = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    return this.products().filter(p =>
      !term ||
      p.nombre.toLowerCase().includes(term) ||
      p.origen.toLowerCase().includes(term) ||
      p.perfilSabor?.some(s => s.toLowerCase().includes(term))
    );
  });

  readonly isLoading = computed(() => this.products() === undefined);

  clearFilters(): void {
    this.searchTerm.set('');
  }
}
