import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm, FormsModule } from '@angular/forms';
import { CaregroupService } from '../../../services/caregroup/caregroup-service';
import { CaregroupModel } from '../../../models/caregroup.model';
import { ToastController,IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-edit-caregroup',
  templateUrl: './edit-caregroup.page.html',
  styleUrls: ['./edit-caregroup.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
   IonicModule
  ]
})
export class EditCaregroupPage implements OnInit {
  caregroup: CaregroupModel = {} as CaregroupModel;
  isSaving = false;

  constructor(
    private route: ActivatedRoute,
    private caregroupService: CaregroupService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.caregroupService.getCaregroupById(id).subscribe(caregroup => {
        if (caregroup) {
          this.caregroup = { ...caregroup };
        }
      });
    }
  }

  async saveCaregroup(form: NgForm) {
    if (form.invalid) return;
    this.isSaving = true;
    try {
      await this.caregroupService.updateCaregroup(this.caregroup);
      this.showToast('caregroup updated successfully', 'success');
      this.router.navigate(['/tabs/caregroups']);
    } catch (err) {
      this.showToast('Error updating caregroup', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  cancel() {
    this.router.navigate(['/tabs/caregroups']);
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