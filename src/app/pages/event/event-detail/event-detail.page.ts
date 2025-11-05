import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {  AlertController,
  ToastController,
} from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { EventModel } from '../../../models/event.model';
import { Router, ActivatedRoute } from '@angular/router';
import { EventService } from '../../../services/event/event.service';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import {
  create,
  trash,
  reorderFour,
  close,
  add,
  personAddOutline,
  removeCircleOutline,
  downloadOutline,
  peopleOutline,
  giftOutline,
  closeCircle,
  ellipsisVertical,
} from 'ionicons/icons';
import { ActionSheetController, IonPopover, } from '@ionic/angular';

@Component({
  selector: 'app-event-detail',
  templateUrl: './event-detail.page.html',
  styleUrls: ['./event-detail.page.scss'],
  standalone: true,
  imports: [
   IonicModule,
    CommonModule,
    FormsModule,
  ],
})
export class EventDetailPage implements OnInit {
  @ViewChild(IonPopover) popover!: IonPopover;
  event?: EventModel;
  private sub?: Subscription;
  eventId!: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private eventService: EventService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private actionSheetCtrl: ActionSheetController
  ) {
    addIcons({
      create,
      trash,
      reorderFour,
      add,
      personAddOutline,
      removeCircleOutline,
      downloadOutline,
      peopleOutline,
      giftOutline,
      closeCircle,
      ellipsisVertical,
      close
    });
  }

openMenu(ev: Event) {
  // treat > 768px width as desktop
  if (window.innerWidth > 768) {
    this.presentPopover(ev);   // 💻 Desktop → Popover
  } else {
    this.presentActionSheet(); // 📱 Mobile → ActionSheet
  }
}

  async presentActionSheet() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'More Actions',
      buttons: [
        { text: 'Edit Event', icon: 'create', handler: () => this.edit() },
        {
          text: 'Delete Event',
          role: 'destructive',
          icon: 'trash',
          handler: () => this.delete(),
        },
        {
          text: 'Show Attendance',
          icon: 'reorder-four',
          handler: () => this.assignRFID(),
        },
        { text: 'Cancel', role: 'cancel', icon: 'close' },
      ],
    });
    await actionSheet.present();
  }

  presentPopover(ev: Event) {
    this.popover.event = ev;
    this.popover.present();
  }

  edit() {
    this.onEditEvent();
  }
  delete() {
    this.onDeleteEvent();
  }
  assignRFID() {
    this.onViewAttendance();
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  async onDeleteEvent() {
    if (!this.event || !this.event._id) return;
    const alert = await this.alertCtrl.create({
      header: 'Delete Event',
      message: 'Are you sure you want to delete this event?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            // Call your delete logic here
            await this.eventService.deleteEvent(this.event!);
            this.showToast('Event deleted', 'danger');
            this.router.navigate(['/tabs/events']);
          },
        },
      ],
    });
    await alert.present();
  }

  onEditEvent() {
    if (!this.event || !this.event._id) return;
    this.router.navigate(['/event/edit', this.event._id]);
  }

  onViewAttendance() {
    if (!this.event || !this.event._id) return;
    this.router.navigate(['/event/attendance', this.event._id]);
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
  

  ngOnInit() {
    this.eventId = decodeURIComponent(
      this.route.snapshot.paramMap.get('id') || ''
    );
    console.log('Event ID:', this.eventId);
    if (this.eventId) {
      this.sub = this.eventService.getEventById(this.eventId).subscribe((m) => {
        this.event = m;
      });
    }
  }
}
