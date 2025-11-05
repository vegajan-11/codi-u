import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { IonicModule} from '@ionic/angular';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { CaregroupModel } from '../../../models/caregroup.model';
import { CaregroupService } from '../../../services/caregroup/caregroup-service';
@Component({
  selector: 'app-add-group',
  templateUrl: './add-caregroup.page.html',
  styleUrls: ['./add-caregroup.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
   
  ]
})
export class AddCaregroupPage implements OnInit {
  caregroup: CaregroupModel = {} as CaregroupModel;
  isSaving = false;

  constructor(
    private caregroupService: CaregroupService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {}

  async saveCaregroup(form: NgForm) {
    if (form.invalid) return;
    this.isSaving = true;
    try {
      await this.caregroupService.addCaregroup(this.caregroup);
      this.showToast('group saved successfully', 'success');
      this.router.navigate(['/tabs/caregroups']);
    } catch (err) {
      this.showToast('Error saving care group', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  resetForm(form: NgForm) {
    form.resetForm();
    this.caregroup = {} as CaregroupModel;
    this.showToast('Form cleared', 'medium');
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