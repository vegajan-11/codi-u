import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MemberComponent } from 'src/app/components/member/member.component';
import { MenuController } from '@ionic/angular';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonSearchbar,
  IonCol,
  IonGrid,
  IonRow,
  IonMenu,
  IonButtons,
  IonMenuButton,
  IonMenuToggle,
  IonChip,
} from '@ionic/angular/standalone';
import { MemberService } from '../../../services/member/member.service';
import { MemberModel } from '../../../models/member.model.js';
import { addIcons } from 'ionicons';
import {
  add,
  personAddOutline,
  removeCircleOutline,
  downloadOutline,
  peopleOutline,
  giftOutline,
  closeCircle,
} from 'ionicons/icons';
import { Router, RouterModule } from '@angular/router';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import jsPDF from 'jspdf';
import autoTable, { UserOptions } from 'jspdf-autotable';

@Component({
  selector: 'app-members',
  templateUrl: './members.page.html',
  styleUrls: ['./members.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonList,
    CommonModule,
    FormsModule,
    IonItem,
    IonLabel,
    MemberComponent,
    IonIcon,
    RouterModule,
    IonSearchbar,
    IonCol,
    IonGrid,
    IonRow,
    IonMenu,
    IonButtons,
    IonMenuButton,
    IonMenuToggle,
    IonChip,
  ],
})
export class MembersPage implements OnInit {
  members: MemberModel[] = [];
  private members$ = new BehaviorSubject<MemberModel[]>([]);
  private searchQuery$ = new BehaviorSubject<string>('');
  activeFilter: string | null = null;

  private data = inject(MemberService);
  constructor(
    private memberService: MemberService,
    private menuCtrl: MenuController,
    private router: Router
  ) {
    addIcons({
      add,
      personAddOutline,
      removeCircleOutline,
      downloadOutline,
      peopleOutline,
      giftOutline,
      closeCircle,
    });
  }

  // 🔹 filtered members stream
  filteredMembers$ = combineLatest([this.members$, this.searchQuery$]).pipe(
    map(([members, query]) => {
      const terms = query
        .toLowerCase()
        .split(' ')
        .filter((t) => t);

      return members.filter((m) => {
        // build a searchable string (add more fields as needed)
        const haystack = `
          ${m.firstName} ${m.lastName}
          ${m.nationality}
          ${m.occupation}
          ${m.skills}
        `.toLowerCase();

        return terms.every((term) => haystack.includes(term));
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

  //export to PDF

  exportToPDF() {
    this.filteredMembers$.pipe(take(1)).subscribe((members) => {
      const doc = new jsPDF({
        orientation: 'landscape', // 👈 landscape
        unit: 'mm', // measurement unit
        format: 'a4',
      });

      doc.text('Members List', 14, 10);

      autoTable(doc, {
        startY: 20,
        head: [
          [
            'Name',
            'Gender',
            'DOB',
            'Nationality',
            'Civil Status',
            'Address',
            'Contact Number',
            'Occupation',
            'Skills',
            'Active',
          ],
        ],
        body: members.map((m) => [
          `${m.lastName}, ${m.firstName}`.toUpperCase(),
          m.gender,
          m.dateOfBirth,
          m.nationality,
          m.civilStatus,
          m.address,
          m.contactNumber,
          m.occupation,
          m.skills,
          m.isActive ? 'Yes' : 'No',
        ]),
        styles: { fontSize: 8 },
      } as UserOptions);

      doc.save('members.pdf');
    });
  }



  async ngOnInit() {
    this.memberService.getMembers().subscribe((data) => {
      // ✅ push data into the BehaviorSubject stream
      this.members$.next(data);
      this.memberService.activeFilter$.subscribe((filter) => {
        this.activeFilter = filter;
      });
    });

   
  }
}
