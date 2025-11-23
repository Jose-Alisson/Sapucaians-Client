import { Directive, ElementRef, forwardRef, HostListener, inject, input, Input, Output, output, Renderer2, signal } from '@angular/core';
import { EventEmitter } from 'stream';
import { AtributesComponent } from '../../comp/atributes/atributes.component';

@Directive({
  selector: '[desativAdicionais]',
  standalone: true
})
export class DesativeAdicionaisDirective {

  private ac = inject(forwardRef(() => AtributesComponent), { optional: true });

  atribute = input<any>()
  manager = input<any>()

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  @HostListener('click', ['$event'])
  reactive(event: MouseEvent) {
    if (this.ac) {
      if (this.ac.select.length < this.manager().max) {
        let index = this.ac.select.findIndex((s: any) => s === this.atribute())

        if (index != -1) {
          this.ac.select.splice(index, 1)
          this.renderer.removeClass(this.el.nativeElement, 'active')
        } else {
          this.ac.select.push(this.atribute())
          this.renderer.addClass(this.el.nativeElement, 'active')
        }
      } else {
        let index = this.ac.select.findIndex((s: any) => s === this.atribute())
        if (index != -1) {
          this.ac.select.splice(index, 1)
          this.renderer.removeClass(this.el.nativeElement, 'active')
        }
      }
      
      this.ac.desactive = !(this.ac.select.length < this.manager().max)

      this.ac.selectS.set([...this.ac.select])
    }
  }
}
