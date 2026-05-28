/**
 * product-form.ts — Formulario para crear y editar productos (admin).
 *
 * Este mismo componente sirve para DOS rutas:
 *   - /admin/nuevo → modo creación (no hay ID en la URL)
 *   - /admin/editar/:id → modo edición (hay ID en la URL)
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 *
 * 1. ¿Cómo sabe el componente si está creando o editando?
 *    Lee el parámetro `:id` de la URL con `ActivatedRoute.snapshot.paramMap.get('id')`.
 *    Si existe → modo edición. Si no → modo creación.
 *
 * 2. En modo edición, primero cargamos los datos del producto y luego
 *    los ponemos en el formulario con `patchValue()`.
 *    - `setValue()`: requiere que TODOS los campos del grupo tengan un valor.
 *    - `patchValue()`: solo actualiza los campos que le pasas, ignora el resto.
 *    Usamos patchValue porque el id, createdAt y updatedAt no están en el FormGroup.
 *
 * 3. Subida de imágenes:
 *    El input[type=file] captura el archivo. Llamamos StorageService.uploadTempImage()
 *    que lo sube a Firebase Storage y retorna la URL pública.
 *    Esa URL se guarda en el campo imagenUrl del formulario.
 *
 * 4. `perfilSabor` (array de notas de cata) se maneja como un string separado por comas
 *    en el input, y se convierte a array al guardar. Simplifica el UX.
 */
import { Component, inject, signal, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { ProductService } from '../../../core/services/product.service';
import { StorageService } from '../../../core/services/storage.service';
import { NotificationService } from '../../../core/services/notification.service';
import { TUESTE_OPTIONS } from '../../../core/models/product.model';
import { getDoc, doc, Firestore } from '@angular/fire/firestore';
import { take } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-product-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css'
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private storageService = inject(StorageService);
  private notifications = inject(NotificationService);
  private firestore = inject(Firestore);

  // Opciones de tueste para el select
  readonly tuesteOptions = TUESTE_OPTIONS;

  // Estados
  isLoading = signal(false);
  isEditing = signal(false);
  productId = signal<string | null>(null);
  imagePreview = signal<string | null>(null);
  selectedFile = signal<File | null>(null);

  productForm: FormGroup = this.fb.group({
    nombre:       ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    origen:       ['', [Validators.required, Validators.minLength(2)]],
    descripcion:  ['', [Validators.required, Validators.minLength(10)]],
    tueste:       ['medio', [Validators.required]],
    // perfilSabor: el usuario escribe "cítrico, floral, chocolate" separado por comas.
    // Lo convertimos a array al guardar.
    perfilSabor:  ['', [Validators.required]],
    precio:       [0, [Validators.required, Validators.min(1)]],
    stock:        [0, [Validators.required, Validators.min(0)]],
    imagenUrl:    [''],
    disponible:   [true]
  });

  get nombre()      { return this.productForm.get('nombre')!; }
  get origen()      { return this.productForm.get('origen')!; }
  get descripcion() { return this.productForm.get('descripcion')!; }
  get tueste()      { return this.productForm.get('tueste')!; }
  get perfilSabor() { return this.productForm.get('perfilSabor')!; }
  get precio()      { return this.productForm.get('precio')!; }
  get stock()       { return this.productForm.get('stock')!; }

  ngOnInit(): void {
    // Verificar si es modo edición (hay :id en la URL)
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing.set(true);
      this.productId.set(id);
      this.loadProduct(id);
    }
  }

  /** Carga los datos del producto existente y rellena el formulario. */
  private async loadProduct(id: string): Promise<void> {
    this.isLoading.set(true);
    try {
      const docRef = doc(this.firestore, 'products', id);
      const snap = await getDoc(docRef);
      if (!snap.exists()) {
        this.notifications.error('Producto no encontrado.');
        this.router.navigate(['/admin']);
        return;
      }
      const data = snap.data();
      // 📚 patchValue() solo actualiza los campos que existen en el formulario.
      //    Ignora id, createdAt, updatedAt que no están en el FormGroup.
      this.productForm.patchValue({
        nombre:      data['nombre'],
        origen:      data['origen'],
        descripcion: data['descripcion'],
        tueste:      data['tueste'],
        // Convertimos el array de sabores de vuelta a string separado por comas.
        perfilSabor: (data['perfilSabor'] as string[])?.join(', ') ?? '',
        precio:      data['precio'],
        stock:       data['stock'],
        imagenUrl:   data['imagenUrl'],
        disponible:  data['disponible']
      });
      this.imagePreview.set(data['imagenUrl'] || null);
    } catch {
      this.notifications.error('Error al cargar el producto.');
    } finally {
      this.isLoading.set(false);
    }
  }

  /** Maneja la selección de una nueva imagen del disco. */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // Validar que sea una imagen
    if (!file.type.startsWith('image/')) {
      this.notifications.error('Por favor selecciona un archivo de imagen válido.');
      return;
    }

    // Validar tamaño (máx 5MB)
    if (file.size > 5 * 1024 * 1024) {
      this.notifications.error('La imagen es demasiado grande. Máximo 5MB.');
      return;
    }

    this.selectedFile.set(file);
    // Mostrar preview local inmediatamente (sin esperar la subida a Storage).
    const reader = new FileReader();
    reader.onload = (e) => this.imagePreview.set(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  async onSubmit(): Promise<void> {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.notifications.error('Por favor completa todos los campos requeridos.');
      return;
    }

    this.isLoading.set(true);

    try {
      // Si hay imagen nueva seleccionada, subirla a Firebase Storage primero.
      let imagenUrl = this.productForm.get('imagenUrl')?.value ?? '';
      if (this.selectedFile()) {
        this.notifications.info('Subiendo imagen...');
        imagenUrl = await this.storageService.uploadTempImage(this.selectedFile()!);
      }

      // Convertir el string de perfilSabor a array, limpiando espacios extra.
      const perfilSaborArray = (this.perfilSabor.value as string)
        .split(',')
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 0);

      // Construir el objeto de producto para Firestore.
      const productData = {
        nombre:      this.nombre.value.trim(),
        origen:      this.origen.value.trim(),
        descripcion: this.descripcion.value.trim(),
        tueste:      this.tueste.value,
        perfilSabor: perfilSaborArray,
        precio:      Number(this.precio.value),
        stock:       Number(this.stock.value),
        imagenUrl,
        disponible:  this.productForm.get('disponible')?.value ?? true
      };

      if (this.isEditing() && this.productId()) {
        // Modo edición: actualizar documento existente.
        await this.productService.update(this.productId()!, productData);
        this.notifications.success('Producto actualizado correctamente.');
      } else {
        // Modo creación: crear nuevo documento.
        await this.productService.create(productData);
        this.notifications.success('Producto creado y agregado al catálogo.');
      }

      this.router.navigate(['/admin']);
    } catch (err) {
      this.notifications.error('Error al guardar el producto. Intenta de nuevo.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
