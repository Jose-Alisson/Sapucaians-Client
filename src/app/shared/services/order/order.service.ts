import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private URL_API = `${environment.PEDIDOS_URL}/orders`

  private http = inject(HttpClient)

  constructor() { }

  public create(order: any){
    return this.http.post<any>(`${this.URL_API}/create`, order)
  }

  public update(id: number,order: any){
    return this.http.put<any>(`${this.URL_API}/${id}/update`, order)
  }

  public getByIds(ids: string){
    const httpParams = new HttpParams().append("ids", ids)
    return this.http.get<any[]>(`${this.URL_API}/byIds`, { params: httpParams })
  }
}
