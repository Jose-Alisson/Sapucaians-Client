import { isPlatformBrowser } from '@angular/common';
import { EventEmitter, Inject, Injectable, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client'
import { environment } from '../../../../environments/environment';

// let socket = io(`ws://localhost:4040`, {
//   transports: ['websocket']
// })

// socket.on('establishment_open', (open) => {
//   console.log(open)
// })

@Injectable({
  providedIn: 'root'
})
export class ConectorService{
  
  private URL_API = `${environment.P_REALTIME}`

  private socket!: Socket

  open = signal(false)

  time = signal<any>(null)

  currentDate = signal<string>("")

  changeOrderWorkEvent = new EventEmitter<any>()

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      this.socket = io(this.URL_API, {
        transports: ['websocket'],
        path: '/realtime/socket.io'
      })

      this.socket.on('establishment_open', (open) => {
        this.open.set(open)
      })

      this.socket.on('time', (time) => {
        this.time.set(time)
      })

      this.socket.on("current_date", (date) => {
        this.currentDate.set(date)
      })

      this.socket.on("change_order_worker", (order) => {
        this.changeOrderWorkEvent.emit(order)
      })
    }
  }

  registerOrdersWorkers(orders: any[]){
    this.socket.emit("register_orders_works", orders)
  }
}
