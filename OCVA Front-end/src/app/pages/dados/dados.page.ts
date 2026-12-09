import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonButtons,
  IonBackButton, IonItem, IonInput, IonLabel, IonButton, IonCard, IonCardContent,
  IonCardHeader, IonCardTitle, IonSelect, IonSelectOption, IonIcon, IonSpinner
} from '@ionic/angular/standalone';
import { UsuarioService } from 'src/app/services/usuario-service';
import { CodigoAcessoService } from 'src/app/services/codigo-acesso-service';
import { Usuario } from 'src/app/models/usuario';
import { NotificacoesService } from 'src/app/services/notificacoes-service';
import { INSTRUMENTOS } from 'src/app/constantes/instrumentos';
import { ToastController, NavController, AlertController, LoadingController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, closeCircleOutline, notifications, notificationsOffOutline } from 'ionicons/icons';
import { AppLayoutComponent } from 'src/app/components/app-layout/app-layout.component';


@Component({
  selector: 'app-dados',
  templateUrl: './dados.page.html',
  styleUrls: ['./dados.page.scss'],
  standalone: true,
  imports: [AppLayoutComponent, IonSpinner, IonIcon, IonSelect, IonSelectOption, IonLabel, IonInput, IonItem, IonBackButton, IonButtons, IonButton, IonContent, IonHeader, IonToolbar, IonCard, IonCardContent, IonCardHeader, IonCardTitle, CommonModule, FormsModule, ReactiveFormsModule, RouterLink]
})
export class DadosPage implements OnInit {
  private tipoSub: Subscription | null = null;
  usuario: Usuario | null = null;
  dadosOriginais: Usuario | null = null;
  formGroup: FormGroup;
  editando = false;
  validandoCodigo = false;
  codigoValidado = false;
  mensagemCodigo = '';
  codigoValido = false;


  constructor(
    private usuarioService: UsuarioService,
    private codigoAcessoService: CodigoAcessoService,
    private toastController: ToastController,
    private navController: NavController,
    private formBuilder: FormBuilder,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private notificacoes: NotificacoesService
  ) {
    addIcons({ checkmarkCircleOutline, closeCircleOutline, notifications, notificationsOffOutline });

    this.formGroup = this.formBuilder.group({
      'nome': ['', Validators.compose([Validators.required])],
      'login': ['', Validators.compose([Validators.required])],
      'senha': ['', Validators.compose([Validators.required])],
      'tipo': [''],
      'instrumentos': [[]],
      'codigoAcesso': ['']
    });
  }

  ngOnInit() {
    // Só a diretoria muda o tipo de perfil (a API também confere)
    if (this.usuarioService.buscarAutenticacao()?.tipo !== 'diretoria') {
      this.formGroup.get('tipo')?.disable();
    }
    const usuarioLogado = localStorage.getItem('usuarioAutenticado');
    if (usuarioLogado) {
      this.usuario = JSON.parse(usuarioLogado);
      this.formGroup.patchValue({
        nome: this.usuario?.nome,
        login: this.usuario?.login,
        senha: this.usuario?.senha,
        tipo: this.usuario?.tipo,
        instrumentos: this.instrumentosDoUsuario(),
        codigoAcesso: this.usuario?.codigoAcesso || ''
      });
    }

    // Limpa os instrumentos quando o tipo não é 'musico'
    this.tipoSub = this.formGroup.get('tipo')?.valueChanges.subscribe((val) => {
      if (val !== 'musico') {
        this.formGroup.get('instrumentos')?.setValue([]);
      }
    }) || null;
  }

  ionViewWillEnter() {
    const usuarioLogado = localStorage.getItem('usuarioAutenticado');
    if (usuarioLogado) {
      this.usuario = JSON.parse(usuarioLogado);
      this.formGroup.patchValue({
        nome: this.usuario?.nome,
        login: this.usuario?.login,
        senha: this.usuario?.senha,
        tipo: this.usuario?.tipo,
        instrumentos: this.instrumentosDoUsuario(),
        codigoAcesso: this.usuario?.codigoAcesso || ''
      });
    }
  }

  // Músicos cadastrados antes da lista só têm o campo "instrumento"
  private instrumentosDoUsuario(): string[] {
    if (this.usuario?.instrumentos?.length) {
      return this.usuario.instrumentos;
    }
    return this.usuario?.instrumento ? [this.usuario.instrumento] : [];
  }

