/**
 * product-card.ts — Card de producto reutilizable.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - `@Input()` hace que `product` sea una propiedad configurable desde el padre.
 *   El padre (catálogo o admin) pasa el producto y este componente se encarga de mostrarlo.
 * - `@Output()` con `EventEmitter` permite que el card le notifique al padre
 *   cuando el usuario hace una acción (ver detalle, editar, eliminar).
 *   Es el patrón de comunicación "hijo → padre" en Angular.
 * - Separar la card en un componente evita duplicar código entre el catálogo y el admin.
 *   DRY: Don't Repeat Yourself.
 */
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { Product } from '../../../core/models/product.model';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-product-card',
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatBadgeModule,
    CurrencyPipe,
    TitleCasePipe
  ],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css'
})
export class ProductCardComponent {
  // 📚 `@Input() product!: Product` — el signo ! le dice a TypeScript que
  //    garantizamos que este Input siempre se proveerá (no será undefined).
  //    Es nuestra responsabilidad como desarrolladores no usarlo sin pasarlo.
  @Input() product!: Product;

  // ¿Mostrar botones de admin (editar/eliminar)?
  @Input() showAdminActions = false;

  // 📚 EventEmitter: el hijo emite eventos que el padre puede escuchar.
  //    <app-product-card (onDelete)="handleDelete($event)" />
  @Output() onDelete = new EventEmitter<string>(); // emite el ID del producto
  @Output() onEdit = new EventEmitter<string>();   // emite el ID del producto

  /** Convierte el tueste a un emoji/ícono visual para la UI */
  get tuesteIcon(): string {
    const icons: Record<string, string> = {
      claro: '☀️',
      medio: '🌤️',
      oscuro: '🌑'
    };
    return icons[this.product.tueste] ?? '☕';
  }

  /** Clase CSS según el nivel de tueste */
  get tuesteBadgeClass(): string {
    return `tueste-${this.product.tueste}`;
  }

  emitDelete(): void {
    this.onDelete.emit(this.product.id);
  }

  emitEdit(): void {
    this.onEdit.emit(this.product.id);
  }
}
