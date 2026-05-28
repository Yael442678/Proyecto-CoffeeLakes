/**
 * seed-products.ts — Script para poblar Firestore con productos de ejemplo.
 *
 * Este script inserta 6 productos de café especial en la colección "products".
 * Es útil para tener datos de prueba al empezar el proyecto.
 *
 * CÓMO EJECUTARLO:
 *   npx tsx scripts/seed-products.ts
 *
 * REQUISITOS:
 *   - npm install -D tsx --legacy-peer-deps (o usar npx directamente)
 *   - Tener el proyecto Firebase configurado en src/environment/environment.ts
 *   - Asegurarte de que las reglas de Firestore permiten escritura (o estar autenticado)
 *
 * IMPORTANTE: Este script corre en Node.js, no en el browser.
 *   Usa el SDK de Firebase para ADMIN (firebase-admin) o el SDK de cliente.
 *   Aquí usamos el SDK de cliente (firebase) directamente.
 *
 * NOTA: Para usar este script necesitas que las reglas de Firestore permitan
 *   escritura pública temporalmente, o usar Firebase Emulator.
 *   Cambia las reglas temporalmente a `allow write: if true;`, seedea, y luego
 *   restaura las reglas seguras.
 */

// Importamos desde firebase directamente (no desde @angular/fire, que requiere el browser)
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

// Configuración de Firebase (misma que en environment.ts)
const firebaseConfig = {
  apiKey: "AIzaSyD6tGVzjUv0zJ9wo92sygzAv_YFcri9EYE",
  authDomain: "coffee-lakes.firebaseapp.com",
  projectId: "coffee-lakes",
  storageBucket: "coffee-lakes.firebasestorage.app",
  messagingSenderId: "999603122465",
  appId: "1:999603122465:web:51972f7627d19750c00e60"
};

// Inicializar Firebase y Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ─────────────────────────────────────────────────────────────────────────────
// DATOS DE LOS PRODUCTOS
// ─────────────────────────────────────────────────────────────────────────────
const productos = [
  {
    nombre: "Niebla de Yirgacheffe",
    origen: "Etiopía, Sidama",
    descripcion: "Un café que llega como bruma matinal al paladar. Proceso lavado, con notas de jazmín que aparecen primero, seguidas de bergamota y una acidez de limón amarillo que ilumina el final. Producido por la cooperativa Yirgacheffe Coffee Farmers, a 2.100 msnm.",
    tueste: "claro",
    perfilSabor: ["jazmín", "bergamota", "cítrico", "floral"],
    precio: 220,
    stock: 35,
    imagenUrl: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&auto=format",
    disponible: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    nombre: "Amanecer en Chiapas",
    origen: "Chiapas, México",
    descripcion: "Las alturas de Tenejapa producen este grano con notas que recuerdan el desayuno: chocolate con leche, piloncillo derretido y una nuez suave que aparece al enfriarse. Proceso natural, secado en camas africanas. La familia Hernández Ramos lo siembra bajo sombra de pinos desde 1978.",
    tueste: "medio",
    perfilSabor: ["chocolate con leche", "piloncillo", "nuez", "caramelo"],
    precio: 185,
    stock: 50,
    imagenUrl: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=600&auto=format",
    disponible: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    nombre: "Bruma de Antioquia",
    origen: "Antioquia, Colombia",
    descripcion: "Del corazón cafetero colombiano llega este grano de proceso honey, donde la pulpa seca sobre el grano le aporta cuerpo dulce y complejo. Notas de frutos rojos y ciruela que se entremezclan con un toque vínico elegante. Score SCA: 86 puntos.",
    tueste: "medio",
    perfilSabor: ["frutos rojos", "ciruela", "mora", "vino tinto"],
    precio: 210,
    stock: 28,
    imagenUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format",
    disponible: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    nombre: "Lago Sereno — Blend de la Casa",
    origen: "Blend: Chiapas, Colombia y Etiopía",
    descripcion: "Nuestro blend insignia, creado para quienes buscan el equilibrio perfecto. Tres orígenes distintos se unen como ríos que desembocan en un mismo lago: el cuerpo de Colombia, la complejidad de Etiopía y la dulzura de Chiapas. Ideal para espresso o método de filtro.",
    tueste: "oscuro",
    perfilSabor: ["especias", "cacao", "tabaco suave", "melaza"],
    precio: 195,
    stock: 60,
    imagenUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format",
    disponible: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    nombre: "Costa Rica La Minita",
    origen: "Tarrazu, Costa Rica",
    descripcion: "La finca La Minita es legendaria en el mundo del café especial: sus microclimas perfectos producen un grano con una claridad única. Proceso honey blanco, con dulzura de miel de abeja genuina, melocotón maduro y una acidez brillante que limpia el paladar como agua de manantial.",
    tueste: "claro",
    perfilSabor: ["miel", "melocotón", "manzana verde", "floral"],
    precio: 255,
    stock: 20,
    imagenUrl: "https://images.unsplash.com/photo-1509785307050-d4066910ec1e?w=600&auto=format",
    disponible: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    nombre: "Espresso del Faro",
    origen: "Sumatra, Indonesia",
    descripcion: "Para quienes aman el café intenso, poderoso y con carácter. Este Sumatra Mandheling procesado por vía húmeda desarrolla notas de cacao oscuro, tierra húmeda y una nuez de nogal que persiste larga en el retrogusto. Perfecto como base de espresso o americano fuerte.",
    tueste: "oscuro",
    perfilSabor: ["cacao oscuro", "nogal", "tierra", "especias"],
    precio: 175,
    stock: 45,
    imagenUrl: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600&auto=format",
    disponible: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// FUNCIÓN PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────
async function seedProducts(): Promise<void> {
  console.log('🌱 Iniciando seed de Coffee Lakes...\n');
  const productsRef = collection(db, 'products');

  for (const producto of productos) {
    try {
      const docRef = await addDoc(productsRef, producto);
      console.log(`✅ "${producto.nombre}" → ID: ${docRef.id}`);
    } catch (error) {
      console.error(`❌ Error al insertar "${producto.nombre}":`, error);
    }
  }

  console.log('\n☕ Seed completado. ¡Los productos están en Firestore!');
  console.log('   Verifica en: https://console.firebase.google.com/project/coffee-lakes/firestore');
  process.exit(0);
}

// Ejecutar el script
seedProducts().catch(err => {
  console.error('Error fatal en el seed:', err);
  process.exit(1);
});
