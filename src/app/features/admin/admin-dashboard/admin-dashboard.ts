/**
 * admin-dashboard.ts — Panel de administración del CRUD de productos.
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 *
 * 1. MatDialog: para confirmar eliminaciones, abrimos un diálogo modal.
 *    La profesora pide NO usar `confirm()` nativo. MatDialog es la alternativa correcta.
 *    Flujo: admin click Eliminar → diálogo modal abre → admin confirma → se borra en Firestore.
 *
 * 2. afterClosed(): retorna un Observable que emite el valor con el que cerró el dialog.
 *    Si el usuario cerró con "Sí", el valor es `true`. Si cerró con "No" o la X, es falsy.
 *
 * 3. Usamos `take(1)` en la suscripción de afterClosed() para que Angular cierre
 *    la suscripción automáticamente después del primer valor.
 *
 * 4. MatTable: componente de Angular Material para tablas de datos estructurados.
 *    `displayedColumns` es el array de columnas que se van a mostrar.
 *    `MatTableDataSource` gestiona los datos y puede hacer sorting y paginación.
 */
import { Component, inject, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { take } from 'rxjs/operators';
import { ProductService } from '../../../core/services/product.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-dashboard',
  imports: [
    RouterLink,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatBadgeModule,
    MatTooltipModule,
    CurrencyPipe,
    TitleCasePipe,
    LoadingSpinnerComponent
  ],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboardComponent {
  private productService = inject(ProductService);
  private notifications = inject(NotificationService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  // Cargamos TODOS los productos (no solo disponibles) para el admin.
  readonly products = toSignal(
    this.productService.getAll(),
    { initialValue: [] as Product[] }
  );

  readonly isLoading = computed(() => this.products() === undefined);

  // Columnas de la tabla.
  // 📚 `displayedColumns` determina qué columnas aparecen y en qué orden en mat-table.
  displayedColumns: string[] = ['imagen', 'nombre', 'origen', 'tueste', 'precio', 'stock', 'disponible', 'acciones'];

  // Stats computadas para las tarjetas del dashboard.
  readonly totalProductos = computed(() => this.products().length);
  readonly productosActivos = computed(() => this.products().filter(p => p.disponible).length);
  readonly valorInventario = computed(() =>
    this.products().reduce((sum, p) => sum + (p.precio * p.stock), 0)
  );

  /**
   * deleteProduct: elimina un producto después de confirmar con el usuario.
   *
   * 📚 El flujo completo:
   * 1. Abrimos el ConfirmDialogComponent con MatDialog.
   * 2. Esperamos que el usuario cierre el dialog (afterClosed()).
   * 3. Si confirmó (result === true), llamamos al servicio para borrar.
   * 4. Mostramos notificación de éxito o error.
   */
  deleteProduct(product: Product): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: `¿Eliminar "${product.nombre}"?`,
        message: 'Esta acción eliminará el producto permanentemente de Firestore. No se puede deshacer.',
        confirmLabel: 'Sí, eliminar',
        cancelLabel: 'Cancelar'
      }
    });

    // 📚 afterClosed() emite el valor con el que el dialog fue cerrado.
    //    take(1) cancela la suscripción automáticamente después del primer valor.
    dialogRef.afterClosed().pipe(take(1)).subscribe(async (confirmed) => {
      if (!confirmed) return;

      try {
        await this.productService.delete(product.id);
        this.notifications.success(`"${product.nombre}" eliminado correctamente.`);
      } catch {
        this.notifications.error('Error al eliminar el producto. Intenta de nuevo.');
      }
    });
  }

  toggleDisponible(product: Product): void {
    this.productService.update(product.id, { disponible: !product.disponible })
      .then(() => {
        const estado = !product.disponible ? 'activado' : 'pausado';
        this.notifications.info(`Producto ${estado} en el catálogo.`);
      })
      .catch(() => this.notifications.error('Error al actualizar disponibilidad.'));
  }
}