  // Lista de instrumentos + os do usuário que não estão nela (para não sumirem do campo)
  get opcoesDeInstrumentos(): string[] {
    const extras = this.instrumentosDoUsuario().filter((nome) => !INSTRUMENTOS.includes(nome));
    return [...extras, ...INSTRUMENTOS];
  }

  ngOnDestroy(): void {
    this.tipoSub?.unsubscribe();
  }

  salvar() {
    if (!this.usuario) {
      this.exibirMensagem('Erro: Usuário não carregado!');
      return;
    }

    if (!this.formGroup.valid) {
      this.exibirMensagem('Por favor, preencha todos os campos obrigatórios!');
      return;
    }

    // getRawValue inclui o campo "tipo" mesmo travado
    const dados = this.formGroup.getRawValue();
    this.usuario.nome = dados.nome;
    this.usuario.login = dados.login;
    this.usuario.senha = dados.senha;
    this.usuario.tipo = dados.tipo;
    // O primeiro instrumento escolhido fica como principal
    const instrumentos: string[] = dados.instrumentos || [];
    this.usuario.instrumentos = instrumentos;
    this.usuario.instrumento = instrumentos[0] || '';
    this.usuario.codigoAcesso = dados.codigoAcesso;

    this.usuarioService.salvar(this.usuario).subscribe({
      next: (usuarioAtualizado) => {
        localStorage.setItem('usuarioAutenticado', JSON.stringify(usuarioAtualizado));
        this.exibirMensagem('Dados atualizados com sucesso!!!');

        this.dadosOriginais = { ...usuarioAtualizado };
        this.formGroup.patchValue(this.dadosOriginais);
        this.formGroup.disable({ emitEvent: false });

        this.navController.navigateBack('/inicio');
      },
      error: () => {
        this.exibirMensagem('Erro ao atualizar os dados do usuário!');
      }
    });
  }

  validarCodigo() {
    const codigo = this.formGroup.get('codigoAcesso')?.value?.trim();

    if (!codigo) {
      this.mensagemCodigo = 'Por favor, insira um código de acesso';
      this.codigoValido = false;
      this.codigoValidado = true;
      return;
    }

    if (codigo.length !== 8) {
      this.mensagemCodigo = 'O código deve conter 8 caracteres';
      this.codigoValido = false;
      this.codigoValidado = true;
      return;
    }

    this.validandoCodigo = true;

    this.codigoAcessoService.verificarDisponibilidade(codigo).subscribe({
      next: (resultado) => {
        this.validandoCodigo = false;
        if (resultado.disponivel) {
          this.codigoValido = true;
          this.mensagemCodigo = 'Código válido e disponível!';
          this.codigoValidado = true;
        } else {
          this.codigoValido = false;
          this.mensagemCodigo = resultado.mensagem || 'Código não disponível';
          this.codigoValidado = true;
        }
      },
      error: (erro) => {
        console.error('Erro ao validar código:', erro);
        this.validandoCodigo = false;
        this.codigoValido = false;
        this.mensagemCodigo = 'Erro ao validar código. Tente novamente.';
        this.codigoValidado = true;
      }
    });
  }

