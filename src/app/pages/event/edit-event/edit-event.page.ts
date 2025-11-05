import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm, FormsModule } from '@angular/forms';
import { EventService } from '../../../services/event/event.service';
import { EventModel } from '../../../models/event.model';
import { ToastController, IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardContent, IonList, IonItem, IonInput, IonTextarea, IonSelect, IonSelectOption, IonButton, IonButtons, IonBackButton } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-edit-event',
  templateUrl: './edit-event.page.html',
  styleUrls: ['./edit-event.page.scss'],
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
export class EditEventPage implements OnInit {
  event: EventModel = {} as EventModel;
  isSaving = false;

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.eventService.getEventById(id).subscribe(event => {
        if (event) {
          this.event = { ...event };
        }
      });
    }
  }

  async saveEvent(form: NgForm) {
    if (form.invalid) return;
    this.isSaving = true;
    try {
      await this.eventService.updateEvent(this.event);
      this.showToast('Event updated successfully', 'success');
      this.router.navigate(['/tabs/events']);
    } catch (err) {
      this.showToast('Error updating event', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  cancel() {
    this.router.navigate(['/tabs/events']);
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