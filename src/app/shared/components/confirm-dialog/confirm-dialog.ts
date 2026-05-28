/**
 * confirm-dialog.ts — Diálogo de confirmación reutilizable (para borrar productos).
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - La profesora pide que NO usemos `confirm()` nativo del browser.
 *   MatDialog es el componente de Angular Material para diálogos modales.
 * - Este componente se abre PROGRAMÁTICAMENTE desde otros componentes usando MatDialog.open().
 * - Los datos que necesita (título, mensaje) llegan via MAT_DIALOG_DATA.
 * - El resultado (true/false) se devuelve al componente que abrió el dialog
 *   via dialogRef.close(valor). El abridor lo recibe en dialog.afterClosed().
 *
 * Uso desde otro componente:
 *   const dialog = inject(MatDialog);
 *   const ref = dialog.open(ConfirmDialogComponent, {
 *     data: { title: '¿Eliminar producto?', message: 'Esta acción no se puede deshacer.' }
 *   });
 *   ref.afterClosed().subscribe(confirmed => {
 *     if (confirmed) { // el usuario dijo "Sí" }
 *   });
 */
import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string; // default: "Confirmar"
  cancelLabel?: string;  // default: "Cancelar"
}

@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon class="warning-icon">warning</mat-icon>
      {{ data.title }}
    </h2>

    <mat-dialog-content class="dialog-content">
      <p>{{ data.message }}</p>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <!-- 📚 mat-dialog-close sin valor cierra el dialog con undefined (=cancelar) -->
      <button mat-button mat-dialog-close>
        {{ data.cancelLabel ?? 'Cancelar' }}
      </button>
      <!-- Cierra con true (=confirmado) -->
      <button mat-flat-button color="warn" [mat-dialog-close]="true" class="btn-danger">
        {{ data.confirmLabel ?? 'Confirmar' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-title {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--color-error);
      font-family: var(--font-titulo);
    }
    .warning-icon {
      color: var(--color-error);
    }
    .dialog-content p {
      color: var(--color-texto-secundario);
      line-height: 1.6;
    }
    .btn-danger {
      background-color: var(--color-error) !important;
      color: white !important;
    }
  `]
})
export class ConfirmDialogComponent {
  // 📚 MAT_DIALOG_DATA es un token de inyección especial de Angular Material.
  //    Angular lo rellena con el objeto `data` que pasaste a dialog.open().
  protected data: ConfirmDialogData = inject(MAT_DIALOG_DATA);
  protected dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);
}