  usarCodigo() {
    const codigo = this.formGroup.get('codigoAcesso')?.value?.trim();

    if (!codigo || !this.codigoValido) {
      this.exibirMensagem('Por favor, valide o código primeiro');
      return;
    }

    this.alertController.create({
      header: 'Usar Código de Acesso',
      message: `Você deseja vincular o código ${codigo} a sua conta?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Vincular',
          handler: () => {
            this.executarUsoDoCodigoAsync(codigo);
          }
        }
      ]
    }).then(alert => alert.present());
  }

  private async executarUsoDoCodigoAsync(codigo: string) {
    const loading = await this.loadingController.create({
      message: 'Vinculando código...'
    });

    await loading.present();

    this.codigoAcessoService.validarEUsarCodigo(codigo, this.usuario?.id, this.usuario?.nome).subscribe({
      next: (codigoUsado) => {
        loading.dismiss();
        if (this.usuario) {
          this.usuario.codigoAcesso = codigoUsado.codigo;
          this.usuario.codigoAcessoId = codigoUsado.id;
          this.formGroup.patchValue({
            codigoAcesso: codigoUsado.codigo
          });
          this.codigoValidado = false;
          this.codigoValido = false;
          this.mensagemCodigo = '';
          this.exibirMensagem(`Código ${codigoUsado.codigo} vinculado com sucesso!`);
        }
      },
      error: (erro) => {
        console.error('Erro ao usar código:', erro);
        loading.dismiss();
        this.exibirMensagem('Erro ao vincular código. Ele pode estar expirado ou já em uso.');
      }
    });
  }

  async excluir() {
    const alert = await this.alertController.create({
      header: 'Confirmar Exclusão',
      message: 'Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            console.log('Exclusão cancelada');
          }
        },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {
            if (this.usuario) {
              this.usuarioService.excluir(this.usuario.id).subscribe({
                next: () => {
                  localStorage.removeItem('usuarioAutenticado');
                  this.exibirMensagem('Conta excluída com sucesso!');
                  this.navController.navigateRoot('/login');
                },
                error: () => {
                  this.exibirMensagem('Erro ao excluir a conta!');
                }
              });
            }
          }
        }
      ]
    });

    await alert.present();
  }

  // ---------- Notificações ----------

  salvandoNotificacao = false;

  // ativas, desligadas (dá para ativar), bloqueadas (só nas configurações do navegador) ou nao-suportadas
  get estadoNotificacao(): string {
    const permissao = this.notificacoes.permissao();
    if (permissao === 'nao-suportado') return 'nao-suportadas';
    if (permissao === 'denied') return 'bloqueadas';
    return this.notificacoes.estaAtivo(this.usuario?.id) ? 'ativas' : 'desligadas';
  }

  get textoNotificacao(): string {
    switch (this.estadoNotificacao) {
      case 'ativas': return 'Ativas neste aparelho. Você recebe avisos de ensaios, encontros e eventos.';
      case 'bloqueadas': return 'Bloqueadas neste navegador. Para receber, libere as notificações nas configurações do site (ícone ao lado do endereço) e recarregue a página.';
      case 'nao-suportadas': return 'Este navegador não aceita notificações.';
      default: return 'Desligadas neste aparelho.';
    }
  }

  async ativarNotificacoes() {
    if (!this.usuario?.id) return;
    this.salvandoNotificacao = true;
    try {
      await this.notificacoes.ativar(this.usuario.id);
      await this.notificacoes.enviarTeste(this.usuario.id);
      await this.exibirMensagem('Notificações ativadas! Você deve receber uma notificação de teste.');
    } catch (erro: any) {
      await this.exibirMensagem(erro?.message || 'Não foi possível ativar as notificações.');
    } finally {
      this.salvandoNotificacao = false;
    }
  }

  async desativarNotificacoes() {
    this.salvandoNotificacao = true;
    await this.notificacoes.desativar(true);
    this.salvandoNotificacao = false;
    await this.exibirMensagem('Notificações desativadas neste aparelho.');
  }

  async testarNotificacao() {
    if (!this.usuario?.id) return;
    this.salvandoNotificacao = true;
    try {
      const resultado = await this.notificacoes.enviarTeste(this.usuario.id);
      await this.exibirMensagem(resultado.enviados ? 'Notificação de teste enviada.' : 'Nenhuma notificação foi enviada.');
    } catch {
      await this.exibirMensagem('Não foi possível enviar o teste.');
    } finally {
      this.salvandoNotificacao = false;
    }
  }

  async sairDaConta() {
    // Este aparelho deixa de receber as notificações de quem saiu
    await this.notificacoes.desativar();
    this.usuarioService.encerrarAutenticacao();
    await this.exibirMensagem('Sessão encerrada com sucesso!');
    this.navController.navigateRoot('/login');
  }

  async cancelar() {
    this.navController.navigateBack('/inicio');
  }

  async exibirMensagem(texto: string) {
    const toast = await this.toastController.create({
      message: texto,
      duration: 1500
    });
    toast.present();
  }
  editar() {
    this.editando = true;
    this.formGroup.enable({ emitEvent: false });
  }

  cancelarEditar() {
    if (this.dadosOriginais) {
      this.formGroup.reset(this.dadosOriginais);
    }

    this.formGroup.disable({ emitEvent: false });
    this.editando = false;
  }
}

