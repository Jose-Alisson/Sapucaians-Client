import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { FileService } from '../file/file.service';
import { map, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private API_URL = `${environment.PEDIDOS_URL}/products`
  private http = inject(HttpClient)
  private fileService = inject(FileService)
  private sanitizer = inject(DomSanitizer)

  constructor() { }

  getAll() {
    return this.http.get<any[]>(`${this.API_URL}/visibles`).pipe(
      map(products =>
        products.map(p =>
        ({
          ...p, photo: p.photoUrl !== null ? this.fileService.download(p.id).pipe(map(blob => (this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(blob))))) : null
        })
        )))
  }

  search(text: string) {
    const params = new HttpParams().append('s', text).append('visible', true)
    return this.http.get<any[]>(`${this.API_URL}/search`, { params: params }).pipe(
      map(products =>
        products.map(p =>
        ({
          ...p, photo: p.photoUrl !== null ? this.fileService.download(p.id).pipe(map(blob => (this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(blob))))) : null
        })
        )))
  }
}
