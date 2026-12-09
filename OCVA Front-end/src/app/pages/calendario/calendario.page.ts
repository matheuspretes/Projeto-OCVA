import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons';
import { catchError, forkJoin, of } from 'rxjs';

import { AppLayoutComponent } from 'src/app/components/app-layout/app-layout.component';
import { EncontrosService } from 'src/app/services/encontros-service';
import { EnsaiosService } from 'src/app/services/ensaios-service';
import { EventosService } from 'src/app/services/eventos-service';
import { EventosMarcadosService } from 'src/app/services/eventos-marcados-service';

type Tipo = 'ensaio' | 'encontro' | 'evento';

// Um compromisso no calendário (ensaio, encontro ou evento; já aconteceu ou não)
interface ItemCalendario {
  titulo: string;
  tipo: Tipo;
  rotulo: string;   // ex.: "Ensaio", "Reunião", "Evento"
  data: Date;
  link: any[];      // página aberta ao clicar
}

interface Dia {
  data: Date;
  doMes: boolean;   // false = dia do mês anterior/seguinte (só para completar a grade)
  itens: ItemCalendario[];
}

/** Calendário mensal com todos os ensaios, encontros e eventos da orquestra. */
@Component({
  selector: 'app-calendario',
  templateUrl: './calendario.page.html',
  styleUrls: ['./calendario.page.scss'],
  standalone: true,
  imports: [AppLayoutComponent, CommonModule, IonIcon, IonSpinner]
})
export class CalendarioPage implements OnInit {
  readonly diasDaSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  readonly limitePorDia = 3;

  carregando = true;
  mesAtual = primeiroDoMes(new Date());
  semanas: Dia[][] = [];
  diaEscolhido: Dia | null = null;

  private itens: ItemCalendario[] = [];

  constructor(
    private encontrosService: EncontrosService,
    private ensaiosService: EnsaiosService,
    private eventosService: EventosService,
    private eventosMarcadosService: EventosMarcadosService,
    private router: Router
  ) {
    addIcons({ chevronBackOutline, chevronForwardOutline });
  }

  ngOnInit() {
    const ouVazio = <T>(lista: any) => lista.pipe(catchError(() => of([] as T[])));
    forkJoin({
      encontros: ouVazio(this.encontrosService.listar()),
      encontrosPassados: ouVazio(this.encontrosService.listarPassados()),
      ensaios: ouVazio(this.ensaiosService.listar()),
      eventos: ouVazio(this.eventosService.listar()),
      marcados: ouVazio(this.eventosMarcadosService.listar())
    }).subscribe((dados: any) => {
      this.itens = [
        // Encontros ainda guardados como encontro (futuros e reuniões que já passaram)
        ...[...dados.encontros, ...dados.encontrosPassados].map((e: any) => {
          const ehEnsaio = (e.tipo?.nome || '').toLowerCase() === 'ensaio';
          return {
            titulo: e.titulo,
            tipo: (ehEnsaio ? 'ensaio' : 'encontro') as Tipo,
            rotulo: e.tipo?.nome || 'Encontro',
            data: new Date(`${e.data}T${(e.hora || '00:00').slice(0, 5)}`),
            link: [ehEnsaio ? '/ensaios' : '/encontros']
          };
        }),
        // Ensaios registrados
        ...dados.ensaios.map((e: any) => ({
          titulo: e.titulo || 'Ensaio',
          tipo: ((e.tipo || 'ensaio').toLowerCase() === 'ensaio' ? 'ensaio' : 'encontro') as Tipo,
          rotulo: e.tipo || 'Ensaio',
          data: new Date(e.data),
          link: ['/ensaios', e.id]
        })),
        // Eventos que já aconteceram e eventos marcados
        ...dados.eventos.map((e: any) => ({
          titulo: e.titulo || 'Evento', tipo: 'evento' as Tipo, rotulo: 'Evento',
          data: new Date(e.data), link: ['/eventos', e.id]
        })),
        ...dados.marcados.map((e: any) => ({
          titulo: e.titulo, tipo: 'evento' as Tipo, rotulo: 'Evento',
          data: new Date(`${e.data}T${(e.hora || '00:00').slice(0, 5)}`), link: ['/eventos']
        }))
      ].sort((a, b) => a.data.getTime() - b.data.getTime());

      this.montarMes();
      this.carregando = false;
    });
  }

  // ---------- Navegação entre meses ----------

  mudarMes(quantos: number) {
    this.mesAtual = new Date(this.mesAtual.getFullYear(), this.mesAtual.getMonth() + quantos, 1);
    this.montarMes();
  }

  irParaHoje() {
    this.mesAtual = primeiroDoMes(new Date());
    this.montarMes();
  }

  get tituloDoMes(): string {
    const texto = this.mesAtual.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  // Grade de semanas (domingo a sábado), completando com dias dos meses vizinhos
  private montarMes() {
    const inicio = new Date(this.mesAtual);
    inicio.setDate(1 - inicio.getDay());

    this.semanas = [];
    const dia = new Date(inicio);
    do {
      const semana: Dia[] = [];
      for (let i = 0; i < 7; i++) {
        semana.push({
          data: new Date(dia),
          doMes: dia.getMonth() === this.mesAtual.getMonth(),
          itens: this.itens.filter((item) => mesmoDia(item.data, dia))
        });
        dia.setDate(dia.getDate() + 1);
      }
      this.semanas.push(semana);
    } while (dia.getMonth() === this.mesAtual.getMonth());

    // Começa mostrando o dia de hoje (no mês atual) ou nenhum dia escolhido
    const hoje = ([] as Dia[]).concat(...this.semanas).find((d: Dia) => d.doMes && mesmoDia(d.data, new Date()));
    this.diaEscolhido = hoje && hoje.itens.length ? hoje : null;
  }

  // ---------- Dia escolhido ----------

  escolher(dia: Dia) {
    this.diaEscolhido = dia;
  }

  abrir(item: ItemCalendario) {
    this.router.navigate(item.link);
  }

  ehHoje(data: Date): boolean {
    return mesmoDia(data, new Date());
  }

  ehEscolhido(dia: Dia): boolean {
    return !!this.diaEscolhido && mesmoDia(this.diaEscolhido.data, dia.data);
  }

  hora(data: Date): string {
    return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h');
  }

  dataPorExtenso(data: Date): string {
    const texto = data.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }
}

function primeiroDoMes(data: Date): Date {
  return new Date(data.getFullYear(), data.getMonth(), 1);
}

function mesmoDia(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
