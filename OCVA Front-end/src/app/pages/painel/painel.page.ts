import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButton, IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowDownOutline, arrowUpOutline, printOutline } from 'ionicons/icons';
import { forkJoin } from 'rxjs';

import { AppLayoutComponent } from 'src/app/components/app-layout/app-layout.component';
import { Usuario } from 'src/app/models/usuario';
import { Ensaio } from 'src/app/models/ensaio';
import { Evento } from 'src/app/models/evento';
import { UsuarioService } from 'src/app/services/usuario-service';
import { EnsaiosService } from 'src/app/services/ensaios-service';
import { EventosService } from 'src/app/services/eventos-service';
import { EventosMarcadosService } from 'src/app/services/eventos-marcados-service';
import { EncontrosService } from 'src/app/services/encontros-service';
import {
  LIMITE_BAIXO, LIMITE_BOM, LinhaFrequencia, ProximoEnsaio,
  ensaiosRealizados, montarLinhas, montarProximosEnsaios
} from 'src/app/services/relatorio-frequencia';

type Coluna = 'nome' | 'instrumento' | 'evento' | 'geral';

/**
 * Painel da diretoria: frequência de todos os músicos e naipes dos próximos ensaios,
 * com versão para imprimir ou salvar em PDF.
 */
@Component({
  selector: 'app-painel',
  templateUrl: './painel.page.html',
  styleUrls: ['./painel.page.scss'],
  standalone: true,
  imports: [AppLayoutComponent, CommonModule, FormsModule, IonButton, IonIcon, IonSpinner]
})
export class PainelPage implements OnInit {
  readonly limiteBom = LIMITE_BOM;
  readonly limiteBaixo = LIMITE_BAIXO;

  carregando = true;
  podeAcessar = false;

  // Dados carregados da API
  private musicos: Usuario[] = [];
  private ensaios: Ensaio[] = [];
  private eventos: Evento[] = [];

  // Filtro de evento: "e-5" (realizado), "m-3" (marcado) ou "todos"
  opcoesDeEvento: { chave: string; titulo: string }[] = [];
  eventoEscolhido = 'todos';

  linhas: LinhaFrequencia[] = [];
  proximosEnsaios: ProximoEnsaio[] = [];

  // Ordenação: por padrão, menor frequência no evento primeiro (os vermelhos no topo)
  colunaOrdem: Coluna = 'evento';
  ordemCrescente = true;

  constructor(
    private usuarioService: UsuarioService,
    private ensaiosService: EnsaiosService,
    private eventosService: EventosService,
    private eventosMarcadosService: EventosMarcadosService,
    private encontrosService: EncontrosService
  ) {
    addIcons({ arrowDownOutline, arrowUpOutline, printOutline });
  }

  ngOnInit() {
    const usuario = this.usuarioService.buscarAutenticacao();
    this.podeAcessar = usuario?.tipo === 'maestro' || usuario?.tipo === 'diretoria';
    if (!this.podeAcessar) {
      this.carregando = false;
      return;
    }

    forkJoin({
      usuarios: this.usuarioService.listar(),
      ensaios: this.ensaiosService.listar(),
      eventos: this.eventosService.listar(),
      marcados: this.eventosMarcadosService.listar(),
      encontros: this.encontrosService.listar()
    }).subscribe({
      next: ({ usuarios, ensaios, eventos, marcados, encontros }) => {
        // Só músicos ativos entram no painel
        this.musicos = usuarios.filter((u) => (u.tipo || '').toLowerCase() === 'musico' && u.ativo !== false);
        this.ensaios = ensaios;
        this.eventos = eventos;

        this.montarOpcoesDeEvento(eventos, marcados);
        this.proximosEnsaios = montarProximosEnsaios(encontros, this.musicos, 5);
        this.atualizarTabela();
        this.carregando = false;
      },
      error: () => this.carregando = false
    });
  }

  // Eventos realizados (mais recente primeiro) e depois os marcados; começa no último realizado com ensaios
  private montarOpcoesDeEvento(eventos: Evento[], marcados: { id?: number; titulo: string; data: string }[]) {
    const realizados = [...eventos].sort((a, b) => (b.data || '').localeCompare(a.data || ''));
    this.opcoesDeEvento = [
      ...realizados.map((e) => ({ chave: `e-${e.id}`, titulo: `${e.titulo || 'Evento'} (realizado)` })),
      ...marcados.map((e) => ({ chave: `m-${e.id}`, titulo: `${e.titulo} (marcado)` }))
    ];

    const comEnsaios = this.opcoesDeEvento.find((opcao) => ensaiosRealizados(this.ensaios, opcao.chave).length > 0);
    this.eventoEscolhido = comEnsaios ? comEnsaios.chave : 'todos';
  }

  atualizarTabela() {
    this.linhas = montarLinhas(this.musicos, this.ensaios, this.eventos, this.eventoEscolhido);
    this.ordenar();
  }

  // ---------- Ordenação ----------

  ordenarPor(coluna: Coluna) {
    if (this.colunaOrdem === coluna) {
      this.ordemCrescente = !this.ordemCrescente;
    } else {
      this.colunaOrdem = coluna;
      this.ordemCrescente = true;
    }
    this.ordenar();
  }

