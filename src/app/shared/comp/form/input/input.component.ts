import { CommonModule } from '@angular/common';
import { AfterContentInit, Component, ContentChildren, inject, input, Input, QueryList } from '@angular/core';
import { ControlValueAccessor, FormsModule, NgControl } from '@angular/forms';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask'
import { ValidateComponent } from '../../validate/validate.component';

@Component({
  selector: 'app-input',
  imports: [FormsModule, NgxMaskDirective, CommonModule],
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss',
  providers: [provideNgxMask()]
})
export class InputComponent implements ControlValueAccessor, AfterContentInit {
  @ContentChildren(ValidateComponent) children?: QueryList<ValidateComponent>;

  @Input({ required: true })
  title: string = ''

  @Input() mask?: string
  @Input() prefix = ''
  @Input() dropMask: true | false = false

  value = ''

  protected onChange?: (value: string) => {}
  protected OnTouched?: () => {}

  protected ngControl = inject(NgControl, { optional: true })

  protected name = ""

  type = input('text')

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this
    }
  }

  ngAfterContentInit(): void {
    this.name = 'input-' + this.title.replace(' ', '')
    this.children?.forEach(validate => {
      let control = this.ngControl?.control
      if (control && (validate.control === undefined || validate.control === null) ) {
        validate.setControl(control)
      }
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

  protected isEntered() {
    return ((this.ngControl?.touched && this.ngControl?.dirty))
  }
}
