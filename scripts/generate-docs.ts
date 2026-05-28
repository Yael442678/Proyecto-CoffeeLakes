/**
 * generate-docs.ts — Script que genera el DOCX de documentación del proyecto.
 *
 * CÓMO EJECUTARLO:
 *   npx tsx scripts/generate-docs.ts
 *
 * El archivo se genera en: docs/Documentacion-Proyecto.docx
 *
 * DEPENDENCIA: npm install docx --save-dev --legacy-peer-deps
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  PageBreak,
  HorizontalPositionAlign,
  VerticalAlign
} from 'docx';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const heading1 = (text: string) => new Paragraph({
  text,
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 400, after: 200 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '4A6B82', space: 4 } }
});

const heading2 = (text: string) => new Paragraph({
  text,
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 300, after: 150 }
});

const heading3 = (text: string) => new Paragraph({
  text,
  heading: HeadingLevel.HEADING_3,
  spacing: { before: 200, after: 100 }
});

const body = (text: string, bold = false) => new Paragraph({
  children: [new TextRun({ text, bold, size: 22, font: 'Calibri' })],
  spacing: { before: 80, after: 80 },
  alignment: AlignmentType.JUSTIFIED
});

const bullet = (text: string) => new Paragraph({
  children: [new TextRun({ text, size: 22, font: 'Calibri' })],
  bullet: { level: 0 },
  spacing: { before: 60, after: 60 }
});

const pageBreak = () => new Paragraph({
  children: [new PageBreak()]
});

const center = (text: string, size = 28, bold = false, color = '000000') => new Paragraph({
  children: [new TextRun({ text, bold, size, color, font: 'Calibri' })],
  alignment: AlignmentType.CENTER,
  spacing: { before: 80, after: 80 }
});

const space = (lines = 1) => new Paragraph({
  children: [new TextRun('')],
  spacing: { before: lines * 100 }
});

const tableCell = (text: string, bold = false, shade = false) => new TableCell({
  children: [new Paragraph({
    children: [new TextRun({ text, bold, size: 20, font: 'Calibri' })]
  })],
  shading: shade ? { fill: 'EDF3F8' } : undefined,
  margins: { top: 80, bottom: 80, left: 120, right: 120 }
});

// ─────────────────────────────────────────────────────────────────────────────
// DOCUMENTO
// ─────────────────────────────────────────────────────────────────────────────

const doc = new Document({
  creator: 'Yael Adonai de Alba Alva',
  title: 'Documentación Coffee Lakes',
  description: 'Proyecto Final — Programación Web UAA',
  styles: {
    default: {
      heading1: {
        run: { font: 'Calibri', size: 32, bold: true, color: '4A6B82' }
      },
      heading2: {
        run: { font: 'Calibri', size: 28, bold: true, color: '2C3E50' }
      },
      heading3: {
        run: { font: 'Calibri', size: 24, bold: true, color: '6B7B8C' }
      }
    }
  },
  sections: [
    {
      children: [
        // ── PORTADA ─────────────────────────────────────────────────────────
        space(4),
        center('UNIVERSIDAD AUTÓNOMA DE AGUASCALIENTES', 28, true, '2C3E50'),
        center('Centro de Ciencias Básicas', 22, false, '4A6B82'),
        center('Departamento de Sistemas Electrónicos', 22, false, '4A6B82'),
        space(2),
        center('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 18, false, 'C9A875'),
        space(2),
        center('PROGRAMACIÓN WEB', 26, true, '2C3E50'),
        space(1),
        center('Proyecto Final', 22, false, '6B7B8C'),
        space(2),
        center('☕ Coffee Lakes', 40, true, '4A6B82'),
        center('Sistema CRUD con Firebase y Angular', 24, false, '6B7B8C'),
        space(2),
        center('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 18, false, 'C9A875'),
        space(2),
        center('Alumno: Yael Adonai de Alba Alva', 22, false),
        center('Profesora: Dra. Georgina Salazar Partida', 22, false),
        center('Ingeniería en Sistemas Computacionales', 22, false),
        center('Semestre: 6° · Grupo: B', 22, false),
        space(2),
        center('Aguascalientes, Ags. — Mayo 2026', 20, false, '6B7B8C'),
        space(3),
        center('Hosting utilizado: ________________________', 18, false, '888888'),
        center('Link al sitio publicado: _________________', 18, false, '888888'),
        center('Link al video: ___________________________', 18, false, '888888'),
        center('Link a GitHub: __________________________', 18, false, '888888'),

        pageBreak(),

        // ── 1. DESCRIPCIÓN DEL SISTEMA ─────────────────────────────────────
        heading1('1. Descripción del Sistema, Objetivo y Alcance'),

        heading2('1.1 ¿Qué es Coffee Lakes?'),
        body('Coffee Lakes es una tienda online de granos de café especial. La idea es simple pero cargada de intención: que cada bolsa de café que vende esta tienda cuente una historia, venga de un lugar específico y llegue al cliente con toda la información para que lo disfrute al máximo.'),
        body('El nombre viene de una imagen mental: tomar café a orillas de un lago en una mañana fría y con niebla. Esa tranquilidad, ese silencio cálido, esa paleta de colores grisazulados y cremas suaves, es lo que inspiró la estética visual del sistema.'),

        heading2('1.2 Objetivo del Proyecto'),
        body('El objetivo principal es aplicar los conceptos vistos en la materia de Programación Web:'),
        bullet('Crear una SPA (Single Page Application) con Angular 21 usando standalone components y signals'),
        bullet('Implementar autenticación con Firebase Auth (email/password y Google)'),
        bullet('Realizar un CRUD completo sobre una colección de Firestore'),
        bullet('Proteger rutas con guards según el rol del usuario'),
        bullet('Usar formularios reactivos con validaciones personalizadas'),
        bullet('Subir imágenes a Firebase Storage'),

        heading2('1.3 Alcance'),
        body('El sistema SÍ hace:'),
        bullet('Muestra un catálogo público de productos (granos de café) sin necesidad de login'),
        bullet('Permite registro e inicio de sesión con email/contraseña y con Google'),
        bullet('El admin puede crear, editar y eliminar productos con imágenes'),
        bullet('Muestra páginas informativas exclusivas para usuarios autenticados'),
        bullet('Protege todas las rutas administrativas con guards'),
        body('El sistema NO hace:'),
        bullet('No implementa un carrito de compras ni proceso de pago'),
        bullet('No tiene sistema de inventario automático al realizar pedidos'),
        bullet('No envía correos de confirmación (requeriría Cloud Functions)'),

        pageBreak(),

        // ── 2. POR QUÉ FIRESTORE ───────────────────────────────────────────
        heading1('2. ¿Por Qué Firestore y no Realtime Database?'),
        body('Esta fue una de las primeras decisiones técnicas importantes del proyecto. Firebase ofrece dos bases de datos: Firestore y Realtime Database. Elegimos Firestore por varias razones:'),

        heading3('2.1 Modelo de Datos más Expresivo'),
        body('Firestore organiza los datos en colecciones y documentos, similar a MongoDB. Esto es más natural para representar entidades complejas como un producto de café que tiene múltiples campos (nombre, origen, array de sabores, precio, stock, etc.). En Realtime Database, todo es un árbol JSON que se vuelve difícil de mantener conforme crece.'),

        heading3('2.2 Consultas más Potentes'),
        body('Firestore permite filtros compuestos y ordenamientos simultáneos. Por ejemplo, consultar "todos los productos disponibles, ordenados por fecha de creación descendente" es una sola línea de código. En Realtime Database, habría que descargar todo y filtrar del lado del cliente.'),

        heading3('2.3 Recomendación Oficial de Firebase'),
        body('Desde 2019, Google recomienda Firestore para nuevos proyectos. Realtime Database es un producto legacy que se mantiene por compatibilidad, pero no recibe las actualizaciones más modernas.'),

        heading3('2.4 ¿Cuándo usar Realtime Database?'),
        body('Realtime Database es mejor para casos de uso específicos: chats en tiempo real donde importa la latencia de milisegundos, juegos multijugador, o apps colaborativas donde múltiples usuarios editan el mismo dato simultáneamente. Ninguno de estos escenarios aplica a una tienda de café.'),

        pageBreak(),

        // ── 3. ESTRUCTURA DE LA BASE DE DATOS ─────────────────────────────
        heading1('3. Estructura de la Base de Datos en Firestore'),

        heading2('3.1 Colección: users'),
        body('Un documento por usuario. El ID del documento es el UID de Firebase Auth.'),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                tableCell('Campo', true, true),
                tableCell('Tipo', true, true),
                tableCell('Descripción', true, true)
              ],
              tableHeader: true
            }),
            new TableRow({ children: [tableCell('uid'), tableCell('string'), tableCell('UID único de Firebase Auth')] }),
            new TableRow({ children: [tableCell('email'), tableCell('string'), tableCell('Correo electrónico del usuario')] }),
            new TableRow({ children: [tableCell('nombreCompleto'), tableCell('string'), tableCell('Nombre completo ingresado al registrarse')] }),
            new TableRow({ children: [tableCell('role'), tableCell('"admin" | "user"'), tableCell('Rol en el sistema. admin solo para yaeldaa17@gmail.com')] }),
            new TableRow({ children: [tableCell('createdAt'), tableCell('Timestamp'), tableCell('Fecha y hora de creación del perfil')] })
          ]
        }),
        space(1),

        heading2('3.2 Colección: products'),
        body('Un documento por producto de café. El ID es generado automáticamente por Firestore con addDoc().'),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                tableCell('Campo', true, true),
                tableCell('Tipo', true, true),
                tableCell('Descripción', true, true)
              ],
              tableHeader: true
            }),
            new TableRow({ children: [tableCell('id'), tableCell('string'), tableCell('Auto-generado por Firestore')] }),
            new TableRow({ children: [tableCell('nombre'), tableCell('string'), tableCell('Nombre del café (ej: Niebla de Yirgacheffe)')] }),
            new TableRow({ children: [tableCell('origen'), tableCell('string'), tableCell('País o región de origen')] }),
            new TableRow({ children: [tableCell('descripcion'), tableCell('string'), tableCell('Notas de cata y descripción del perfil')] }),
            new TableRow({ children: [tableCell('tueste'), tableCell('"claro" | "medio" | "oscuro"'), tableCell('Nivel de tueste')] }),
            new TableRow({ children: [tableCell('perfilSabor'), tableCell('string[]'), tableCell('Array de notas de sabor')] }),
            new TableRow({ children: [tableCell('precio'), tableCell('number'), tableCell('Precio en MXN por bolsa de 250g')] }),
            new TableRow({ children: [tableCell('stock'), tableCell('number'), tableCell('Unidades disponibles')] }),
            new TableRow({ children: [tableCell('imagenUrl'), tableCell('string'), tableCell('URL de la imagen en Firebase Storage')] }),
            new TableRow({ children: [tableCell('disponible'), tableCell('boolean'), tableCell('Si aparece en el catálogo público')] }),
            new TableRow({ children: [tableCell('createdAt'), tableCell('Timestamp'), tableCell('Fecha de creación del producto')] }),
            new TableRow({ children: [tableCell('updatedAt'), tableCell('Timestamp'), tableCell('Última modificación del producto')] })
          ]
        }),
        space(1),
        body('[Espacio para capturas de Firebase Console mostrando las colecciones]', false),
        space(2),

        pageBreak(),

        // ── 4. PROCEDIMIENTO DE CONEXIÓN CON FIREBASE ──────────────────────
        heading1('4. Procedimiento para Conectar con Firebase'),
        body('Este fue uno de los pasos más importantes del proyecto. Aquí explico cómo conecté Angular con Firebase desde cero:'),

        heading3('Paso 1: Crear el proyecto en Firebase Console'),
        bullet('Ir a console.firebase.google.com'),
        bullet('Click en "Agregar proyecto" → nombre: coffee-lakes'),
        bullet('Desactivar Google Analytics (no lo necesitamos)'),

        heading3('Paso 2: Habilitar los servicios'),
        bullet('Authentication → Inicio de sesión → Habilitar "Correo electrónico/Contraseña"'),
        bullet('Authentication → Inicio de sesión → Habilitar "Google"'),
        bullet('Firestore Database → Crear base de datos → Modo de producción'),
        bullet('Storage → Comenzar → Modo de producción'),

        heading3('Paso 3: Registrar la app web'),
        bullet('En la consola de Firebase → Ícono de Web (</>) → Registrar app'),
        bullet('Copiar el objeto firebaseConfig que aparece'),

        heading3('Paso 4: Instalar dependencias'),
        body('En la terminal del proyecto Angular:'),
        new Paragraph({
          children: [new TextRun({ text: 'npm install firebase @angular/fire --legacy-peer-deps', font: 'Courier New', size: 18, color: '2C3E50' })],
          spacing: { before: 100, after: 100 }
        }),

        heading3('Paso 5: Configurar environment.ts'),
        body('Pegar el objeto firebaseConfig en src/environment/environment.ts y src/environment/environment.prod.ts'),

        heading3('Paso 6: Configurar app.config.ts'),
        body('Registrar los providers de AngularFire en el archivo de configuración de la aplicación Angular.'),

        heading3('Paso 7: Definir reglas de seguridad'),
        body('Editar firestore.rules y storage.rules para controlar quién puede leer y escribir.'),

        pageBreak(),

        // ── 5. ARQUITECTURA ─────────────────────────────────────────────────
        heading1('5. Arquitectura del Proyecto'),
        body('El proyecto sigue la estructura de carpetas recomendada para aplicaciones Angular de escala media:'),

        heading3('core/'),
        body('Contiene la lógica central que es transversal a toda la app:'),
        bullet('guards/ — Funciones que protegen rutas (auth.guard, admin.guard, guest.guard)'),
        bullet('models/ — Interfaces TypeScript (User, Product)'),
        bullet('services/ — Servicios singleton (AuthService, ProductService, StorageService, NotificationService)'),

        heading3('features/'),
        body('Cada carpeta es una "feature" (funcionalidad) independiente de la app:'),
        bullet('auth/ — Login y Registro'),
        bullet('catalog/ — Catálogo público y detalle de producto'),
        bullet('admin/ — Dashboard y formulario CRUD (solo admin)'),
        bullet('info/ — Páginas informativas (Nosotros, Contacto)'),
        bullet('perfil/ — Perfil del usuario'),
        bullet('not-found/ — Página 404'),

        heading3('shared/'),
        body('Componentes reutilizables usados en múltiples partes de la app:'),
        bullet('Navbar — Barra de navegación responsive con rol-aware links'),
        bullet('Footer — Pie de página con links'),
        bullet('ProductCard — Tarjeta de producto para catálogo y admin'),
        bullet('ConfirmDialog — Diálogo de confirmación para eliminaciones'),
        bullet('LoadingSpinner — Indicador de carga reutilizable'),

        pageBreak(),

        // ── 6. VALIDACIONES ─────────────────────────────────────────────────
        heading1('6. Resumen de Validaciones Implementadas'),

        heading2('6.1 Formulario de Registro'),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [tableCell('Campo', true, true), tableCell('Validación', true, true), tableCell('Mensaje de Error', true, true)],
              tableHeader: true
            }),
            new TableRow({ children: [tableCell('Nombre completo'), tableCell('required, minLength(2)'), tableCell('El nombre es requerido / Mínimo 2 caracteres')] }),
            new TableRow({ children: [tableCell('Email'), tableCell('required, email'), tableCell('El correo es requerido / Ingresa un correo válido')] }),
            new TableRow({ children: [tableCell('Contraseña'), tableCell('required, minLength(8), maxLength(20)'), tableCell('La contraseña es requerida / Mínimo 8 caracteres')] }),
            new TableRow({ children: [tableCell('Contraseña'), tableCell('pattern(/^[a-zA-Z0-9_]+$/)'), tableCell('Solo letras, números y guion bajo ( _ )')] }),
            new TableRow({ children: [tableCell('Contraseña'), tableCell('hasUppercase (custom)'), tableCell('Debe tener al menos una letra MAYÚSCULA')] }),
            new TableRow({ children: [tableCell('Contraseña'), tableCell('hasDigit (custom)'), tableCell('Debe tener al menos un número (0–9)')] }),
            new TableRow({ children: [tableCell('Confirmar contraseña'), tableCell('passwordMatchValidator (a nivel FormGroup)'), tableCell('Las contraseñas no coinciden')] })
          ]
        }),
        space(1),

        heading2('6.2 Formulario de Login'),
        bullet('Email: required + Validators.email'),
        bullet('Contraseña: required + minLength(8)'),
        bullet('Los errores de Firebase (credenciales incorrectas, usuario no existe) se traducen a mensajes en español'),

        heading2('6.3 Formulario de Producto (Admin)'),
        bullet('Nombre: required, minLength(2), maxLength(80)'),
        bullet('Origen: required, minLength(2)'),
        bullet('Descripción: required, minLength(10)'),
        bullet('Tueste: required (select con opciones fijas)'),
        bullet('Perfil de sabor: required'),
        bullet('Precio: required, min(1)'),
        bullet('Stock: required, min(0)'),

        pageBreak(),

        // ── 7. CAPTURAS ─────────────────────────────────────────────────────
        heading1('7. Capturas de Pantalla'),
        body('Yael Adonai de Alba Alva — Proyecto Coffee Lakes'),
        space(1),

        body('[7.1 — Captura: Login]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        space(1),
        body('[7.2 — Captura: Registro con validaciones activas]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        space(1),
        body('[7.3 — Captura: Catálogo público]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        space(1),
        body('[7.4 — Captura: Detalle de producto]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        space(1),
        body('[7.5 — Captura: Dashboard Admin con tabla de productos]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        space(1),
        body('[7.6 — Captura: Formulario crear/editar producto]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        space(1),
        body('[7.7 — Captura: Vista de usuario no-admin (Nosotros)]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        space(1),
        body('[7.8 — Captura: Firebase Console → Firestore mostrando colecciones]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        space(1),
        body('[7.9 — Captura: Firebase Console → Storage con imágenes subidas]', false),
        space(8),
        body('Yael Adonai de Alba Alva', false),

        pageBreak(),

        // ── 8. REFLEXIÓN ─────────────────────────────────────────────────────
        heading1('8. Reflexión Personal'),
        body('Honestamente, cuando arrancamos el semestre con Angular yo pensaba que iba a ser algo parecido a React y que la transición sería suave. Pues no. Angular te lanza encima un ecosistema completo desde el día uno: tienes módulos, servicios, inyección de dependencias, decoradores, y además las versiones más nuevas están cambiando todo a standalone components y signals que tampoco son exactamente como los hooks de React.'),
        body('Lo que más me costó fue entender la inyección de dependencias. En React simplemente importas la función o el hook y ya. En Angular tienes que declarar el servicio con @Injectable, registrarlo en el inyector, e inyectarlo con inject() o en el constructor. Al principio se me hacía burocrático, pero cuando entendí que Angular está pensando en apps empresariales enormes donde necesitas control total sobre qué instancia usa cada componente, le empecé a ver el sentido.'),
        body('Firebase fue otra curva de aprendizaje. Específicamente los peer dependencies entre AngularFire 20, Firebase 11 y Angular 21 me tuvieron un rato con errores de instalación que no entendía. Al final el truco fue el --legacy-peer-deps y ya. Pero esa parte me enseñó algo que los tutoriales no dicen: las dependencias de terceros son un problema real en proyectos reales.'),
        body('Con lo que me quedé más satisfecho fue con los Signals. Me parece que son la dirección correcta para Angular: menos verboso que los Observables cuando solo necesitas estado simple, y muy natural de leer en la plantilla. computed() es especialmente elegante para los filtros del catálogo.'),
        body('Si tuviera que hacerlo de nuevo, hubiera configurado el Firebase Emulator desde el principio para no tener que tocar las reglas de Firestore cada vez que probaba algo. Pero aprendí más haciéndolo "en producción" desde el inicio. Al final el proyecto quedó como quería: minimalista, funcional, con toda la identidad visual del lago y la niebla.'),

        pageBreak(),

        // ── 9. CONCLUSIONES ─────────────────────────────────────────────────
        heading1('9. Conclusiones'),
        body('Coffee Lakes demostró que es posible construir una aplicación web completa — con autenticación, base de datos en tiempo real, almacenamiento de archivos, y control de acceso por roles — usando únicamente tecnologías de frontend (Angular + Firebase), sin necesidad de un servidor backend propio.'),
        body('Los conceptos aplicados en este proyecto reflejan patrones que se usan en aplicaciones productivas reales: guards para seguridad de rutas, reactive forms para validaciones robustas, lazy loading para rendimiento, y Firestore como base de datos escalable. Esto valida que los temas de la materia tienen aplicación directa en la industria.'),

        space(3),
        center('— Yael Adonai de Alba Alva —', 20, false, '4A6B82'),
        center('Universidad Autónoma de Aguascalientes, 2026', 18, false, '888888')
      ]
    }
  ]
});

// ─────────────────────────────────────────────────────────────────────────────
// GENERAR Y GUARDAR EL ARCHIVO
// ─────────────────────────────────────────────────────────────────────────────
async function generateDocs(): Promise<void> {
  const outputDir = join(process.cwd(), 'docs');
  const outputPath = join(outputDir, 'Documentacion-Proyecto.docx');

  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  console.log('📄 Generando documentación...');
  const buffer = await Packer.toBuffer(doc);
  writeFileSync(outputPath, buffer);
  console.log(`✅ Documentación generada en: ${outputPath}`);
  console.log('   Abre el archivo en Microsoft Word para revisar el formato.');
  console.log('   Recuerda agregar las capturas de pantalla en las secciones marcadas.');
}

generateDocs().catch(err => {
  console.error('Error al generar documentación:', err);
  process.exit(1);
});
