import { Injectable } from '@angular/core';
import { EventModel } from '../../models/event.model';
import { BehaviorSubject, map } from 'rxjs';
import { DatabaseService } from '../database-service';

@Injectable({ providedIn: 'root' })
export class EventService {
  private events$ = new BehaviorSubject<EventModel[]>([]);

  constructor(private dbService: DatabaseService) {
    // Subscribe to shared DB changes from DatabaseService
    this.dbService.getDocs$('events')
      .pipe(
        map(docs => docs.map((doc: any) => new EventModel(doc)))
      )
      .subscribe(events => this.events$.next(events));
  }

  /** 🔄 Get observable for all events */
  getEvents() {
    return this.events$.asObservable();
  }

  /** ➕ Add new event */
  async addEvent(event: EventModel) {
    const db = this.dbService.getDb('events');
    try {
      const doc: any = { ...event };

      // Normalize date to YYYY-MM-DD
      if (doc.date) {
        const date = new Date(doc.date);
        doc.date = date.toISOString().split('T')[0];
      }

      delete doc._id;
      delete doc._rev;

      await db.post(doc);
    } catch (err) {
      console.error('Error adding event:', err);
    }
  }

  /** ✏️ Update existing event */
  async updateEvent(event: EventModel) {
    const db = this.dbService.getDb('events');
    if (!event._id || !event._rev) {
      throw new Error('Event must have _id and _rev to update');
    }

    const updated: any = { ...event };
    if (updated.date) {
      const date = new Date(updated.date);
      updated.date = date.toISOString().split('T')[0];
    }

    try {
      const response = await db.put(updated);
      updated._rev = response.rev; // update revision
      return updated;
    } catch (err) {
      console.error('Error updating event:', err);
      throw err;
    }
  }

  /** 🔍 Get single event by id */
  async getEvent(id: string) {
    const db = this.dbService.getDb('events');
    return db.get(id);
  }

  /** ❌ Delete event */
  async deleteEvent(event: EventModel): Promise<void> {
    const db = this.dbService.getDb('events');
    await db.remove(event._id, event._rev);
  }
  getEventById(id: string) {
  return this.events$.pipe(
    map(events => events.find(e => e._id === id))
  );
}

}
