import { effect, inject, Injectable } from '@angular/core';
import { GLOBAL_STORE } from '../../../core/tokens/global-store.tokens';

@Injectable({
  providedIn: 'root'
})
export class ButtonReactiveService {

  private store = inject(GLOBAL_STORE)

  constructor() {
    this.init()
  }

  public init = () => {
    if (!(!!this.store()['buttonsReactive'])) {
      let buttons: { [key: string]: boolean } = {};
      this.store.set({ ...this.store(), reactiveButtons: buttons })
    }
  }

  setActive(name: string) {
    this.store()['reactiveButtons'][name] = true
    this.update()
  }

  setDesactive(name: string) {
    this.store()['reactiveButtons'][name] = false
    this.update()
  }

  private update() {
    this.store.set({ ...this.store() })
  }

  get(name: string) {
    return this.store()['reactiveButtons']?.[name]
  }
}
