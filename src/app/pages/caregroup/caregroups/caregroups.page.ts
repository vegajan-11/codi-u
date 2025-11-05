import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CaregroupService } from '../../../services/caregroup/caregroup-service';
import { CaregroupModel } from '../../../models/caregroup.model';
import { Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { addCircleOutline, calendar } from 'ionicons/icons';
import { IonicModule, } from '@ionic/angular';
import { BehaviorSubject, combineLatest, map } from 'rxjs';

@Component({
  selector: 'app-caregroups',
  templateUrl: './caregroups.page.html',
  styleUrls: ['./caregroups.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    RouterModule,
    CommonModule
  ],
})
export class CaregroupsPage implements OnInit {
  private caregroups$ = new BehaviorSubject<CaregroupModel[]>([]);
  caregroups: CaregroupModel[] = [];
  private searchQuery$ = new BehaviorSubject<string>('');
  constructor(private router: Router, private caregroupservice: CaregroupService) {
    addIcons({ addCircleOutline, calendar });
  }
  opencaregroupDetail(caregroup: CaregroupModel) {
    if (!caregroup._id) return;
    this.router.navigate(['/tabs/caregroup-detail', encodeURIComponent(caregroup._id)]);
  }

  updateSearch(query: string) {
    this.searchQuery$.next(query);
  }

  filteredcaregroups$ = combineLatest([this.caregroups$, this.searchQuery$]).pipe(
    map(([caregroups, query]) => {
      const terms = query
        .toLowerCase()
        .split(' ')
        .filter((t) => t);

      return caregroups.filter((m) => {
        // build a searchable string (add more fields as needed)
        const haystack = `
          ${m.groupName} 
          ${m.leader}
        `.toLowerCase();

        return terms.every((term) => haystack.includes(term));
      });
    })
  );

  hideSearch = false;
  private lastScrollTop = 0;

  onScroll(caregroup: any) {
    const scrollTop = caregroup.detail.scrollTop;

    if (scrollTop > this.lastScrollTop && scrollTop > 50) {
      // scrolling down -> hide search
      this.hideSearch = true;
    } else {
      // scrolling up -> show search
      this.hideSearch = false;
    }

    this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop; // prcaregroup negative
  }

  async ngOnInit() {
              this.caregroupservice.getCaregroups().subscribe(data => {
    // ✅ push data into the BehaviorSubject stream
    this.caregroups$.next(data);
   
  });

  }
}
