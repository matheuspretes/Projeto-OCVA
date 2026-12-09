import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { UsuarioService } from './usuario-service';

/**
 * Coloca o token de acesso em todas as chamadas à API.
 * Se a API responder 401 (token vencido ou usuário desativado), encerra a sessão e volta ao login.
 */
export const autenticacaoInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const usuarioService = inject(UsuarioService);
  const router = inject(Router);

  const token = usuarioService.buscarToken();
  const ehDaApi = requisicao.url.startsWith(environment.apiBaseUrl);
  const comToken = token && ehDaApi
    ? requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : requisicao;

  return proximo(comToken).pipe(
    catchError((erro: HttpErrorResponse) => {
      const ehLogin = requisicao.url.endsWith('/musicos/login');
      if (erro.status === 401 && ehDaApi && !ehLogin) {
        usuarioService.encerrarAutenticacao();
        router.navigate(['/login'], { queryParams: { sessao: 'expirada' } });
      }
      return throwError(() => erro);
    })
  );
};
