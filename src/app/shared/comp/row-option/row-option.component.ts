import { Component, input, Input, output } from '@angular/core';

@Component({
  selector: 'app-row-option',
  standalone: true,
  imports: [],
  templateUrl: './row-option.component.html',
  styleUrl: './row-option.component.scss'
})
export class RowOptionComponent {
  
  @Input()
  value: any

  label = input<any>()

  @Input() callback?: (value: any) => void

  optionalCallback = output()
}
