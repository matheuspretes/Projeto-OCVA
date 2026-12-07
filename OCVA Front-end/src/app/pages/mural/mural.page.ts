import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertController, ToastController } from '@ionic/angular/standalone';
import { IonButton, IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, megaphoneOutline, pin, timeOutline, trashOutline } from 'ionicons/icons';

import { AppLayoutComponent } from 'src/app/components/app-layout/app-layout.component';
import { Aviso, AvisoRequest } from 'src/app/models/aviso';
import { AvisosService } from 'src/app/services/avisos-service';
import { UsuarioService } from 'src/app/services/usuario-service';

/** Mural de avisos: todos leem; diretoria e maestros publicam, editam e apagam. */
@Component({
  selector: 'app-mural',
  templateUrl: './mural.page.html',
  styleUrls: ['./mural.page.scss'],
  standalone: true,
  imports: [AppLayoutComponent, CommonModule, FormsModule, IonButton, IonIcon, IonSpinner]
})
export class MuralPage implements OnInit {
  avisos: Aviso[] = [];
  carregando = true;
  salvando = false;
  usuario: any = null;

  // Formulário (novo aviso ou edição)
  mostrarFormulario = false;
  editandoId: number | null = null;
  titulo = '';
  texto = '';
  fixado = false;
  dataExpiracao = '';
  hoje = this.dataLocal(new Date());

  constructor(
    private avisosService: AvisosService,
    private usuarioService: UsuarioService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ createOutline, megaphoneOutline, pin, timeOutline, trashOutline });
  }

  ngOnInit() {
    this.usuario = this.usuarioService.buscarAutenticacao();
    this.carregar();
  }

  carregar() {
    this.carregando = true;
    this.avisosService.listar().subscribe({
      next: (avisos) => {
        this.avisos = avisos;
        this.carregando = false;
      },
      error: () => {
        this.carregando = false;
        this.mostrarToast('Não foi possível carregar o mural.', 'danger');
      }
    });
  }

  podePublicar(): boolean {
    return this.usuario?.tipo === 'maestro' || this.usuario?.tipo === 'diretoria';
  }

  // ---------- Formulário ----------

  novoAviso() {
    this.limparFormulario();
    this.mostrarFormulario = true;
  }

  editar(aviso: Aviso) {
    this.editandoId = aviso.id;
    this.titulo = aviso.titulo;
    this.texto = aviso.texto;
    this.fixado = aviso.fixado;
    this.dataExpiracao = aviso.dataExpiracao || '';
    this.mostrarFormulario = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelar() {
    this.limparFormulario();
    this.mostrarFormulario = false;
  }

  salvar() {
    if (!this.titulo.trim() || !this.texto.trim()) {
      this.mostrarToast('Preencha o título e o texto do aviso.', 'warning');
      return;
    }
    const aviso: AvisoRequest = {
      id: this.editandoId ?? undefined,
      titulo: this.titulo.trim(),
      texto: this.texto.trim(),
      autorId: this.usuario?.id,
      fixado: this.fixado,
      dataExpiracao: this.dataExpiracao || null
    };
    const requisicao = this.editandoId ? this.avisosService.editar(aviso) : this.avisosService.salvar(aviso);

    this.salvando = true;
    requisicao.subscribe({
      next: () => {
        this.mostrarToast(this.editandoId ? 'Aviso atualizado.' : 'Aviso publicado! Todos foram notificados.', 'success');
        this.salvando = false;
        this.cancelar();
        this.carregar();
      },
      error: (erro) => {
        this.salvando = false;
        this.mostrarToast(erro?.error?.message || 'Não foi possível salvar o aviso.', 'danger');
      }
    });
  }

  async excluir(aviso: Aviso) {
    const alert = await this.alertController.create({
      header: 'Apagar aviso',
      message: `Tem certeza que deseja apagar "${aviso.titulo}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Apagar',
          role: 'destructive',
          handler: () => {
            this.avisosService.excluir(aviso.id, this.usuario?.id).subscribe({
              next: () => {
                this.mostrarToast('Aviso apagado.', 'medium');
                this.carregar();
              },
              error: (erro) => this.mostrarToast(erro?.error?.message || 'Não foi possível apagar o aviso.', 'danger')
            });
          }
        }
      ]
    });
    await alert.present();
  }

  // ---------- Formatação ----------

  formatarPublicacao(data: string): string {
    const d = new Date(data);
    const dia = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h');
    return `${dia} às ${hora}`;
  }

  formatarDia(data: string): string {
    const [ano, mes, dia] = data.slice(0, 10).split('-');
    return `${dia}/${mes}/${ano}`;
  }

  private limparFormulario() {
    this.editandoId = null;
    this.titulo = '';
    this.texto = '';
    this.fixado = false;
    this.dataExpiracao = '';
  }

  private dataLocal(data: Date): string {
    return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`;
  }

  private async mostrarToast(message: string, color: string) {
    const toast = await this.toastController.create({ message, duration: 2500, color });
    await toast.present();
  }
}
