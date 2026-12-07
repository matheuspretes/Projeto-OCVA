// Cálculos do Painel da diretoria (frequência e naipes).
// Mesmas regras da página do músico:
// - frequência no evento = ensaios do evento em que esteve presente ÷ ensaios realizados do evento;
// - frequência geral = presenças ÷ ensaios e eventos realizados em que foi escalado ou teve presença/falta.
import { Usuario } from '../models/usuario';
import { Ensaio } from '../models/ensaio';
import { Evento } from '../models/evento';
import { Encontro } from '../models/encontro';
import { EventoResumo } from '../models/evento-resumo';

export const LIMITE_BOM = 75;   // a partir daqui: verde
export const LIMITE_BAIXO = 50; // abaixo daqui: vermelho (frequência baixa)

export interface LinhaFrequencia {
  musico: Usuario;
  instrumento: string;
  eventoPresencas: number;
  eventoTotal: number;
  eventoPercentual: number | null; // null = não teve ensaio no evento escolhido
  geralPresencas: number;
  geralTotal: number;
  geralPercentual: number | null;  // null = ainda não participou de nada
}

export interface NaipeDoEnsaio {
  instrumento: string;
  confirmados: number;
  total: number;
}

export interface ProximoEnsaio {
  titulo: string;
  data: Date;
  evento?: string;
  naipes: NaipeDoEnsaio[];
}

// "m-3" = evento marcado 3, "e-5" = evento realizado 5
export function chaveDoEvento(evento: EventoResumo | null | undefined): string | null {
  return evento ? `${evento.marcado ? 'm' : 'e'}-${evento.id}` : null;
}

export function instrumentoPrincipal(musico: Usuario): string {
  return musico.instrumentos?.[0] || musico.instrumento || 'Sem instrumento';
}

export function percentual(parte: number, total: number): number | null {
  return total === 0 ? null : Math.round((parte / total) * 100);
}

// Ensaios que já aconteceram; com chave, só os daquele evento ("todos" = todos os eventos)
export function ensaiosRealizados(ensaios: Ensaio[], chaveEvento: string): Ensaio[] {
  const agora = new Date();
  return ensaios.filter((ensaio) => new Date(ensaio.data) <= agora
    && (chaveEvento === 'todos' || chaveDoEvento(ensaio.evento) === chaveEvento));
}

export function montarLinhas(musicos: Usuario[], ensaios: Ensaio[], eventos: Evento[], chaveEvento: string): LinhaFrequencia[] {
  const agora = new Date();
  const doEvento = ensaiosRealizados(ensaios, chaveEvento);
  const todosEnsaios = ensaiosRealizados(ensaios, 'todos');
  const eventosRealizados = eventos.filter((evento) => new Date(evento.data) <= agora);

  return musicos.map((musico) => {
    const eventoPresencas = doEvento.filter((ensaio) => contem(ensaio.presencas, musico.id)).length;

    // Geral: ensaios e eventos em que o músico estava (escalado, presente ou com falta)
    let geralPresencas = 0;
    let geralTotal = 0;
    for (const item of [...todosEnsaios, ...eventosRealizados] as { musicos?: any[]; presencas?: any[]; faltas?: any[] }[]) {
      const presente = contem(item.presencas, musico.id);
      if (presente || contem(item.musicos, musico.id) || contem(item.faltas, musico.id)) {
        geralTotal++;
        if (presente) {
          geralPresencas++;
        }
      }
    }

    return {
      musico,
      instrumento: instrumentoPrincipal(musico),
      eventoPresencas,
      eventoTotal: doEvento.length,
      eventoPercentual: percentual(eventoPresencas, doEvento.length),
      geralPresencas,
      geralTotal,
      geralPercentual: percentual(geralPresencas, geralTotal)
    };
  });
}

/**
 * Próximos ensaios marcados e, para cada naipe da orquestra, quantos confirmaram "Vou".
 * O naipe de cada músico é o instrumento principal dele.
 */
export function montarProximosEnsaios(encontros: Encontro[], musicos: Usuario[], limite: number): ProximoEnsaio[] {
  const totalPorNaipe = new Map<string, number>();
  for (const musico of musicos) {
    const naipe = instrumentoPrincipal(musico);
    totalPorNaipe.set(naipe, (totalPorNaipe.get(naipe) || 0) + 1);
  }
  const naipes = Array.from(totalPorNaipe.keys()).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  return encontros
    .filter((encontro) => (encontro.tipo?.nome || '').trim().toLowerCase() === 'ensaio')
    .slice(0, limite)
    .map((encontro) => ({
      titulo: encontro.titulo,
      data: new Date(`${encontro.data}T${(encontro.hora || '00:00').slice(0, 5)}`),
      evento: encontro.evento?.titulo,
      naipes: naipes.map((naipe) => ({
        instrumento: naipe,
        total: totalPorNaipe.get(naipe) || 0,
        confirmados: musicos.filter((musico) => instrumentoPrincipal(musico) === naipe
          && contem(encontro.interessados, musico.id)).length
      }))
    }));
}

function contem(lista: any[] | undefined, id: number): boolean {
  return (lista || []).some((item) => item?.id === id);
}
