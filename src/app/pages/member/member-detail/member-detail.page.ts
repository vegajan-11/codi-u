import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { InfoRowComponent } from '../../../components/info-row/info-row.component';
import { MemberService } from '../services/member.service';
import { MemberModel , getAge} from '../../../models/member.model';
import { IonHeader, IonTitle, IonToolbar, IonContent,IonIcon, IonFab, IonFabButton,IonBackButton, IonButton, IonButtons, IonCard, IonAvatar, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonList, IonItem, IonLabel , IonItemDivider} from '@ionic/angular/standalone';
import { addIcons,  } from 'ionicons';
import { atCircleOutline, createOutline, trashOutline, personCircleOutline } from 'ionicons/icons';
import { DatePipe } from '@angular/common';
  
@Component({
  selector: 'app-member-detail',
  templateUrl: './member-detail.page.html',
  styleUrls: ['./member-detail.page.scss'],
  imports:[ IonHeader, IonTitle,IonToolbar, IonContent,IonIcon, IonFab, IonFabButton ,IonBackButton,IonButton,  IonButtons, RouterLink, IonCard, IonAvatar, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonList, IonItem, IonLabel, DatePipe, InfoRowComponent, IonItemDivider],
})
export class MemberDetailPage implements OnInit, OnDestroy {
  
  member?: MemberModel;
  private sub?: Subscription;
  memberId!: string;
  constructor(
    private route: ActivatedRoute,
    private memberService: MemberService,
      private router: Router
  ) {
      addIcons({ createOutline, trashOutline, personCircleOutline, atCircleOutline });
   
  }

  photoLoaded = false;


  // expose helper to template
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


  openMemberEdit(member: MemberModel) {
   if (!member._id) return;
  this.router.navigate(['/tabs/member/edit', encodeURIComponent(member._id)]);
}
  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  async deleteMember() {
    if (!this.member) return;

    await this.memberService.deleteMember(this.member);
    this.router.navigate(['/tabs/members']); // back to list
  }
}
