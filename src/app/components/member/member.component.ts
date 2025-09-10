import { ChangeDetectionStrategy, Component, inject, Input, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Platform, IonContent, IonHeader, IonTitle, IonToolbar,IonList,IonAvatar, IonItem, IonLabel,IonNote,IonIcon, IonCard, IonCardContent, IonCol, IonGrid, IonRow } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronForward, personCircleOutline } from 'ionicons/icons';
import { MemberModel, getAge } from '../../models/member.model';
import { MemberService } from '../../pages/member/services/member.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-member',
  templateUrl: './member.component.html',
  styleUrls: ['./member.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar,IonList,IonAvatar, IonItem, IonLabel,IonNote,IonIcon, IonCard, IonCardContent, IonCol, IonGrid, IonRow, DatePipe ],
})

export class MemberComponent  implements OnInit {
  
  private platform = inject(Platform);
  @Input() member?: MemberModel;
    private data = inject(MemberService);
  isIos() {
    return this.platform.is('ios')
  }
  constructor(private router: Router, private memberService: MemberService) {
    addIcons({ chevronForward, personCircleOutline });
  }
 
openMemberDetail(member: MemberModel) {
   if (!member._id) return;
  this.router.navigate(['/tabs/member-detail', encodeURIComponent(member._id)]);
}
photoLoaded = false;

  // expose helper to template
  getAge = getAge;

  ngOnInit() {}

}

