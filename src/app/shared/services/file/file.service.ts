import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FileService {

  private http = inject(HttpClient)
  private URL = `${environment.PEDIDOS_URL}/products`

  constructor() { }

  download(id: number){
    return this.http.get(`${this.URL}/${id}/download`, {responseType : 'blob'})
  }
}
