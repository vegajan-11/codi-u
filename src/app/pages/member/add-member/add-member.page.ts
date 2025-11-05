import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MemberService } from '../../../services/member/member.service';
import { MemberModel } from '../../../models/member.model';
import { ToastController, Platform } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { IonicModule, ActionSheetController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CloudinaryService } from '../../../services/cloudinary/cloudinary.service';

@Component({
  selector: 'app-add-member',
  templateUrl: './add-member.page.html',
  styleUrls: ['./add-member.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule],
})
export class AddMemberPage {
  member: MemberModel = {
    isActive: true,
    nationality: 'Filipino',
  } as MemberModel;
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
    private cloudinaryService: CloudinaryService,
    private actionSheetCtrl: ActionSheetController
  ) {
    this.isMobile =
      this.platform.is('cordova') || this.platform.is('capacitor');
  }

 // ✅ Save new member locally with photo attachment
async saveMember() {
  this.isSaving = true;
  try {
    const db = this.memberService['dbService'].getDb('members');

    // Step 1: Save the member first (without attachment)
    const memberDoc = { ...this.member };
    delete memberDoc._id;
    delete memberDoc._rev;

    const saved = await db.post(memberDoc);

    // Step 2: If photo selected, attach it to the saved doc
    if (this.selectedFile || this.previewUrl) {
      // Get fresh copy with _id and _rev
      const doc = await db.get(saved.id);

      let base64DataUrl: string;

      // If file is from file picker (File object)
      if (this.selectedFile) {
        base64DataUrl = await this.fileToBase64(this.selectedFile);
      }
      // If previewUrl already contains data:image (like from Camera)
      else if (this.previewUrl?.startsWith('data:image')) {
        base64DataUrl = this.previewUrl;
      }

      // Split Base64 header
      const [header, base64Data] = base64DataUrl!.split(',');
      const mimeType = header.match(/:(.*?);/)![1];

      // Step 3: Save as CouchDB attachment
      await db.put({
        ...doc,
        _attachments: {
          ...(doc._attachments || {}),
          avatar: {
            content_type: mimeType,
            data: base64Data,
          },
        },
      });
    }

    this.showToast('Member saved successfully', 'success');
    this.router.navigate(['/tabs/members']);
  } catch (err) {
    console.error(err);
    this.showToast('Error saving member', 'danger');
  } finally {
    this.isSaving = false;
  }
}
private fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
    reader.readAsDataURL(file);
  });
}


  resetForm(form: any) {
   form.resetForm({ isActive: true, nationality: 'Filipino' });
   
   
    this.previewUrl = undefined;
    this.selectedFile = undefined;
    this.member = { isActive: true, nationality: 'Filipino' } as MemberModel;
    this.showToast('Form has been reset', 'medium');
  }

  // File select
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      // Show preview
      const reader = new FileReader();
      reader.onload = (e) => (this.previewUrl = e.target?.result as string);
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
