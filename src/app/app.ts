/**
 * app.ts — Componente raíz de la aplicación Coffee Lakes.
 *
 * Este es el componente que Angular monta primero, dentro de <app-root> en index.html.
 * Su única responsabilidad es proveer el esqueleto de layout:
 *   - Navbar (barra superior)
 *   - <router-outlet> (aquí Angular renderiza la página activa según la ruta)
 *   - Footer
 *
 * 📚 IMPORTANTE PARA DEFENDER:
 * - En Angular 17+, los componentes son "standalone" por defecto cuando usan `imports`.
 *   Ya no necesitas un AppModule ni NgModule para nada.
 * - `imports` en @Component reemplaza al `declarations` + `imports` de NgModule.
 *   Solo declaras lo que este componente HTML NECESITA (como RouterOutlet, Navbar, Footer).
 * - `RouterOutlet` es el "portal" donde Angular inserta el componente de la ruta actual.
 *   Cada vez que el usuario navega, el RouterOutlet cambia su contenido.
 */
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar';
import { FooterComponent } from './shared/components/footer/footer';

@Component({
  selector: 'app-root',
  // 📚 `imports` en standalone components: enumera qué directivas/componentes/pipes
  // usa la PLANTILLA de este componente. Si no los listas aquí, Angular no los reconoce.
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // Este componente es deliberadamente simple: solo es un shell de layout.
  // La lógica de negocio vive en los servicios y en los componentes de cada página.
}
