import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UsuarioService } from './usuario-service';

// Páginas internas só abrem com login; sem login, vai para a tela de entrar
export const logadoGuard: CanActivateFn = () => {
  const usuarioService = inject(UsuarioService);
  return usuarioService.estaLogado() ? true : inject(Router).createUrlTree(['/login']);
};
