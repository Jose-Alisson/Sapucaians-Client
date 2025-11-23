import { AfterContentInit, Component, ContentChildren, effect, inject, Injector, QueryList, runInInjectionContext } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { AtributesComponent } from '../../atributes/atributes.component';
import { DesativeAdicionaisDirective } from '../../../directive/desative/desative.directive';

@Component({
  selector: 'app-atributes-manager',
  imports: [],
  templateUrl: './atributes-manager.component.html',
  styleUrl: './atributes-manager.component.scss'
})
export class AtributesManagerComponent implements ControlValueAccessor, AfterContentInit {

  @ContentChildren(AtributesComponent)
  children?: QueryList<AtributesComponent>;

  private ngControl = inject(NgControl, { optional: true })
  private injector = inject(Injector);

  value = ''

  protected onChange?: (value: any) => {}
  protected OnTouched?: () => {}

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this
    }
  }
  ngAfterContentInit(): void {
    runInInjectionContext(this.injector, () => {
      this.children?.changes.subscribe(data => {
        this.trackAtributes()
      })
      this.trackAtributes()
    })
  }

  writeValue(obj: any): void {
    this.value = obj
  }

  registerOnChange(fn: any): void {
    this.onChange = fn
  }

  registerOnTouched(fn: any): void {
    this.OnTouched = fn
  }

  setDisabledState?(isDisabled: boolean): void {
  }

  private trackAtributes() {
    effect(() => {
      let valores = this.children?.map(d => d.selectS())
      if (this.onChange)
        this.onChange(valores?.flat())
    })
  }
}
