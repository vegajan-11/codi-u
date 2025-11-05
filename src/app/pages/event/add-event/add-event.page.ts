import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonList,
  IonItem,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonButtons,
  IonBackButton
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { EventModel } from '../../../models/event.model';
import { EventService } from '../../../services/event/event.service';

@Component({
  selector: 'app-add-event',
  templateUrl: './add-event.page.html',
  styleUrls: ['./add-event.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonCard,
    IonCardContent,
    IonList,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonButtons,
    IonBackButton
  ]
})
export class AddEventPage implements OnInit {
  event: EventModel = {} as EventModel;
  isSaving = false;

  constructor(
    private eventService: EventService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {}

  async saveEvent(form: NgForm) {
    if (form.invalid) return;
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

  resetForm(form: NgForm) {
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