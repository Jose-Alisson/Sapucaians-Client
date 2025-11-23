import { AfterContentChecked, AfterContentInit, Component, ContentChildren, QueryList } from '@angular/core';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { RowOptionComponent } from '../row-option/row-option.component';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor } from '@angular/forms';

@Component({
  selector: 'app-dropdown-row',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dropdown-row.component.html',
  styleUrl: './dropdown-row.component.scss'
})
export class DropdownRowComponent extends DropdownComponent implements AfterContentInit, AfterContentChecked {

  @ContentChildren(RowOptionComponent) rows?: QueryList<RowOptionComponent>

  constructor() {
    super();
  }

  ngAfterContentChecked(): void {
    // this.rows?.forEach(row => {
    //   if (!row.callback) {
    //     let selectValue = (value: any) => {
    //       this.select = value
    //       this.title = value
    //       this.active = false
    //       if (this.onChange) {
    //         this.onChange(value)
    //         row.optionalCallback.emit()
    //       }
    //     }
    //     row.callback = selectValue
    //   }
    // })

    this.rows?.forEach(row => {
      if (!row.callback) {
        let selectValue = (value: any) => {
          this.select = value

          if (row.label()) {
            this.title = row.label()
          } else {
            this.title = value
          }

          this.active = false
          if (this.onChange) {
            this.onChange(value)
            row.optionalCallback.emit()
          }
        }
        row.callback = selectValue
      }
    })
  }

  ngAfterContentInit(): void {
  }
}
