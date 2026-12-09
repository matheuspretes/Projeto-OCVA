import { Routes } from '@angular/router';
import { logadoGuard } from './services/logado.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'inicio',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/inicio/inicio.page').then( m => m.InicioPage)
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'cadastro',
    loadComponent: () => import('./pages/cadastro/cadastro.page').then( m => m.CadastroPage)
  },
  {
    path: 'dados',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/dados/dados.page').then( m => m.DadosPage)
  },
  {
    path: 'codigos-acesso',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/codigos-acesso/codigos-acesso.page').then( m => m.CodigosAcessoPage)
  },
  {
    // Arquivo > Encontros: reuniões e outros tipos (sem os ensaios)
    path: 'encontros',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/encontros/encontros.page').then( m => m.EncontrosPage),
    data: { modo: 'encontros' }
  },
  {
    // Arquivo > Ensaios: a mesma página, mostrando só os ensaios
    path: 'ensaios',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/encontros/encontros.page').then( m => m.EncontrosPage),
    data: { modo: 'ensaios' }
  },
  {
    path: 'ensaios/:id',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/ensaio-detalhe/ensaio-detalhe.page').then( m => m.EnsaioDetalhePage)
  },
  {
    path: 'criar-ensaio',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/criar-ensaio/criar-ensaio.page').then( m => m.CriarEnsaioPage)
  },
  {
    path: 'marcar-encontro',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/marcar-encontro/marcar-encontro.page').then( m => m.MarcarEncontroPage)
  },
  {
    path: 'marcar-evento',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/marcar-evento/marcar-evento.page').then( m => m.MarcarEventoPage)
  },
  {
    path: 'eventos/:id',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/evento-detalhe/evento-detalhe.page').then( m => m.EventoDetalhePage)
  },
  {
    path: 'criar-evento',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/criar-evento/criar-evento.page').then( m => m.CriarEventoPage)
  },
  {
    path: 'eventos',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/eventos/eventos.page').then( m => m.EventosPage)
  },
  {
    path: 'musicos',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/musicos/musicos.page').then( m => m.MusicosPage)
  },
  {
    path: 'calendario',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/calendario/calendario.page').then( m => m.CalendarioPage)
  },
  {
    path: 'mural',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/mural/mural.page').then( m => m.MuralPage)
  },
  {
    path: 'painel',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/painel/painel.page').then( m => m.PainelPage)
  },
  {
    path: 'musicos/:id',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/musico-detalhe/musico-detalhe.page').then( m => m.MusicoDetalhePage)
  },
  {
    path: 'partituras',
    canActivate: [logadoGuard],
    loadComponent: () => import('./pages/partituras/partituras.page').then( m => m.PartiturasPage)
  },

  
];
