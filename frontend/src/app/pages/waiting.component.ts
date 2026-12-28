import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { HeliosEmblemComponent } from '../layout/helios-emblem.component';

@Component({
  selector: 'app-waiting',
  imports: [HeliosEmblemComponent],
  template: `
    <div class="card waiting grimoire-card">
      <div class="auth-crest">
        <app-helios-emblem [size]="58" />
        <span class="auth-eyebrow">Antesala del Gremio</span>
        <h2 class="title">Estás en la fila</h2>
      </div>
      <div class="ornament-divider" aria-hidden="true"><span>✦</span></div>
      <p>Tu cuenta está pendiente de aprobación. Un administrador revisará tu solicitud y te asignará un rol.</p>
      <p class="muted small">Mientras tanto no podrás acceder al resto de la página.</p>
      <button class="btn primary" (click)="check()" [disabled]="checking()">
        {{ checking() ? 'Comprobando…' : 'Comprobar de nuevo' }}
      </button>
      @if (stillWaiting()) { <p class="muted small">Todavía sin respuesta. ¡Paciencia, aventurero!</p> }
    </div>
  `,
})
export class WaitingComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  checking = signal(false);
  stillWaiting = signal(false);

  check() {
    this.checking.set(true);
    this.auth.refreshUser().subscribe((u) => {
      this.checking.set(false);
      if (u && u.role !== 'en_fila') this.router.navigateByUrl(this.auth.homeRoute());
      else this.stillWaiting.set(true);
    });
  }
}
