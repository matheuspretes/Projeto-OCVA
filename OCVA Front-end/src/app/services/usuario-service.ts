import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Usuario } from '../models/usuario';
import { CodigoAcesso } from '../models/codigo-acesso';
import { environment } from 'src/environments/environment';
const CHAVE_TOKEN = 'tokenAcesso';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {

  private readonly API_URL = `${environment.apiBaseUrl}/api/v1/musicos`;

  constructor(private http: HttpClient) {
    
  }

  // Login e senha vão no corpo da requisição (nunca na URL); a API devolve o token de acesso
  autenticar(login: string, senha: string): Observable<{ token: string; usuario: Usuario }> {
    return this.http.post<{ token: string; usuario: Usuario }>(`${this.API_URL}/login`, { login, senha });
  }

  cadastrar(usuario: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.API_URL, usuario);
  }

  salvar(usuario: Usuario): Observable<Usuario> {
    return this.http.put<Usuario>(this.API_URL, usuario);
  }

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.API_URL);
  }

  verificarLogin(login: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.API_URL}/verificar/${encodeURIComponent(login)}`);
  }

  /*salvar(usuario: Usuario): Usuario {

    let usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    if (usuario.id === 0) {
       usuario.id = (new Date().getTime() / 1000) * Math.random(); 
      usuarios.push(usuario);
    } else {
      let posicao = usuarios.findIndex((temp: Usuario) => temp.id === usuario.id);
      usuarios[posicao] = usuario;
    }
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    return usuario;
  }

  */
  buscarPorId(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.API_URL}/${id}`);
  }

  excluir(id: number): Observable<Usuario> {
    return this.http.delete<Usuario>(`${this.API_URL}/${id}`);
  }

  buscarAutenticacao(): Usuario {
    return JSON.parse(localStorage.getItem('usuarioAutenticado') || '{}');
  }

  // O token é guardado à parte e vai em todas as chamadas à API (ver autenticacao.interceptor.ts)
  registrarAutenticacao(usuario: Usuario, token?: string) {
    localStorage.setItem('usuarioAutenticado', JSON.stringify(usuario));
    if (token) {
      localStorage.setItem(CHAVE_TOKEN, token);
    }
  }

  buscarToken(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
  }

  estaLogado(): boolean {
    return !!this.buscarToken() && !!this.buscarAutenticacao()?.id;
  }

  encerrarAutenticacao() {
    localStorage.removeItem('usuarioAutenticado');
    localStorage.removeItem(CHAVE_TOKEN);
  }

  AlterarDadosUsuario(usuario: Usuario): Observable<Usuario> {
    return this.salvar(usuario);
  }

  validarEUsarCodigo(codigo: string, usuarioId?: number, usuarioNome?: string): Observable<CodigoAcesso> {
    return this.http.post<CodigoAcesso>(`${this.API_URL}/validar`, {
      codigo,
      usuarioId,
      usuarioNome
    });
  }
}
