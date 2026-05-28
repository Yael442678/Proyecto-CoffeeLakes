// Archivo de entorno para PRODUCCIÓN.
// Angular reemplaza automáticamente environment.ts con este archivo cuando haces
// `ng build --configuration production`. Jamás uses esto para desarrollo local.
export const environment = {
  production: true, // <-- importante: en prod es true, en dev es false
  firebase: {
    apiKey: "AIzaSyD6tGVzjUv0zJ9wo92sygzAv_YFcri9EYE",
    authDomain: "coffee-lakes.firebaseapp.com",
    projectId: "coffee-lakes",
    storageBucket: "coffee-lakes.firebasestorage.app",
    messagingSenderId: "999603122465",
    appId: "1:999603122465:web:51972f7627d19750c00e60"
  }
};
