import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'objProperties'
})
export class ObjPropertiesPipe implements PipeTransform {

  /**
   * This method will transform an object into an array of given object's own enum properties
   * @param value Object received
   */
  transform(value: {}): string[] {
    if (!value) {
      return [];
    }

    return Object.keys(value);
  }

}