  private ordenar() {
    const sinal = this.ordemCrescente ? 1 : -1;
    this.linhas = [...this.linhas].sort((a, b) => {
      switch (this.colunaOrdem) {
        case 'nome': return sinal * a.musico.nome.localeCompare(b.musico.nome, 'pt-BR');
        case 'instrumento': return sinal * a.instrumento.localeCompare(b.instrumento, 'pt-BR');
        case 'evento': return compararPercentual(a.eventoPercentual, b.eventoPercentual, sinal);
        default: return compararPercentual(a.geralPercentual, b.geralPercentual, sinal);
      }
    });
  }

  // ---------- Textos e cores ----------

  get tituloEvento(): string {
    return this.opcoesDeEvento.find((o) => o.chave === this.eventoEscolhido)?.titulo || 'Todos os eventos';
  }

  get totalEnsaiosDoEvento(): number {
    return this.linhas[0]?.eventoTotal || 0;
  }

  // verde (bom), amarelo (médio), vermelho (baixo) ou cinza (sem dados)
  classe(percentual: number | null): string {
    if (percentual === null) return 'sem-dados';
    if (percentual >= LIMITE_BOM) return 'bom';
    if (percentual >= LIMITE_BAIXO) return 'medio';
    return 'baixo';
  }

  texto(presencas: number, total: number, percentual: number | null): string {
    return percentual === null ? '—' : `${presencas} de ${total} · ${percentual}%`;
  }

  classeNaipe(confirmados: number, total: number): string {
    if (confirmados === 0) return 'baixo';
    if (confirmados < total) return 'medio';
    return 'bom';
  }

  formatarData(data: Date): string {
    const dia = data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
    const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h');
    return `${dia} · ${hora}`;
  }

  // ---------- Imprimir / salvar PDF ----------

  /**
   * Abre uma janela só com o relatório (sem menu nem botões) e chama a impressão do navegador.
   * Ali dá para imprimir ou escolher "Salvar como PDF".
   */
  imprimir() {
    const janela = window.open('', '_blank');
    if (!janela) {
      alert('O navegador bloqueou a janela do relatório. Permita pop-ups para este site e tente de novo.');
      return;
    }
    janela.document.write(this.htmlDoRelatorio());
    janela.document.close();
    janela.focus();
    janela.onload = () => janela.print();
  }

  private htmlDoRelatorio(): string {
    const geradoEm = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const linhasTabela = this.linhas.map((l) => `
      <tr>
        <td>${esc(l.musico.nome)}</td>
        <td>${esc(l.instrumento)}</td>
        <td class="${this.classe(l.eventoPercentual)}">${this.texto(l.eventoPresencas, l.eventoTotal, l.eventoPercentual)}</td>
        <td class="${this.classe(l.geralPercentual)}">${this.texto(l.geralPresencas, l.geralTotal, l.geralPercentual)}</td>
      </tr>`).join('');

    const ensaios = this.proximosEnsaios.map((e) => `
      <h3>${esc(e.titulo)} — ${esc(this.formatarData(e.data))}${e.evento ? ` · ${esc(e.evento)}` : ''}</h3>
      <p class="naipes">${e.naipes.map((n) =>
        `<span class="${this.classeNaipe(n.confirmados, n.total)}">${esc(n.instrumento)}: ${n.confirmados} de ${n.total}</span>`).join('')}</p>`).join('');

    return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>OCVA - Relatório de frequência</title>
<style>
  body { font-family: Arial, sans-serif; color: #111; margin: 24px; }
  h1 { margin: 0 0 4px; font-size: 20px; }
  h2 { margin: 24px 0 8px; font-size: 15px; }
  h3 { margin: 12px 0 4px; font-size: 13px; }
  .sub { margin: 0; color: #555; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { padding: 6px 8px; border-bottom: 1px solid #ccc; text-align: left; }
  th { background: #f0f0f0; }
  .bom { color: #1d7a46; font-weight: bold; }
  .medio { color: #9a6700; font-weight: bold; }
  .baixo { color: #b42318; font-weight: bold; }
  .sem-dados { color: #888; }
  .naipes { margin: 0; font-size: 12px; }
  .naipes span { display: inline-block; margin: 0 12px 4px 0; }
  .legenda { font-size: 11px; color: #555; margin-top: 6px; }
</style></head>
<body>
  <h1>OCVA — Relatório de frequência</h1>
  <p class="sub">Evento: ${esc(this.tituloEvento)} · ${this.totalEnsaiosDoEvento} ensaio(s) realizado(s) · Gerado em ${esc(geradoEm)}</p>

  <h2>Frequência dos músicos</h2>
  <table>
    <thead><tr><th>Músico</th><th>Instrumento</th><th>Ensaios do evento</th><th>Geral</th></tr></thead>
    <tbody>${linhasTabela}</tbody>
  </table>
  <p class="legenda">Verde: ${LIMITE_BOM}% ou mais · Amarelo: ${LIMITE_BAIXO}% a ${LIMITE_BOM - 1}% · Vermelho: abaixo de ${LIMITE_BAIXO}%</p>

  <h2>Naipes nos próximos ensaios (confirmaram "Vou")</h2>
  ${ensaios || '<p class="sub">Nenhum ensaio marcado.</p>'}
</body></html>`;
  }
}

// Sem dados (null) sempre no fim da lista
function compararPercentual(a: number | null, b: number | null, sinal: number): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return sinal * (a - b);
}

// Evita que nomes com < ou & quebrem o HTML do relatório
function esc(texto: string): string {
  return (texto || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
