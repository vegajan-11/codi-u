import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { EventService } from '../../../services/event/event.service';
import { EventModel } from '../../../models/event.model';
import { Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { addCircleOutline, calendar } from 'ionicons/icons';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonMenuButton,
  IonCardTitle,
  IonCardSubtitle,
  IonMenu,
  IonButtons,
  IonList,
  IonItem,
  IonIcon,
  IonLabel,
  IonMenuToggle,
  IonSearchbar,
} from '@ionic/angular/standalone';
import { BehaviorSubject, combineLatest, map } from 'rxjs';

@Component({
  selector: 'app-events',
  templateUrl: './events.page.html',
  styleUrls: ['./events.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonMenuButton,
    IonCardTitle,
    IonCardSubtitle,
    IonMenu,
    IonButtons,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    DatePipe,
    IonMenuToggle,
    RouterModule,
    IonSearchbar,
    CommonModule
  ],
})
export class EventsPage implements OnInit {
  private events$ = new BehaviorSubject<EventModel[]>([]);
  events: EventModel[] = [];
  private searchQuery$ = new BehaviorSubject<string>('');
  constructor(private router: Router, private eventService: EventService) {
    addIcons({ addCircleOutline, calendar });
  }
  openEventDetail(event: EventModel) {
    if (!event._id) return;
    this.router.navigate(['/tabs/event-detail', encodeURIComponent(event._id)]);
  }

  updateSearch(query: string) {
    this.searchQuery$.next(query);
  }

  filteredEvents$ = combineLatest([this.events$, this.searchQuery$]).pipe(
    map(([events, query]) => {
      const terms = query
        .toLowerCase()
        .split(' ')
        .filter((t) => t);

      return events.filter((m) => {
        // build a searchable string (add more fields as needed)
        const haystack = `
          ${m.title} 
          ${m.speakers}
          ${m.description}
          ${m.location}
        `.toLowerCase();

        return terms.every((term) => haystack.includes(term));
      });
    })
  );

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

  async ngOnInit() {
              this.eventService.getEvents().subscribe(data => {
    // ✅ push data into the BehaviorSubject stream
    this.events$.next(data);
   
  });

  
  }
}
