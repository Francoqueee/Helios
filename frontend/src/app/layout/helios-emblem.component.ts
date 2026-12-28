import { Component, input } from '@angular/core';

@Component({
  selector: 'app-helios-emblem',
  template: `
    <svg
      class="helios-emblem"
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="helios-gold" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f7dfa0" />
          <stop offset="50%" stop-color="#d4a64a" />
          <stop offset="100%" stop-color="#8f631c" />
        </linearGradient>
        <radialGradient id="helios-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff0c2" stop-opacity=".95" />
          <stop offset="65%" stop-color="#d4a64a" stop-opacity=".4" />
          <stop offset="100%" stop-color="#d4a64a" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Resplandor solar -->
      <circle cx="32" cy="30" r="21" fill="url(#helios-sun)" />

      <!-- Aro ornamental -->
      <circle cx="32" cy="30" r="18" stroke="url(#helios-gold)" stroke-width="1.5" stroke-opacity=".85" />
      <circle cx="32" cy="30" r="14" stroke="url(#helios-gold)" stroke-width=".9" stroke-dasharray="2.5 2.5" stroke-opacity=".6" />

      <!-- Rayos del sol (8 puntas cardinales y diagonales) -->
      <path
        d="M32 4 L34.2 12 L29.8 12 Z
           M32 56 L34.2 48 L29.8 48 Z
           M6 30 L14 27.8 L14 32.2 Z
           M58 30 L50 27.8 L50 32.2 Z
           M13.6 11.6 L20.5 16.5 L18.5 18.5 Z
           M50.4 11.6 L45.5 18.5 L43.5 16.5 Z
           M13.6 48.4 L18.5 41.5 L20.5 43.5 Z
           M50.4 48.4 L43.5 43.5 L45.5 41.5 Z"
        fill="url(#helios-gold)"
      />

      <!-- Espada vertical de Helios -->
      <path d="M32 10 L35 17 L34 40 L30 40 L29 17 Z" fill="url(#helios-gold)" stroke="#2a1c0c" stroke-width=".9" />
      <path d="M32 12 L32 39" stroke="#fff4d2" stroke-width="1" stroke-opacity=".75" />
      <!-- Guarda -->
      <path d="M22 40 Q32 43.5 42 40 L40 43.2 Q32 45.2 24 43.2 Z" fill="url(#helios-gold)" stroke="#2a1c0c" stroke-width=".8" />
      <!-- Empuñadura y pomo -->
      <rect x="30.2" y="43.5" width="3.6" height="9" rx="1.2" fill="#5c3a16" stroke="url(#helios-gold)" stroke-width=".9" />
      <circle cx="32" cy="54.5" r="2.7" fill="url(#helios-gold)" stroke="#2a1c0c" stroke-width=".8" />
    </svg>
  `,
})
export class HeliosEmblemComponent {
  size = input(28);
}
