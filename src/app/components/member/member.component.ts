import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { DatePipe, CommonModule } from '@angular/common';
import { Platform, IonIcon, IonCard, IonCardContent, IonCol, IonGrid, IonRow } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronForward, personCircleOutline } from 'ionicons/icons';
import { MemberModel, getAge } from '../../models/member.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-member',
  templateUrl: './member.component.html',
  styleUrls: ['./member.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonIcon, IonCard, IonCardContent, IonCol, IonGrid, IonRow, DatePipe, CommonModule],
})
export class MemberComponent {
  private platform = inject(Platform);
  @Input() member?: MemberModel;

  photoLoaded = false;

  constructor(private router: Router) {
    addIcons({ chevronForward, personCircleOutline });
  }

  isIos() {
    return this.platform.is('ios');
  }

  getAge = getAge;

  openMemberDetail(member: MemberModel) {
    if (!member._id) return;
    this.router.navigate(['/tabs/member-detail', encodeURIComponent(member._id)]);
  }

  // 🆕 Returns base64 or default image directly
  get avatarUrl(): string {
    return this.member?.photoBase64 || 'assets/default-avatar.png';
  }
}
