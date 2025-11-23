import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Inject, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private URL_API = `http://localhost:9080/accounts`

  private http = inject(HttpClient)

  public token = signal<string | null>(null)

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if(isPlatformBrowser(platformId))
    this.token.set(localStorage.getItem('token'))
  }

  login(user: string, password: string) {
    let params = new HttpParams().append("user", user).append("password", password)
    return this.http.post(`${this.URL_API}/login`, null, { params: params, responseType: 'text' }).pipe(tap(data => {
      localStorage.setItem("token", data)
      this.token.set(data)
    }))
  }

  create(account: any) {
    return this.http.post(`${this.URL_API}/create`, account)
  }

  me(){
    return this.http.get<any>(`${this.URL_API}/me`)
  }
}
