import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { errorMessage } from '../core/auth.interceptor';
import { AuthService } from '../core/auth.service';
import { DIFFICULTY_LABELS, Difficulty, Mission, MissionStatus, STATUS_LABELS } from '../core/models';

@Component({
  selector: 'app-missions',
  imports: [ReactiveFormsModule],
  template: `
    <section class="mission-board">
      <div class="mission-board-header">
        <div>
          <div class="board-sign">
            <span aria-hidden="true">📜</span>
            <h1 class="title">Tablón de Misiones</h1>
          </div>
          <p class="board-subtitle">Contratos, rumores y encargos fijados en la taberna.</p>
        </div>
        @if (isDm) { <button class="btn primary" (click)="openForm(null)">+ Clavar nueva misión</button> }
      </div>

      @if (loading()) {
        <div class="board-empty">Leyendo los avisos del tablón…</div>
      } @else if (missions().length === 0) {
        <div class="board-empty empty-illustrated">
          <div class="empty-sigil" aria-hidden="true">🕯️</div>
          <h3>El tablón está vacío</h3>
          <p>Todavía no hay contratos colgados en la taberna.@if (isDm) { ¡Clavá la primera aventura! }</p>
          @if (isDm) {
            <button class="btn primary" (click)="openForm(null)">+ Nueva misión</button>
          }
        </div>
      } @else {
        <div class="mission-grid">
          @for (m of missions(); track m.id) {
            <article class="card mission parchment notice-card" [class.is-completed]="m.status === 'completada'">
              <header>
                <h3>{{ m.title }}</h3>
                <div class="wax-seal-wrap">
                  <span class="wax-seal diff-{{ m.difficulty }}">{{ diffLabels[m.difficulty] }}</span>
                  <span class="notice-status status-{{ m.status }}">{{ statusLabels[m.status] }}</span>
                </div>
              </header>
              <p class="description">{{ m.description }}</p>
              <div class="mission-meta">
                <span>Nivel mínimo: <strong>{{ m.min_level }}</strong></span>
                @if (m.reward) { <span>Recompensa: <strong>{{ m.reward }}</strong></span> }
                @if (m.creator) { <span>DM: <strong>{{ m.creator.name }}</strong></span> }
              </div>
              @if (isDm) {
                <div class="actions">
                  <button class="btn ghost small" (click)="openForm(m)">Editar</button>
                  <button class="btn danger small" (click)="askRemove(m)">Arrancar aviso</button>
                </div>
              }
            </article>
          }
        </div>
      }
    </section>

    @if (formOpen()) {
      <div class="modal-backdrop" (click)="formOpen.set(false)">
        <form class="card modal parchment" [formGroup]="form" (ngSubmit)="save()" (click)="$event.stopPropagation()">
          <h2 class="title">{{ editing() ? 'Editar misión' : 'Nueva misión' }}</h2>
          <label>Título <input formControlName="title" /></label>
          <label>Descripción <textarea rows="5" formControlName="description"></textarea></label>
          <div class="grid-2">
            <label>Dificultad
              <select formControlName="difficulty">@for (d of difficulties; track d) { <option [value]="d">{{ diffLabels[d] }}</option> }</select>
            </label>
            <label>Estado
              <select formControlName="status">@for (s of statuses; track s) { <option [value]="s">{{ statusLabels[s] }}</option> }</select>
            </label>
            <label>Nivel mínimo <input type="number" min="1" max="20" formControlName="min_level" /></label>
            <label>Recompensa <input formControlName="reward" placeholder="Ej: 200 po y una espada +1" /></label>
          </div>
          @if (error()) { <div class="alert error">{{ error() }}</div> }
          <div class="actions">
            <button type="button" class="btn ghost" (click)="formOpen.set(false)">Cancelar</button>
            <button type="submit" class="btn primary" [disabled]="form.invalid || saving()">{{ saving() ? 'Guardando…' : 'Guardar' }}</button>
          </div>
        </form>
      </div>
    }

    @if (pendingDelete(); as target) {
      <div class="modal-backdrop" (click)="pendingDelete.set(null)">
        <div class="card modal confirm-modal" (click)="$event.stopPropagation()">
          <h2 class="title">¿Eliminar misión?</h2>
          <p class="muted">Vas a arrancar del tablón <strong>"{{ target.title }}"</strong>. Esta acción no se puede deshacer.</p>
          <div class="actions">
            <button type="button" class="btn ghost" (click)="pendingDelete.set(null)" [disabled]="deleting()">Cancelar</button>
            <button type="button" class="btn danger" (click)="confirmRemove()" [disabled]="deleting()">
              {{ deleting() ? 'Eliminando…' : 'Sí, eliminar' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class MissionsComponent implements OnInit {
  private api = inject(ApiService);
  isDm = inject(AuthService).hasRole('dungeon_master');

  diffLabels = DIFFICULTY_LABELS;
  statusLabels = STATUS_LABELS;
  difficulties = Object.keys(DIFFICULTY_LABELS) as Difficulty[];
  statuses = Object.keys(STATUS_LABELS) as MissionStatus[];

  missions = signal<Mission[]>([]);
  loading = signal(true);
  formOpen = signal(false);
  editing = signal<Mission | null>(null);
  saving = signal(false);
  error = signal('');
  pendingDelete = signal<Mission | null>(null);
  deleting = signal(false);

  form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', Validators.required],
    difficulty: ['media' as Difficulty, Validators.required],
    status: ['abierta' as MissionStatus, Validators.required],
    min_level: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    reward: [''],
  });

  ngOnInit() {
    this.api.missions().subscribe({
      next: (ms) => { this.missions.set(ms); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openForm(m: Mission | null) {
    this.editing.set(m);
    this.error.set('');
    this.saving.set(false);
    this.form.reset();
    if (m) this.form.patchValue({ ...m, reward: m.reward ?? '' });
    this.formOpen.set(true);
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const data = this.form.getRawValue();
    const m = this.editing();
    const req = m ? this.api.updateMission(m.id, data) : this.api.createMission(data);
    req.subscribe({
      next: (saved) => {
        this.missions.update((l) => (m ? l.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...l]));
        this.formOpen.set(false);
      },
      error: (e: HttpErrorResponse) => { this.error.set(errorMessage(e)); this.saving.set(false); },
    });
  }

  askRemove(m: Mission) {
    this.pendingDelete.set(m);
  }

  confirmRemove() {
    const m = this.pendingDelete();
    if (!m) return;
    this.deleting.set(true);
    this.api.deleteMission(m.id).subscribe({
      next: () => {
        this.missions.update((l) => l.filter((x) => x.id !== m.id));
        this.deleting.set(false);
        this.pendingDelete.set(null);
      },
      error: () => this.deleting.set(false),
    });
  }
}
