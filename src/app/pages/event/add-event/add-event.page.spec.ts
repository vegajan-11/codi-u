import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { EventModel } from '../../../models/event.model';
import { EventService } from '../../../services/event/event.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-add-event',
  templateUrl: './add-event.page.html',
  styleUrls: ['./add-event.page.scss'],
  standalone: true,
  imports: [],
})
export class AddEventPage {
  event: EventModel = {} as EventModel;
  isSaving = false;

  constructor(
    private eventService: EventService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async saveEvent(form: any) {
    this.isSaving = true;
    try {
      await this.eventService.addEvent(this.event);
      this.showToast('Event saved successfully', 'success');
      this.router.navigate(['/tabs/events']);
    } catch (err) {
      this.showToast('Error saving event', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  resetForm(form: any) {
    form.resetForm();
    this.event = {} as EventModel;
    this.showToast('Form cleared', 'medium');
  }

  private async showToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}