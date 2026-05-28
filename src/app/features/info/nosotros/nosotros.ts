/**
 * nosotros.ts — Página "Nuestra Historia" (solo para usuarios autenticados).
 * Componente informativo sin lógica de negocio.
 */
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-nosotros',
  imports: [MatIconModule, RouterLink, MatButtonModule],
  templateUrl: './nosotros.html',
  styleUrl: './nosotros.css'
})
export class NosotrosComponent {}
