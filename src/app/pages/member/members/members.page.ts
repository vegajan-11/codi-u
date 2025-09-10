import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MemberComponent } from 'src/app/components/member/member.component';
import { MenuController } from '@ionic/angular';
import { IonContent, IonHeader, IonTitle, IonToolbar,IonList,IonAvatar, IonItem, IonLabel,IonIcon, IonFabButton, IonFab, IonSearchbar,IonCol, IonGrid, IonRow, IonMenu, IonButtons, IonMenuButton, IonMenuToggle , IonChip} from '@ionic/angular/standalone';
import { MemberService } from '../services/member.service';
import { MemberModel } from '../../../models/member.model.js';
import { addIcons } from 'ionicons';
import { add, personAddOutline, removeCircleOutline, downloadOutline, peopleOutline, giftOutline, closeCircle } from 'ionicons/icons';
import { Router, RouterModule } from '@angular/router';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';

@Component({
  selector: 'app-members',
  templateUrl: './members.page.html',
  styleUrls: ['./members.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, IonList, IonAvatar, CommonModule, FormsModule, IonItem, IonLabel, MemberComponent, IonFabButton, IonFab, IonIcon, RouterModule, IonSearchbar, IonCol, IonGrid, IonRow, IonMenu, IonButtons, IonMenuButton, IonMenuToggle, IonChip]
})
export class MembersPage implements OnInit {

 members: MemberModel[] = [];
 private members$ = new BehaviorSubject<MemberModel[]>([]);
  private searchQuery$ = new BehaviorSubject<string>('');
   activeFilter: string | null = null;


  private data = inject(MemberService);
  constructor(private memberService: MemberService,  private menuCtrl: MenuController,private router: Router,) {
    addIcons({ add, personAddOutline, removeCircleOutline, downloadOutline, peopleOutline,giftOutline,closeCircle });
  }





  // 🔹 filtered members stream
  filteredMembers$ = combineLatest([
    this.members$,
    this.searchQuery$
  ]).pipe(
    map(([members, query]) => {
      const terms = query.toLowerCase().split(' ').filter(t => t);

      return members.filter(m => {
        // build a searchable string (add more fields as needed)
        const haystack = `
          ${m.firstName} ${m.lastName}
          ${m.nationality}
          ${m.occupation}
          ${m.skills}
        `.toLowerCase();

        return terms.every(term => haystack.includes(term));
      });
    })
  );

  updateSearch(query: string) {
  this.searchQuery$.next(query);
}

showBirthdayCelebrants() {
    this.memberService.showBirthdayCelebrants(); // filter inside service
    this.menuCtrl.close();
  }
clearFilter() {
    this.memberService.resetFilter();
  }

 hideSearch = false;
  private lastScrollTop = 0;

  onScroll(event: any) {
    const scrollTop = event.detail.scrollTop;

    if (scrollTop > this.lastScrollTop && scrollTop > 50) {
      // scrolling down -> hide search
      this.hideSearch = true;
    } else {
      // scrolling up -> show search
      this.hideSearch = false;
    }

    this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop; // prevent negative
  }

  // ✅ Call service debugAdd
  // debugAdd() {
  //   this.memberService.debugAdd();
  // }


async  ngOnInit() {
        this.memberService.getMembers().subscribe(data => {
    // ✅ push data into the BehaviorSubject stream
    this.members$.next(data);
     this.memberService.activeFilter$.subscribe(filter => {
      this.activeFilter = filter;
    });
  });

 await this.memberService.init(); // initialize DB, sync, index, etc.

  }

}
