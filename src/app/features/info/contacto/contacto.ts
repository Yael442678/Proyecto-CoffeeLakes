/**
 * contacto.ts — Página de contacto (solo para usuarios autenticados).
 */
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-contacto',
  imports: [MatIconModule, MatButtonModule, RouterLink],
  templateUrl: './contacto.html',
  styleUrl: './contacto.css'
})
export class ContactoComponent {}
