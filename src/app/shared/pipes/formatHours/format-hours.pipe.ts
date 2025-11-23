import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatHours'
})
export class FormatHoursPipe implements PipeTransform {

  transform(value: string): string {
    if (!value) return '';

    const [horasStr, minutosStr] = value.split(':');
    const horas = parseInt(horasStr, 10);
    const minutos = parseInt(minutosStr, 10);

    if (horas === 0 && minutos === 0) return '0min';

    let resultado = '';
    if (horas > 0) {
      resultado += `${horas}h`;
    }
    if (minutos > 0) {
      if (resultado) resultado += ' ';
      resultado += `${minutos}min`;
    }
    return resultado;
  }
}
