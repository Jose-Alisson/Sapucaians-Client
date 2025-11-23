import { Component, effect, inject, signal, TemplateRef, ViewChild } from '@angular/core';
import { ModalComponent } from "../modal/modal.component";
import { OrderService } from '../../services/order/order.service';
import { CurrencyPipe, DatePipe, LowerCasePipe, NgClass } from '@angular/common';
import { map } from 'rxjs';
import { ConectorService } from '../../services/conector/conector.service';
import { DateTime } from 'luxon'
import { Router } from '@angular/router';
import { CartService } from '../../services/cart/cart.service';
import { GLOBAL_STORE } from '../../../core/tokens/global-store.tokens';
import { profile } from 'console';
import { FindlyDatePipe } from "../../pipes/findlyDatePipe/findly-date-pipe.pipe";

@Component({
  selector: 'app-order-again',
  imports: [ModalComponent, DatePipe, CurrencyPipe, NgClass, LowerCasePipe, FindlyDatePipe],
  templateUrl: './order-again.component.html',
  styleUrl: './order-again.component.scss'
})
export class OrderAgainComponent {

  private orderService = inject(OrderService)
  private connector = inject(ConectorService)
  private router = inject(Router)
  private cart = inject(CartService)
  private global = inject(GLOBAL_STORE)

  @ViewChild("buttonOpenAgain")
  buttonOpenAgain: TemplateRef<any> | null = null

  @ViewChild("historyModal")
  historyModal!: ModalComponent 

  protected orders: any[] = []
  protected ordersWorks: any[] = []

  protected orderStatus: any = {
    "CREATED": "Criado",
    "PREPARING": "Preparando",
    "FINISHED": "Finalizado",
    "CANCELED": "Cancelado"
  }

  protected methodText: any = {
    money: "Dinheiro",
    card: "Cartão",
    pix: "Pix"
  }

  constructor() {
    effect(() => {
      this.connector.registerOrdersWorkers(this.getOrdersByDate(this.connector.currentDate()))
    })

    const ids = JSON.parse(localStorage.getItem("ids") || "[]")

    this.orderService.getByIds(ids.join(",")).pipe(
      map(objs => objs.map(
        o => ({ ...o, profile: o.profile, payment: o.payment, address: o.address })
      ).sort((a: any, b: any) => {
        let dateA = new Date(a.dateCreation)
        let dateB = new Date(b.dateCreation)
        return dateB.getTime() - dateA.getTime();
      })))
      .subscribe(data => {
        this.orders = data
        console.log(data)
      });

    this.connector.changeOrderWorkEvent.subscribe(data => {
      let index = this.orders.findIndex(o => o.id == data.id)

      if (index != -1) {
        this.orders[index] = ({ ...data, profile: data.profile, payment: data.payment, address: data.address })
      }

      console.log(data)
    })
  }

  getAmountValue(amount: any) {
    return amount.quantity * ((amount.product.price) + amount.atributes.reduce((acc: number, atr: any) => acc + atr.price, 0))
  }

  getTotalOrderValue(order: any) {
    return order.amounts?.reduce((acc: any, o: any) => acc + this.getAmountValue(o), 0) + (order.address?.deliveryValue || 0)
  }

  private getOrdersByDate(date: string) {
    return this.orders.filter(order => {
      let date_ = DateTime.fromISO(date)
      let orderDate = DateTime.fromISO(order.dateCreation)
      return orderDate.hasSame(date_, "day")
    })
  }

  public redirectUpdateOrder(order: any){
    this.historyModal.close()
    this.router.navigate(['/confirm'], {queryParams : { order_id: order.id }})
    this.cart.cart.set(order.amounts)
    this.global.set({...this.global(), profile: order.profile, payment: order.payment, address: order.address})
  }

  public again(order: any){
    this.historyModal.close()
    this.router.navigate(['/confirm'])

    console.log(order.amounts.map((a: any) => ({...a, id: null})))
    this.cart.cart.set(order.amounts.map((a: any) => ({...a, id: null})))
    this.global.set({...this.global(), profile: order.profile, payment: order.payment, address: order.address})
  }
}
