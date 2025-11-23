import { CommonModule } from '@angular/common';
import { Component, input, Input, output, signal, ViewChild } from '@angular/core';
import { DesativeAdicionaisDirective } from '../../directive/desative/desative.directive';

@Component({
  selector: 'app-atributes',
  standalone: true,
  imports: [CommonModule, DesativeAdicionaisDirective],
  templateUrl: './atributes.component.html',
  styleUrl: './atributes.component.scss'
})
export class AtributesComponent {

  active = false

  manager = input<any>()

  select: any[] = []

  selectS = signal<any[]>([])

  desactive = false

  constructor(){}

  getSize(element: HTMLDivElement, active: boolean) {
    if (active) {
      return { '--full': element.getBoundingClientRect().height + 'px' }
    }
    return { '--full': '0px' }
  }
}
