import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LocalityService {

  private API_URL = `${environment.PEDIDOS_URL}/locality`
  private http = inject(HttpClient)

  constructor() { }

  getAll(){
    return this.http.get<any[]>(`${this.API_URL}/`)
  }
}
