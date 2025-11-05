import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { MemberService } from '../../../services/member/member.service';
import { MemberModel } from '../../../models/member.model';
import { ToastController, Platform, IonicModule, ActionSheetController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { personCircleOutline } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';



@Component({
  selector: 'app-edit-member',
  templateUrl: './edit-member.page.html',
  styleUrls: ['./edit-member.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule],
})
export class EditMemberPage implements OnInit {
  member!: MemberModel;
  avatarUrl: string | null = null;  // For displaying the avatar
  selectedFile: File | null = null; // Holds the selected file until saved
  isSaving = false;
  photoLoaded = false;
  isMobile = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private memberService: MemberService,
    private toastCtrl: ToastController,
    private platform: Platform,  
    private actionSheetCtrl: ActionSheetController
  ) {
    addIcons({ personCircleOutline });
    this.isMobile =
      this.platform.is('cordova') ||
      this.platform.is('capacitor') ||
      this.platform.is('mobile');
  }

  /** ─────────────────────────────────────────────
   *  Load member data on init
   *  ───────────────────────────────────────────── */
  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    const doc = await this.memberService.getMember(id);
    this.member = {
      ...doc,
      dateOfBirth: doc.dateOfBirth
        ? new Date(doc.dateOfBirth).toISOString().split('T')[0]
        : '',
    } as MemberModel;

    // Load stored avatar (Base64)
    if (this.member?.photoBase64) {
      this.avatarUrl = this.member.photoBase64;
    }
  }

  /** ─────────────────────────────────────────────
   *  Convert file to Base64 string
   *  ───────────────────────────────────────────── */
  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /** ─────────────────────────────────────────────
   *  Handle file input selection
   *  ───────────────────────────────────────────── */
 async selectPhoto() {
  if (!this.isMobile) {
    // Desktop: directly trigger file input
    document.getElementById('fileInput')?.click();
  } else {
    // Mobile: show action sheet
    const sheet = await this.actionSheetCtrl.create({
      header: 'Select Photo',
      buttons: [
        {
          text: 'Take Photo',
          icon: 'camera',
          handler: () => this.takePhoto()
        },
        {
          text: 'Choose from Files',
          icon: 'image',
          handler: () => document.getElementById('fileInput')?.click()
        },
        {
          text: 'Cancel',
          role: 'cancel'
        }
      ]
    });
    await sheet.present();
  }
}

 
 
  async  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    this.selectedFile = file;


try {
    const compressedBlob = await this.compressImage(file, 200);
    this.selectedFile = new File([compressedBlob], file.name, { type: 'image/jpeg' });

    const reader = new FileReader();
    reader.onload = e => (this.avatarUrl = (e.target as FileReader).result as string);
    reader.readAsDataURL(this.selectedFile);
  } catch (err) {
    this.showToast('Image compression failed', 'danger');
  }



    // Preview immediately

  }

async compressImage(file: File, maxSizeKB: number = 200): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => {
      img.src = reader.result as string;
    };
    reader.onerror = reject;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      // Resize proportionally (avoid over-compression)
      const scale = Math.min(1, Math.sqrt((maxSizeKB * 1024) / file.size));
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        blob => {
          if (!blob) reject('Compression failed');
          else resolve(blob);
        },
        'image/jpeg',
        0.8 // quality factor
      );
    };
  });
}



  /** ─────────────────────────────────────────────
   *  Update Member (text fields + photo)
   *  ───────────────────────────────────────────── */
  async updateMember() {
    if (!this.member) return;
    this.isSaving = true;

    try {
      // If a new photo is selected, encode and attach it
      if (this.selectedFile) {
        this.member.photoBase64 = await this.fileToBase64(this.selectedFile);
      }

      // Save updated member
      const updatedMember = await this.memberService.updateMember(this.member);

      await this.showToast('Member updated successfully', 'success');
      this.router.navigate([
        '/tabs/member-detail',
        encodeURIComponent(updatedMember._id!),
      ]);
    } catch (err) {
      console.error('Error updating member:', err);
      await this.showToast('Error updating member', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  /** ─────────────────────────────────────────────
   *  Navigation helper
   *  ───────────────────────────────────────────── */
  goBack() {
    if (this.member?._id) {
      this.router.navigate(['/tabs/member-detail', encodeURIComponent(this.member._id)]);
    } else {
      this.router.navigate(['/tabs/members']);
    }
  }

  /** ─────────────────────────────────────────────
   *  Stub for camera capture (future use)
   *  ───────────────────────────────────────────── */
async takePhoto() {
  try {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera
    });

    if (!image?.dataUrl) return;

    // Convert Data URL → Blob → File
    const response = await fetch(image.dataUrl);
    const blob = await response.blob();
    const file = new File([blob], 'photo.jpg', { type: blob.type });

    // 📏 Compress camera image to around 350 KB
    const compressedBlob = await this.compressImage(file, 350);
    this.selectedFile = new File([compressedBlob], 'photo.jpg', {
      type: 'image/jpeg',
    });

    // Update preview
    const reader = new FileReader();
    reader.onload = e => (this.avatarUrl = (e.target as FileReader).result as string);
    reader.readAsDataURL(this.selectedFile);

  } catch (error) {
    console.error('Camera error:', error);
    this.showToast('Unable to capture photo', 'danger');
  }
}


  /** ─────────────────────────────────────────────
   *  Toast utility
   *  ───────────────────────────────────────────── */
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
