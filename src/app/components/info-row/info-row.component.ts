import { Component, Input } from '@angular/core';
import { IonItem, IonLabel } from '@ionic/angular/standalone';

@Component({
  selector: 'app-info-row',
  templateUrl: './info-row.component.html',
  styleUrls: ['./info-row.component.scss'],
  imports: [IonItem, IonLabel],
})
export class InfoRowComponent {
  @Input() label!: string;
  @Input() value: string | number | boolean | string[] | null | undefined;
  @Input() type: 'text' | 'date' | 'boolean' = 'text';

  get displayValue(): string {
    if (this.value === null || this.value === undefined || this.value === '') {
      return '—';
    }

    // ✅ handle arrays
    if (Array.isArray(this.value)) {
      return this.value.length > 0 ? this.value.join(', ') : '—';
    }

    // ✅ handle date values
    if (this.type === 'date') {
      const date = new Date(this.value as string);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
      }
    }

    // ✅ handle boolean
    if (this.type === 'boolean') {
      return this.value ? 'Active' : 'Inactive';
    }

    return String(this.value);
  }
}
