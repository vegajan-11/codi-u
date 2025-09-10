import { Component, ElementRef,  ViewChild, } from '@angular/core';
import { Router } from '@angular/router';
import { MemberService } from '../services/member.service';
import { MemberModel } from '../../../models/member.model';
import { ToastController, Platform } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { IonicModule, ActionSheetController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CloudinaryService } from '../services/cloudinary.service';

@Component({
  selector: 'app-add-member',
  templateUrl: './add-member.page.html',
  styleUrls: ['./add-member.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule],
})
export class AddMemberPage {
  member: MemberModel = {} as MemberModel;
  previewUrl?: string;
  selectedFile?: File;
  isMobile: boolean;
  isSaving = false;
 @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  constructor(
    private memberService: MemberService,
    private router: Router,
    private toastCtrl: ToastController,
    private platform: Platform,
        private cloudinaryService: CloudinaryService,   private actionSheetCtrl: ActionSheetController,
  ) {
    this.isMobile =
      this.platform.is('cordova') || this.platform.is('capacitor');
  }

  
  // Save new member
  async saveMember() {
    try {
      // Upload photo first if new selected
      if (this.selectedFile) {
        const url = await this.cloudinaryService.uploadImage(this.selectedFile);
        this.member.photoUrl = url;
      }

   await this.memberService.addMember(this.member);
      this.showToast('Member saved successfully', 'success');
      this.router.navigate(['/tabs/members']);
    } catch (err) {
      this.showToast('Error saving member', 'danger');
    }finally {
      this.isSaving = false;
    }
  }




  resetForm(form: any) {
    form.resetForm();
    this.member = {} as MemberModel;
    this.previewUrl = undefined;
    this.selectedFile = undefined;
    this.showToast('Form cleared', 'medium');
  }

  


  

    // File select
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      // Show preview
      const reader = new FileReader();
      reader.onload = e => (this.previewUrl = e.target?.result as string);
      reader.readAsDataURL(file);
    }
  }


  async takePhoto() {
    // Capacitor camera logic here (stub for now)
    this.showToast('Camera feature coming soon!', 'primary');
  }


    // When avatar clicked
  async onAvatarClick() {
    if (this.platform.is('mobile')) {
      // Mobile → Action sheet
      const sheet = await this.actionSheetCtrl.create({
        header: 'Add Photo',
        buttons: [
          {
            text: 'Camera',
            icon: 'camera',
            handler: () => this.takePhoto(),
          },
          {
            text: 'Gallery',
            icon: 'image',
            handler: () => this.fileInput.nativeElement.click(),
          },
          {
            text: 'Cancel',
            role: 'cancel',
          },
        ],
      });
      await sheet.present();
    } else {
      // Desktop → File picker
      this.fileInput.nativeElement.click();
    }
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
