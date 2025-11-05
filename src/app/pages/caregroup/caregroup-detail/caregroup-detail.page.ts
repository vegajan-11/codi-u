import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {  AlertController,
  ToastController,
} from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';
import { CaregroupModel } from '../../../models/caregroup.model';
import { Router, ActivatedRoute } from '@angular/router';
import { CaregroupService } from '../../../services/caregroup/caregroup-service';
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
  selector: 'app-caregroup-detail',
  templateUrl: './caregroup-detail.page.html',
  styleUrls: ['./caregroup-detail.page.scss'],
  standalone: true,
  imports: [
   IonicModule,
    CommonModule,
    FormsModule,
  ],
})
export class CaregroupDetailPage implements OnInit {
  @ViewChild(IonPopover) popover!: IonPopover;
  caregroup?: CaregroupModel;
  private sub?: Subscription;
  caregroupId!: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private caregroupService: CaregroupService,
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
        { text: 'Edit caregroup', icon: 'create', handler: () => this.edit() },
        {
          text: 'Delete caregroup',
          role: 'destructive',
          icon: 'trash',
          handler: () => this.delete(),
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
    this.onEditCaregroup();
  }
  delete() {
    this.onDeletecaregroup();
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  async onDeletecaregroup() {
    if (!this.caregroup || !this.caregroup._id) return;
    const alert = await this.alertCtrl.create({
      header: 'Delete caregroup',
      message: 'Are you sure you want to delete this caregroup?',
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
            await this.caregroupService.deleteCaregroup(this.caregroup!);
            this.showToast('caregroup deleted', 'danger');
            this.router.navigate(['/tabs/caregroups']);
          },
        },
      ],
    });
    await alert.present();
  }

  onEditCaregroup() {
    if (!this.caregroup || !this.caregroup._id) return;
    this.router.navigate(['/caregroup/edit', this.caregroup._id]);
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
    this.caregroupId = decodeURIComponent(
      this.route.snapshot.paramMap.get('id') || ''
    );
    console.log('caregroup ID:', this.caregroupId);
    if (this.caregroupId) {
      this.sub = this.caregroupService.getCaregroupById(this.caregroupId).subscribe((m) => {
        this.caregroup = m;
      });
    }
  }
}
