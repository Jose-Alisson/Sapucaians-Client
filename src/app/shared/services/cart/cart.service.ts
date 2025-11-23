import { HttpClient } from '@angular/common/http';
import { effect, inject, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private http = inject(HttpClient)

  public total = signal(0)
  public cart = signal<any[]>([])

  constructor() {
    effect(() => {
      if(this.cart()){
        this.total.set(this.totalCart())
      }
    })
  }

  private totalCart(){
    return this.cart().reduce((acc, amount) => acc + ((amount.product?.price  + (amount.atributes?.reduce((a: any, at: any) => a + at.price, 0) || 0)) * amount.quantity), 0);
  }

  add(amount: any){
    this.cart.set([...this.cart(), amount])
  }

  remove(amount:any){
    this.cart.set([...this.cart().filter(a => a != amount)])
  }

  decrementAmount(amount: any){
    this.cart.set([...this.cart().map(p => p === amount ? {...p, quantity: p.quantity - 1} : p).filter(ps => ps.quantity > 0)])
  }

  incrementAmount(amount: any){
    console.log(amount)
    if(amount.quantity < 9){
      this.cart.update(ps => ps.map(p => p === amount ? {...p, quantity: p.quantity + 1} : p))
    }
  }

  buy(){
    let order = {
      amounts: this.cart(),
      profile: JSON.stringify({name: "Alisson", cellphone: "123"})
    }

    this.http.post(`http://localhost:9080/order/create`, order).subscribe(data => {
      console.log(data)
      alert("Criou")
    })
  }
}
