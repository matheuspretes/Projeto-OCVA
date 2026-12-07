// Recado do mural de avisos
export interface Aviso {
  id: number;
  titulo: string;
  texto: string;
  autor?: { id: number; nome: string; tipo: string } | null;
  dataPublicacao: string;        // aaaa-mm-ddThh:mm:ss
  fixado: boolean;
  dataExpiracao?: string | null; // aaaa-mm-dd: último dia no mural
}

export interface AvisoRequest {
  id?: number;
  titulo: string;
  texto: string;
  autorId: number;
  fixado: boolean;
  dataExpiracao?: string | null;
}
