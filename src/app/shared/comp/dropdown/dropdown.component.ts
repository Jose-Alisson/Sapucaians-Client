import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, inject, input, Input, ViewChild } from '@angular/core';
import { NgControl } from '@angular/forms';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-dropdown',
  imports: [CommonModule],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.scss'
})
export class DropdownComponent {
@ViewChild('dropdown') dropdownElement?: ElementRef;

  @Input()
  title = ''

  @Input()
  active = false

  selectEvent = new Subject<any>()
  select = ''
  options = input([''])

  protected onChange: ((value: any) => {}) | undefined
  protected onTounched: (() => {}) | undefined


  protected ngControl = inject(NgControl, { optional: true })

  constructor(){
    if(this.ngControl){
      this.ngControl.valueAccessor = this
    }
  }

  sinalizar() {
    this.selectEvent.next(this.select)
  }

  writeValue(obj: any): void {
    this.select = obj
  }

  registerOnChange(fn: any): void {
    this.onChange = fn
  }

  registerOnTouched(fn: any): void {
    this.onTounched = fn
  }

  setDisabledState?(isDisabled: boolean): void {

  }

  // @HostListener('document:click', ['$event'])
  // closeDropdown(event: Event) {
  //   if (!this.dropdownElement?.nativeElement.contains(event.target)) {
  //     this.active = false;
  //   }
  // }

  @HostListener('document:click', ['$event'])
  closeDropdown(event: Event) {
    if (!this.dropdownElement?.nativeElement.contains(event.target)) {
      this.active = false;
    }
  }

  isEntered(){
    return this.ngControl?.invalid && (this.ngControl.touched && this.ngControl.dirty)
  }
}
