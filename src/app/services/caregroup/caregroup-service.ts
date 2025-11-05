import { Injectable } from '@angular/core';
import { CaregroupModel } from '../../models/caregroup.model';
import { BehaviorSubject, map } from 'rxjs';
import { DatabaseService } from '../database-service';

@Injectable({ providedIn: 'root' })
export class CaregroupService {
  private caregroups$ = new BehaviorSubject<CaregroupModel[]>([]);

  constructor(private dbService: DatabaseService) {
    // Subscribe to shared DB changes from DatabaseService
    this.dbService.getDocs$('caregroups')
      .pipe(map(docs => docs.map((doc: any) => new CaregroupModel(doc))))
      .subscribe(caregroups => this.caregroups$.next(caregroups));
  }

  /** Observable for caregroups */
  getCaregroups() {
    return this.caregroups$.asObservable();
  }

  async addCaregroup(caregroup: CaregroupModel) {
    const db = this.dbService.getDb('caregroups');
    try {
      const doc: any = { ...caregroup };
      if (doc.date) doc.date = new Date(doc.date).toISOString().split('T')[0];
      delete doc._id;
      delete doc._rev;
      await db.post(doc);
    } catch (err) {
      console.error('Error adding caregroup:', err);
    }
  }

  async updateCaregroup(caregroup: CaregroupModel) {
    const db = this.dbService.getDb('caregroups');
    if (!caregroup._id || !caregroup._rev) throw new Error('Caregroup must have _id and _rev');

    const updated: any = { ...caregroup };
    if (updated.date) updated.date = new Date(updated.date).toISOString().split('T')[0];

    try {
      const response = await db.put(updated);
      updated._rev = response.rev;
      return updated;
    } catch (err) {
      console.error('Error updating caregroup:', err);
      throw err;
    }
  }

  async getCaregroup(id: string) {
    const db = this.dbService.getDb('caregroups');
    return db.get(id);
  }

  async deleteCaregroup(caregroup: CaregroupModel) {
    const db = this.dbService.getDb('caregroups');
    await db.remove(caregroup._id, caregroup._rev);
  }

  /** Get observable for a single caregroup by id */
  getCaregroupById(id: string) {
    return this.caregroups$.pipe(
      map(list => list.find(c => c._id === id))
    );
  }
}
