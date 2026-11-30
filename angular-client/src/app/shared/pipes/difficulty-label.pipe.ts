import { Pipe, PipeTransform } from '@angular/core';
import { DIFFICULTY_UA, DifficultyLevel } from '../models/workshop.models';

@Pipe({ name: 'difficultyLabel', standalone: true, pure: true })
export class DifficultyLabelPipe implements PipeTransform {
  transform(value: DifficultyLevel): string {
    return DIFFICULTY_UA[value] ?? value;
  }
}
