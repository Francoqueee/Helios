import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { goldTotal } from '../core/dnd';
import { Character } from '../core/models';
import { CharacterCardComponent } from './character-card.component';

@Component({
  selector: 'app-my-characters',
  imports: [CharacterCardComponent, RouterLink],
  template: `
    <div class="page-header">
      <h1 class="title">Mis Personajes</h1>
      <div class="header-actions">
        @if (isDm()) {
          <div class="segmented" role="group" aria-label="Filtrar mis personajes">
            <button type="button" [class.active]="filter() === 'all'" (click)="filter.set('all')">Todos</button>
            <button type="button" [class.active]="filter() === 'playable'" (click)="filter.set('playable')">Jugables</button>
            <button type="button" [class.active]="filter() === 'npc'" (click)="filter.set('npc')">NPCs</button>
          </div>
        }
        @if (canCreatePlayable()) {
          <a class="btn primary" routerLink="/personajes/nuevo">
            {{ isDm() ? '+ Nuevo PJ principal' : '+ Nuevo personaje' }}
          </a>
        } @else {
          <span class="badge">Ya tenés tu PJ principal vivo (máx. 1)</span>
        }
        @if (isDm()) {
          <a class="btn ghost" routerLink="/personajes/nuevo" [queryParams]="{ tipo: 'npc' }">+ Nuevo NPC</a>
        }
      </div>
    </div>

    @if (loading()) { <p class="muted">Cargando…</p> }
    @else if (characters().length === 0) {
      <div class="card empty empty-illustrated">
        <div class="empty-sigil" aria-hidden="true">⚔️</div>
        <h3>Tu aventura está por comenzar</h3>
        <p class="muted">Todavía no creaste ningún personaje para la campaña.</p>
        <a class="btn primary" routerLink="/personajes/nuevo">Crear mi primer personaje</a>
      </div>
    } @else if (sorted().length === 0) {
      <div class="card empty empty-illustrated">
        <div class="empty-sigil" aria-hidden="true">🔍</div>
        <h3>Sin coincidencias</h3>
        <p class="muted">No tenés personajes cargados en este filtro.</p>
      </div>
    } @else {
      <div class="cards">
        @for (c of sorted(); track c.id) {
          <app-character-card [character]="c" [markPrincipal]="isDm()">
            <div class="actions">
              <a class="btn ghost small" [routerLink]="['/personajes', c.id]">{{ !c.is_npc && c.is_dead ? 'Ver hoja' : 'Abrir hoja' }}</a>
              <button class="btn danger small" (click)="askRemove(c)">Eliminar</button>
            </div>
          </app-character-card>
        }
      </div>
    }

    @if (pendingDelete(); as target) {
      <div class="modal-backdrop" (click)="pendingDelete.set(null)">
        <div class="card modal confirm-modal" (click)="$event.stopPropagation()">
          <h2 class="title">¿Eliminar a {{ target.name }}?</h2>
          <p class="muted">Esta acción borra la hoja y sus imágenes de forma permanente y no se puede deshacer.</p>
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
export class MyCharactersComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  characters = signal<Character[]>([]);
  loading = signal(true);
  filter = signal<'all' | 'playable' | 'npc'>('all');
  pendingDelete = signal<Character | null>(null);
  deleting = signal(false);

  isDm = computed(() => this.auth.hasRole('dungeon_master'));
  alivePlayable = computed(() => this.characters().find((c) => !c.is_npc && !c.is_dead) ?? null);
  canCreatePlayable = computed(() => !this.alivePlayable());
  sorted = computed(() => {
    const f = this.filter();
    return [...this.characters()]
      .filter((c) => (f === 'all' ? true : f === 'npc' ? c.is_npc : !c.is_npc))
      .sort((a, b) => {
        const rank = (c: Character) => (!c.is_npc && !c.is_dead ? 0 : c.is_npc ? 1 : 2);
        return rank(a) - rank(b);
      });
  });

  ngOnInit() {
    this.api.myCharacters().subscribe({
      next: (cs) => {
        this.characters.set(cs);
        const alive = cs.find((c) => !c.is_npc && !c.is_dead);
        this.auth.setGoldTotal(alive ? goldTotal(alive.sheet?.money) : 0);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  askRemove(c: Character) {
    this.pendingDelete.set(c);
  }

  confirmRemove() {
    const c = this.pendingDelete();
    if (!c) return;
    this.deleting.set(true);
    this.api.deleteCharacter(c.id).subscribe({
      next: () => {
        this.characters.update((l) => l.filter((x) => x.id !== c.id));
        if (!c.is_npc && !c.is_dead) this.auth.setGoldTotal(0);
        this.deleting.set(false);
        this.pendingDelete.set(null);
      },
      error: () => this.deleting.set(false),
    });
  }
}
