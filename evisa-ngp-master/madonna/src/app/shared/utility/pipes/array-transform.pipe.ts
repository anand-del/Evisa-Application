import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'join'
})
// tslint:disable: completed-docs
export class ArrayTransformPipe implements PipeTransform {

  transform(value: Array<any>, separator: string): string {
    return value.join(separator);
  }
}
