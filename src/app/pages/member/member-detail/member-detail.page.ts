import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { InfoRowComponent } from '../../../components/info-row/info-row.component';
import { MemberService } from '../../../services/member/member.service';
import { MemberModel, getAge } from '../../../models/member.model';
import { CommonModule } from '@angular/common';
import {
  ToastController,
  AlertController,
  ModalController,
  ActionSheetController,
  IonPopover,
  IonicModule,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  close,
  idCard,
  create,
  trash,
  createOutline,
  trashOutline,
  personCircleOutline,
  atCircleOutline,
  ellipsisVertical,
} from 'ionicons/icons';
import { RfidModalComponent } from '../../../components/rfid-modal/rfid-modal.component';

@Component({
  selector: 'app-member-detail',
  templateUrl: './member-detail.page.html',
  styleUrls: ['./member-detail.page.scss'],
  imports: [InfoRowComponent, IonicModule, CommonModule],
})
export class MemberDetailPage implements OnInit, OnDestroy {
  @ViewChild(IonPopover) popover!: IonPopover;

  member?: MemberModel;
  private sub?: Subscription;
  memberId!: string;

  photoLoaded = false;
  avatarUrl: string | null = null; // 🆕 Blob URL for local display

  constructor(
    private route: ActivatedRoute,
    private memberService: MemberService,
    private router: Router,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private modalCtrl: ModalController,
    private actionSheetCtrl: ActionSheetController
  ) {
    addIcons({
      close,
      idCard,
      create,
      trash,
      createOutline,
      trashOutline,
      personCircleOutline,
      atCircleOutline,
      ellipsisVertical,
    });
  }

  getAge = getAge;
async ngOnInit() {
  this.memberId = decodeURIComponent(this.route.snapshot.paramMap.get('id') || '');
    console.log('Member ID:', this.memberId);
    if (this.memberId) {
      this.sub = this.memberService.getMemberById(this.memberId).subscribe(m => {
        this.member = m;
      });
    }

}

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  openMenu(ev: Event) {
    if (window.innerWidth > 768) this.presentPopover(ev);
    else this.presentActionSheet();
  }

  async presentActionSheet() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'More Actions',
      buttons: [
        { text: 'Edit Member', icon: 'create', handler: () => this.edit() },
        { text: 'Delete Member', role: 'destructive', icon: 'trash', handler: () => this.delete() },
        { text: 'Assign RFID', icon: 'id-card', handler: () => this.assignRFID() },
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
    this.openMemberEdit(this.member!);
  }

  delete() {
    this.deleteMember();
  }

  assignRFID() {
    this.openRfidModal(this.member!);
  }

  openMemberEdit(member: MemberModel) {
    if (!member._id) return;
    this.router.navigate(['/tabs/member/edit', encodeURIComponent(member._id)]);
  }

  async deleteMember() {
    if (!this.member || !this.member._id) return;
    const alert = await this.alertCtrl.create({
      header: 'Delete Member',
      message: 'Are you sure you want to delete this member?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            await this.memberService.deleteMember(this.member!);
            this.showToast('Member deleted', 'danger');
            this.router.navigate(['/tabs/members']);
          },
        },
      ],
    });
    await alert.present();
  }

  async openRfidModal(member: MemberModel) {
    const modal = await this.modalCtrl.create({
      component: RfidModalComponent,
      componentProps: { member },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data) console.log('Updated Member:', data);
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

    // async ionViewWillEnter() {
    // if (this.memberId) {
    //   await this.loadMember();
    // }

    // 
  // }
 
}
