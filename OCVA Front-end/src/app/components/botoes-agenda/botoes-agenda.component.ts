import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calendarOutline, downloadOutline } from 'ionicons/icons';

/**
 * Botões "Google Agenda" e "Outra agenda (.ics)" de um ensaio, encontro ou evento.
 * O Google Agenda abre já preenchido; a pessoa só clica em Salvar.
 * O arquivo .ics funciona na agenda do iPhone, no Outlook e em outras.
 *
 * Uso: <app-botoes-agenda [titulo]="..." [inicio]="'2026-12-14T19:40'" [local]="..." [descricao]="..."></app-botoes-agenda>
 */
@Component({
  selector: 'app-botoes-agenda',
  standalone: true,
  imports: [CommonModule, IonIcon],
  template: `
    <div class="botoes-agenda" (click)="$event.stopPropagation()">
      <a class="botao-agenda" [href]="linkGoogle" target="_blank" rel="noopener">
        <ion-icon name="calendar-outline"></ion-icon> Google Agenda
      </a>
      <button type="button" class="botao-agenda" (click)="baixarIcs()">
        <ion-icon name="download-outline"></ion-icon> Outra agenda
      </button>
    </div>
  `,
  styles: [`
    .botoes-agenda { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .botao-agenda {
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px;
      border: 1px solid #3a3d44; border-radius: 16px; background: transparent;
      color: #d8ad3f; font: inherit; font-size: .78rem; font-weight: 600; text-decoration: none; cursor: pointer;
    }
    .botao-agenda:hover { border-color: #d8ad3f; }
  `]
})
export class BotoesAgendaComponent {
  @Input() titulo = '';
  @Input() inicio: string | Date = '';     // ex.: "2026-12-14T19:40" (horário de Brasília do aparelho)
  @Input() duracaoMinutos = 120;           // ensaios e eventos: 2 horas por padrão
  @Input() local?: string;
  @Input() descricao?: string;

  constructor() {
    addIcons({ calendarOutline, downloadOutline });
  }

  private get dataInicio(): Date {
    return this.inicio instanceof Date ? this.inicio : new Date(this.inicio);
  }

  private get dataFim(): Date {
    return new Date(this.dataInicio.getTime() + this.duracaoMinutos * 60000);
  }

  // Link do Google Agenda já preenchido (datas em UTC, o Google converte para o fuso da pessoa)
  get linkGoogle(): string {
    const parametros = new URLSearchParams({
      action: 'TEMPLATE',
      text: this.titulo,
      dates: `${formatoUtc(this.dataInicio)}/${formatoUtc(this.dataFim)}`,
      details: this.descricao || '',
      location: this.local || ''
    });
    return `https://calendar.google.com/calendar/render?${parametros.toString()}`;
  }

  // Baixa um arquivo .ics (formato padrão de agenda)
  baixarIcs() {
    const linhas = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//OCVA//Agenda//PT-BR',
      'BEGIN:VEVENT',
      `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@ocva`,
      `DTSTAMP:${formatoUtc(new Date())}`,
      `DTSTART:${formatoUtc(this.dataInicio)}`,
      `DTEND:${formatoUtc(this.dataFim)}`,
      `SUMMARY:${escaparIcs(this.titulo)}`,
      `DESCRIPTION:${escaparIcs(this.descricao || '')}`,
      `LOCATION:${escaparIcs(this.local || '')}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    const arquivo = new Blob([linhas.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(arquivo);
    link.download = `${this.titulo || 'ocva'}.ics`.replace(/[\\/:*?"<>|]/g, '');
    link.click();
    URL.revokeObjectURL(link.href);
  }
}

// 2026-12-14T22:40:00.000Z -> 20261214T224000Z
function formatoUtc(data: Date): string {
  return data.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

// No .ics, vírgula, ponto e vírgula, barra e quebra de linha precisam de escape
function escaparIcs(texto: string): string {
  return texto.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}
