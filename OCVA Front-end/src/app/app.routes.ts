import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'inicio',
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
    loadComponent: () => import('./pages/dados/dados.page').then( m => m.DadosPage)
  },
  {
    path: 'codigos-acesso',
    loadComponent: () => import('./pages/codigos-acesso/codigos-acesso.page').then( m => m.CodigosAcessoPage)
  },
  {
    // Arquivo > Encontros: reuniões e outros tipos (sem os ensaios)
    path: 'encontros',
    loadComponent: () => import('./pages/encontros/encontros.page').then( m => m.EncontrosPage),
    data: { modo: 'encontros' }
  },
  {
    // Arquivo > Ensaios: a mesma página, mostrando só os ensaios
    path: 'ensaios',
    loadComponent: () => import('./pages/encontros/encontros.page').then( m => m.EncontrosPage),
    data: { modo: 'ensaios' }
  },
  {
    path: 'ensaios/:id',
    loadComponent: () => import('./pages/ensaio-detalhe/ensaio-detalhe.page').then( m => m.EnsaioDetalhePage)
  },
  {
    path: 'criar-ensaio',
    loadComponent: () => import('./pages/criar-ensaio/criar-ensaio.page').then( m => m.CriarEnsaioPage)
  },
  {
    path: 'marcar-encontro',
    loadComponent: () => import('./pages/marcar-encontro/marcar-encontro.page').then( m => m.MarcarEncontroPage)
  },
  {
    path: 'marcar-evento',
    loadComponent: () => import('./pages/marcar-evento/marcar-evento.page').then( m => m.MarcarEventoPage)
  },
  {
    path: 'eventos/:id',
    loadComponent: () => import('./pages/evento-detalhe/evento-detalhe.page').then( m => m.EventoDetalhePage)
  },
  {
    path: 'criar-evento',
    loadComponent: () => import('./pages/criar-evento/criar-evento.page').then( m => m.CriarEventoPage)
  },
  {
    path: 'eventos',
    loadComponent: () => import('./pages/eventos/eventos.page').then( m => m.EventosPage)
  },
  {
    path: 'musicos',
    loadComponent: () => import('./pages/musicos/musicos.page').then( m => m.MusicosPage)
  },
  {
    path: 'mural',
    loadComponent: () => import('./pages/mural/mural.page').then( m => m.MuralPage)
  },
  {
    path: 'painel',
    loadComponent: () => import('./pages/painel/painel.page').then( m => m.PainelPage)
  },
  {
    path: 'musicos/:id',
    loadComponent: () => import('./pages/musico-detalhe/musico-detalhe.page').then( m => m.MusicoDetalhePage)
  },
  {
    path: 'partituras',
    loadComponent: () => import('./pages/partituras/partituras.page').then( m => m.PartiturasPage)
  },

  
];
