import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../core/auth.interceptor';
import { AuthService } from '../core/auth.service';
import { HeliosEmblemComponent } from '../layout/helios-emblem.component';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, HeliosEmblemComponent],
  template: `
    <div class="auth-page">
      <form class="card auth-card grimoire-card" [formGroup]="form" (ngSubmit)="submit()">
        <div class="auth-crest">
          <app-helios-emblem [size]="62" />
          <span class="auth-eyebrow">Crónicas de la Campaña</span>
          <h1 class="title">Helios</h1>
          <p class="auth-lead">Entra a la taberna, aventurero.</p>
        </div>

        <div class="ornament-divider" aria-hidden="true"><span>✦</span></div>

        <label>Email <input type="email" formControlName="email" autocomplete="email" placeholder="nombre@ejemplo.com" /></label>
        <label>Contraseña <input type="password" formControlName="password" autocomplete="current-password" placeholder="••••••••" /></label>

        @if (error()) { <div class="alert error">{{ error() }}</div> }

        <button class="btn primary auth-submit" type="submit" [disabled]="form.invalid || loading()">
          {{ loading() ? 'Abriendo las puertas…' : 'Iniciar sesión' }}
        </button>
        <p class="muted center small">¿No tenés cuenta? <a routerLink="/registro">Registrate</a></p>
      </form>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');

  form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigateByUrl(this.auth.homeRoute()),
      error: (e: HttpErrorResponse) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }
}
