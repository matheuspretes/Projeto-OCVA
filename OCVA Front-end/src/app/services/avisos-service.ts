import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Aviso, AvisoRequest } from '../models/aviso';

@Injectable({ providedIn: 'root' })
export class AvisosService {
  private readonly API_URL = `${environment.apiBaseUrl}/api/v1/avisos`;

  constructor(private http: HttpClient) {}

  // Avisos que estão no mural (fixados primeiro)
  listar(): Observable<Aviso[]> {
    return this.http.get<Aviso[]>(this.API_URL);
  }

  salvar(aviso: AvisoRequest): Observable<Aviso> {
    return this.http.post<Aviso>(this.API_URL, aviso);
  }

  editar(aviso: AvisoRequest): Observable<Aviso> {
    return this.http.put<Aviso>(this.API_URL, aviso);
  }

  excluir(id: number, usuarioId: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}?usuarioId=${usuarioId}`);
  }
}
