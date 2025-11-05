import { Component, Input, OnInit, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { RfidService } from '../../services/rfid/rfid.service';
import { RfidModel } from '../../models/rfid.model';
import { MemberModel } from '../../models/member.model';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { DatabaseService } from '../../services/database-service';

import {
  IonButton, IonLabel, IonItem, IonListHeader, IonList, IonInput, IonContent,
  IonButtons, IonTitle, IonToolbar, IonHeader,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-rfid-modal',
  templateUrl: './rfid-modal.component.html',
  imports: [
    IonButton, IonLabel, IonItem, IonListHeader, IonList, IonInput,
    IonContent, IonButtons, IonTitle, IonToolbar, IonHeader, FormsModule
  ],
})
export class RfidModalComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() member!: MemberModel;
  @ViewChild('rfidInput', { static: false }) rfidInput!: IonInput;

  rfidCode: string = '';
  assignedRfids: RfidModel[] = [];

  private destroy$ = new Subject<void>();
  private reloadRfids$ = new Subject<void>();

  constructor(
    private modalCtrl: ModalController,
    private rfidService: RfidService,
    private dbService: DatabaseService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    // Debounced reload
    this.reloadRfids$.pipe(debounceTime(50), takeUntil(this.destroy$))
      .subscribe(() => this.loadRfids());

    // Subscribe to centralized DB changes for 'rfids'
    this.dbService.getDocs$('rfids')
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.reloadRfids$.next());

    // Initial load
    this.reloadRfids$.next();
  }

  ngAfterViewInit() {
    setTimeout(() => this.rfidInput?.setFocus(), 300);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  dismiss() {
    this.modalCtrl.dismiss(true);
  }

  private async loadRfids() {
    if (!this.member?._id) return;
    try {
      this.assignedRfids = await this.rfidService.getRfidsByMember(this.member._id);
    } catch (err) {
      console.error('Failed to load RFIDs:', err);
    }
  }

  async addRFID() {
    if (!this.rfidCode.trim() || !this.member?._id) return;

    try {
      const result = await this.rfidService.assignRfid(this.member._id, this.rfidCode.trim());
      const toast = await this.toastCtrl.create({
        message: result.message,
        duration: 2000,
        color: result.success ? 'success' : 'danger',
      });
      await toast.present();

      if (result.success) {
        this.rfidCode = '';
        setTimeout(() => this.rfidInput?.setFocus(), 100);
      }
    } catch (err) {
      console.error('Failed to add RFID:', err);
    }
  }

  async removeRFID(code: string) {
    if (!code) return;
    try {
      await this.rfidService.removeRfid(code);
    } catch (err) {
      console.error('Failed to remove RFID:', err);
    }
  }
}
