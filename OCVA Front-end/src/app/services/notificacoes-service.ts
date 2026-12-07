import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastController } from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';
import { initializeApp, getApps } from 'firebase/app';
import { Messaging, deleteToken, getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { environment } from 'src/environments/environment';

const CHAVE_TOKEN = 'tokenNotificacao';
const CHAVE_USUARIO = 'tokenNotificacaoUsuario';   // de quem é o token salvo neste navegador
const CHAVE_PERGUNTADO = 'notificacaoPerguntada';  // o site já pediu permissão uma vez
const CHAVE_DESLIGADO = 'notificacaoDesligada';    // a pessoa desativou em Meus Dados

/**
 * Notificações push com o Firebase Cloud Messaging.
 * - ativarAutomaticamente(): chamado no login e ao abrir o site; pede permissão uma única vez
 *   e, com a permissão dada, mantém o aparelho cadastrado sem a pessoa fazer nada;
 * - ativar(): ativa pelo botão em Meus Dados (pede permissão de novo, se preciso);
 * - desativar(): tira o aparelho da API (ao desativar ou sair da conta);
 * - com o site aberto, as notificações aparecem como aviso (toast) na tela.
 */
@Injectable({ providedIn: 'root' })
export class NotificacoesService {
  private readonly API_URL = `${environment.apiBaseUrl}/api/v1/notificacoes`;
  private messaging: Messaging | null = null;
  private ouvindo = false;

  constructor(private http: HttpClient, private toastController: ToastController) {}

  // O navegador aceita notificações push? (alguns, como o Safari antigo, não)
  async suportado(): Promise<boolean> {
    try {
      return 'Notification' in window && 'serviceWorker' in navigator && await isSupported();
    } catch {
      return false;
    }
  }

  // true quando este aparelho já está cadastrado para receber as notificações deste usuário
  estaAtivo(usuarioId?: number): boolean {
    const doUsuario = usuarioId === undefined || localStorage.getItem(CHAVE_USUARIO) === String(usuarioId);
    return !!localStorage.getItem(CHAVE_TOKEN) && doUsuario && this.permissao() === 'granted';
  }

  // 'granted' (permitido), 'denied' (bloqueado), 'default' (ainda não respondeu) ou 'nao-suportado'
  permissao(): string {
    return 'Notification' in window ? Notification.permission : 'nao-suportado';
  }

  /**
   * Ativa sem a pessoa precisar procurar um botão:
   * - permissão já dada: cadastra o aparelho em silêncio (se ainda não estiver cadastrado);
   * - ainda não respondeu: o navegador pergunta "Permitir notificações?" (só na primeira vez);
   * - bloqueou: não insiste (o navegador também não deixaria).
   */
  async ativarAutomaticamente(usuarioId: number): Promise<void> {
    try {
      if (!usuarioId || this.estaAtivo(usuarioId) || this.desligadoPelaPessoa() || !await this.suportado()) {
        this.ouvirComSiteAberto();
        return;
      }
      const permissao = this.permissao();
      if (permissao === 'denied') {
        return;
      }
      if (permissao === 'default') {
        if (localStorage.getItem(CHAVE_PERGUNTADO)) {
          return;
        }
        localStorage.setItem(CHAVE_PERGUNTADO, 'sim');
      }
      await this.ativarAparelho(usuarioId);
    } catch (erro) {
      console.warn('Notificações não ativadas automaticamente.', erro);
    }
  }

  // true quando a pessoa desativou as notificações em Meus Dados (a ativação automática respeita)
  desligadoPelaPessoa(): boolean {
    return localStorage.getItem(CHAVE_DESLIGADO) === 'sim';
  }

  async ativar(usuarioId: number): Promise<void> {
    localStorage.removeItem(CHAVE_DESLIGADO);
    try {
      await this.ativarAparelho(usuarioId);
    } catch (erro: any) {
      throw new Error(this.traduzirErro(erro));
    }
  }

  // Erros do Firebase vêm em inglês técnico; aqui viram mensagens para o usuário
  private traduzirErro(erro: any): string {
    const codigo: string = erro?.code || '';
    if (codigo === 'messaging/permission-blocked' || codigo === 'messaging/permission-default') {
      return 'As notificações estão bloqueadas neste navegador. Libere em Configurações do site e tente de novo.';
    }
    if (codigo.startsWith('messaging/')) {
      return 'Não foi possível ativar as notificações agora. Tente de novo em instantes.';
    }
    return erro?.message || 'Não foi possível ativar as notificações.';
  }

  private async ativarAparelho(usuarioId: number): Promise<void> {
    if (!await this.suportado()) {
      throw new Error('Este navegador não aceita notificações.');
    }
    const permissao = await Notification.requestPermission();
    if (permissao !== 'granted') {
      throw new Error('As notificações foram bloqueadas. Libere nas configurações do navegador.');
    }

    const registro = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    const token = await this.comLimiteDeTempo(getToken(this.iniciarMessaging(), {
      vapidKey: environment.vapidKey,
      serviceWorkerRegistration: registro
    }), 20000, 'O Firebase não respondeu. Verifique a internet e tente de novo.');
    if (!token) {
      throw new Error('Não foi possível gerar o token deste aparelho.');
    }

    await firstValueFrom(this.http.post(`${this.API_URL}/dispositivos`, { musicoId: usuarioId, token }));
    localStorage.setItem(CHAVE_TOKEN, token);
    localStorage.setItem(CHAVE_USUARIO, String(usuarioId));
    this.ouvirComSiteAberto();
  }

  /**
   * Tira o aparelho da API.
   * pelaPessoa = true: desativado em Meus Dados (fica desligado até ativar de novo);
   * pelaPessoa = false: ao sair da conta (o próximo login ativa de novo automaticamente).
   */
  async desativar(pelaPessoa = false): Promise<void> {
    if (pelaPessoa) {
      localStorage.setItem(CHAVE_DESLIGADO, 'sim');
    }
    const token = localStorage.getItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
    if (!token) {
      return;
    }
    try {
      await firstValueFrom(this.http.post(`${this.API_URL}/dispositivos/remover`, { token }));
      await deleteToken(this.iniciarMessaging());
    } catch (erro) {
      console.error('Não foi possível remover o aparelho das notificações.', erro);
    }
  }

  // Manda uma notificação de teste para os aparelhos do usuário
  async enviarTeste(usuarioId: number): Promise<{ ativo: boolean; enviados: number }> {
    return firstValueFrom(this.http.post<{ ativo: boolean; enviados: number }>(`${this.API_URL}/teste/${usuarioId}`, {}));
  }

  // Com o site aberto, o navegador não mostra a notificação sozinho: mostramos um aviso na tela
  async ouvirComSiteAberto(): Promise<void> {
    if (this.ouvindo || !this.estaAtivo() || !await this.suportado()) {
      return;
    }
    this.ouvindo = true;
    onMessage(this.iniciarMessaging(), async (mensagem) => {
      const dados = mensagem.data || {};
      const toast = await this.toastController.create({
        header: dados['titulo'] || 'OCVA',
        message: dados['corpo'] || '',
        duration: 6000,
        position: 'top',
        color: 'dark'
      });
      await toast.present();
    });
  }

  // Desiste se a tarefa demorar mais que o limite (evita ficar "Ativando..." para sempre)
  private comLimiteDeTempo<T>(tarefa: Promise<T>, milissegundos: number, mensagem: string): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const relogio = setTimeout(() => reject(new Error(mensagem)), milissegundos);
      tarefa.then(
        (valor) => { clearTimeout(relogio); resolve(valor); },
        (erro) => { clearTimeout(relogio); reject(erro); }
      );
    });
  }

  private iniciarMessaging(): Messaging {
    if (!this.messaging) {
      const app = getApps().length ? getApps()[0] : initializeApp(environment.firebase);
      this.messaging = getMessaging(app);
    }
    return this.messaging;
  }
}
