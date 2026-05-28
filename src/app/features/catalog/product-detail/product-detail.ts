/**
 * product-detail.ts — Página de detalle de un producto de café.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 *
 * 1. `ActivatedRoute`: servicio de Angular que da acceso a los parámetros de la URL.
 *    En la ruta `/producto/:id`, el `:id` es un parámetro de ruta.
 *    Se lee con `this.route.snapshot.paramMap.get('id')`.
 *    O de forma reactiva con `this.route.paramMap.pipe(map(p => p.get('id')))`.
 *
 * 2. `toSignal()` con el resultado de `getById()`: como `getById()` retorna un Observable
 *    que emite el producto cuando llega de Firestore, lo convertimos a Signal para
 *    leerlo fácilmente en la plantilla sin async pipe.
 *
 * 3. `map()` y `switchMap()` de RxJS se usan para transformar y encadenar Observables.
 *    switchMap cancela la petición anterior si la ruta cambia (navegación entre detalles).
 */
import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap, map } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-product-detail',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    CurrencyPipe,
    TitleCasePipe,
    LoadingSpinnerComponent
  ],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetailComponent {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private router = inject(Router);

  /**
   * product: Signal con el producto de la ruta actual.
   *
   * Flujo:
   * 1. `route.paramMap` emite cada vez que los parámetros de la URL cambian.
   * 2. `switchMap` toma el id y llama a `getById()`, cancelando la petición anterior.
   * 3. `toSignal()` convierte el Observable resultante a un Signal.
   */
  readonly product = toSignal(
    this.route.paramMap.pipe(
      map(params => params.get('id') ?? ''),
      switchMap(id => this.productService.getById(id))
    )
  );

  readonly isLoading = computed(() => this.product() === undefined);

  get tuesteIcon(): string {
    const icons: Record<string, string> = { claro: '☀️', medio: '🌤️', oscuro: '🌑' };
    return icons[this.product()?.tueste ?? ''] ?? '☕';
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}
