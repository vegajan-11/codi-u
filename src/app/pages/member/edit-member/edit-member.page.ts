import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MemberService } from '../services/member.service';
import { MemberModel } from '../../../models/member.model';
import { ToastController, Platform } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms'; 
import { CloudinaryService } from '../services/cloudinary.service';

@Component({
  selector: 'app-edit-member',
  templateUrl: './edit-member.page.html',
  styleUrls: ['./edit-member.page.scss'],
      imports: [IonicModule, CommonModule, FormsModule],
})
export class EditMemberPage implements OnInit {
  member!: MemberModel;
  previewUrl: string | ArrayBuffer | null = null;
  isMobile: boolean;
  isSaving = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private memberService: MemberService,
    private toastCtrl: ToastController,
    private platform: Platform,
    private cloudinaryService: CloudinaryService
  ) {
    this.isMobile = this.platform.is('cordova') || this.platform.is('capacitor');
  }

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const doc = await this.memberService.getMember(id);
      this.member = {
        ...doc,
        dateOfBirth: doc.dateOfBirth
          ? new Date(doc.dateOfBirth).toISOString().split('T')[0]
          : ''
      } as MemberModel;
    }
  }

async updateMember() {
  this.isSaving = true;
  try {
    if (this.selectedFile) {
      const url = await this.cloudinaryService.uploadImage(this.selectedFile);
      this.member.photoUrl = url;
    }

    await this.memberService.updateMember(this.member);
    this.showToast('Member updated successfully', 'success');
    this.router.navigate(['/tabs/member-detail', encodeURIComponent(this.member._id!)]);
  } catch (err) {
    this.showToast('Error updating member', 'danger');
  } finally {
    this.isSaving = false;
  }
}

  goBack() {
    this.router.navigate(['/tabs/member-detail', encodeURIComponent(this.member._id!)]);
  }

selectedFile: File | null = null; // hold the file until save

onFileSelected(event: any) {
  const file = event.target.files[0];
  if (file) {
    this.selectedFile = file;

    // 🔹 Show preview
    const reader = new FileReader();
    reader.onload = e => (this.previewUrl = (e.target as FileReader).result);
    reader.readAsDataURL(file);
  }
}



  async takePhoto() {
    // Capacitor camera logic here (stub for now)
    this.showToast('Camera feature coming soon!', 'primary');
  }

  private async showToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}
