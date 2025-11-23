import { Pipe, PipeTransform } from '@angular/core';
import { DateTime } from 'luxon';

@Pipe({
  name: 'findlyDate'
})
export class FindlyDatePipe implements PipeTransform {

  transform(value: string): any {
    if (!value) return '';

    const date = DateTime.fromISO(value).startOf('day');
    const today = DateTime.now().startOf('day');
    const yesterday = today.minus({ days: 1 });

    const time = DateTime.fromISO(value)

    if (date.equals(today)) {
      return 'Hoje ' + time.toFormat('HH:mm');
    } else if (date.equals(yesterday)) {
      return 'Ontem ' + time.toFormat('HH:mm');
    } else {
      // Se for antes de ontem, formata normalmente
      return date.toFormat('dd/MM/yyyy HH:mm');
    }
  }
}
