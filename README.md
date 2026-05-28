# ☕ Coffee Lakes — Tienda Online de Granos de Café Especial

Proyecto final de la materia **Programación Web** — Universidad Autónoma de Aguascalientes (UAA).  
Sistema CRUD con Firebase y Angular 21.

**Alumno:** Yael Adonai de Alba Alva  
**Profesora:** Dra. Georgina Salazar Partida  
**Semestre:** 6° · Grupo B

---

## 🚀 Cómo Correr el Proyecto Localmente

### Prerequisitos
- Node.js 18+  
- npm 9+

### Instalación

```bash
# 1. Instalar dependencias (con --legacy-peer-deps por compatibilidad de Angular Material 21)
npm install --legacy-peer-deps

# 2. Iniciar el servidor de desarrollo
ng serve

# 3. Abrir en el browser
# http://localhost:4200
```

### Build de producción

```bash
ng build
```

---

## 🌱 Cómo Correr el Script de Seed (datos iniciales)

El script inserta 6 productos de café ejemplo en Firestore.

> **Importante:** Antes de correr el seed, asegúrate de que las reglas de Firestore permitan escritura (o usa el Emulator). Cambia temporalmente `allow write: if true;` en `firestore.rules`, seedea y restaura las reglas.

```bash
# Correr el seed (no requiere instalar tsx globalmente)
npx tsx scripts/seed-products.ts
```

Verifica los datos en [Firebase Console → Firestore](https://console.firebase.google.com/project/coffee-lakes/firestore).

---

## 🗂️ Estructura del Proyecto

```
coffee-lakes/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── guards/          # Protección de rutas (auth, admin, guest)
│   │   │   ├── models/          # Interfaces TypeScript (User, Product)
│   │   │   └── services/        # Lógica de negocio (auth, product, storage, notification)
│   │   ├── features/
│   │   │   ├── auth/            # Login y Registro
│   │   │   ├── catalog/         # Catálogo público y detalle de producto
│   │   │   ├── admin/           # Dashboard y formulario CRUD (solo admin)
│   │   │   ├── info/            # Páginas informativas (Nosotros, Contacto)
│   │   │   ├── perfil/          # Perfil del usuario autenticado
│   │   │   └── not-found/       # Página 404 personalizada
│   │   └── shared/
│   │       └── components/      # Navbar, Footer, ProductCard, ConfirmDialog, LoadingSpinner
│   ├── environment/
│   │   ├── environment.ts       # Config Firebase (desarrollo)
│   │   └── environment.prod.ts  # Config Firebase (producción)
│   ├── material-theme.scss      # Tema de Angular Material 21 (M3)
│   └── styles.css               # Variables CSS de la paleta Coffee Lakes
├── scripts/
│   └── seed-products.ts         # Script para poblar Firestore con datos de prueba
├── firestore.rules              # Reglas de seguridad de Firestore
├── storage.rules                # Reglas de seguridad de Firebase Storage
└── docs/                        # Documentación del proyecto
```

---

## 🔧 Stack Tecnológico

| Tecnología | Versión | Propósito |
|-----------|---------|-----------|
| Angular | 21.2 | Framework frontend (SPA) |
| Angular Material | 21.2 | Componentes UI (M3) |
| AngularFire | 20.0 | Integración Firebase ↔ Angular |
| Firebase Auth | 11.x | Autenticación (email/password + Google) |
| Firestore | 11.x | Base de datos NoSQL (colecciones + documentos) |
| Firebase Storage | 11.x | Almacenamiento de imágenes |
| TypeScript | 5.9 | Tipado estático |

### Conceptos Angular Implementados
- **Standalone components** (sin NgModule)
- **Signals** y `computed()` para estado reactivo
- **Reactive Forms** con validadores built-in y custom
- **Guards** (`CanActivateFn`) para protección de rutas
- **Lazy loading** con `loadComponent`
- **`toSignal()`** para conectar Observables con la UI
- **Angular Material M3** tematizado con paleta personalizada

---

## 🔐 Reglas de Seguridad Firebase

Los archivos `firestore.rules` y `storage.rules` están en la raíz del proyecto.

Para deployar las reglas a Firebase:

```bash
# Primero instalar Firebase CLI globalmente si no lo tienes
npm install -g firebase-tools

# Login en Firebase
firebase login

# Inicializar (solo la primera vez)
firebase init

# Deployar solo las reglas
firebase deploy --only firestore:rules
firebase deploy --only storage
```

---

## 👑 Usuario Administrador

El admin es: `yaeldaa17@gmail.com`

Al registrarse o hacer login por primera vez, el sistema asigna automáticamente `role: 'admin'` a este correo. Cualquier otro correo recibe `role: 'user'`.

---

## 🎨 Paleta de Colores

| Variable CSS | Color | Uso |
|---|---|---|
| `--color-primario` | `#4A6B82` | Azul lago — botones, links |
| `--color-acento` | `#C9A875` | Crema dorada — detalles |
| `--color-fondo` | `#F5F1EA` | Crema — background |
| `--color-texto-primario` | `#2C3E50` | Azul pizarra — texto |

---

## 📋 Créditos

- **Alumno:** Yael Adonai de Alba Alva
- **Universidad:** Universidad Autónoma de Aguascalientes (UAA)
- **Departamento:** Ingeniería en Sistemas Computacionales
- **Materia:** Programación Web
- **Año:** 2025–2026
