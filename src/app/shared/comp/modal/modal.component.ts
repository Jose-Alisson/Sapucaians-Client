import { Component, EventEmitter, HostBinding, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss',
  host: {
  }
})
export class ModalComponent {

  @Output()
  confirmEvent = new EventEmitter<any>()

  @Output()
  closeEvent = new EventEmitter()

  @Input()
  active = false

  @Input()
  title = ''

  close() {
    this.active = false
    this.closeEvent.emit(false)
    this.confirmEvent.emit(undefined)
  }

  confirm(value: any) {
    this.confirmEvent.next(value)
  }

  toogleActive() {
    this.active = !this.active
  }

  @HostBinding('class.active') get activeClass() {
    return this.active;
  }
}
