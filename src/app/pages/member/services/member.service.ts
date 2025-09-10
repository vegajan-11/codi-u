import { Injectable } from '@angular/core';
import { MemberModel } from '../../../models/member.model';
import PouchDB from 'pouchdb';
import { BehaviorSubject } from 'rxjs';
import PouchFind from 'pouchdb-find';

@Injectable({
  providedIn: 'root',
})
export class MemberService {
  private db: any;
  private remoteDb: any;
  private members$ = new BehaviorSubject<MemberModel[]>([]);
  activeFilter$ = new BehaviorSubject<string | null>(null);

  constructor() {
    PouchDB.plugin(PouchFind);

    // local DB
    this.db = new PouchDB('members');

    // remote CouchDB
    this.remoteDb = new PouchDB('http://admin:1234@127.0.0.1:5984/members');
  }

  /** ✅ Explicit async initializer */
  async init() {
    // ensure index for sorting
    await this.db.createIndex({
      index: { fields: ['lastName'] },
    });

    // start sync
    this.db.sync(this.remoteDb, { live: true, retry: true });

    // initial load
    await this.loadMembers();

    // watch for changes
    this.db
      .changes({ since: 'now', live: true, include_docs: true })
      .on('change', () => this.loadMembers());
  }

  /** ✅ Observable for members */
  getMembers() {
    return this.members$.asObservable();
  }

  /** ✅ Load members with sorted query */
  private async loadMembers() {
    const result = await this.db.find({
      selector: { lastName: { $gte: null } },
      sort: [{ lastName: 'asc' }],
    });

    const members = result.docs.map((doc: any) => new MemberModel(doc));
    this.members$.next(members);
  }

  async debugAdd() {
    const doc = {
      _id: new Date().toISOString(),
      firstName: 'Jeck',
      lastName: 'Dela Vega',
      gender: 'Male',
      dateOfBirth: new Date('1986-01-11').toISOString(),
      nationality: 'Testland',
      civilStatus: 'Single',
      address: 'Test City',
      contactNumber: '0000000000',
    };

    await this.db.put(doc);
  }

  async addMember(member: MemberModel) {
    const doc = { ...member };
    delete doc._id;
    delete doc._rev;
    await this.db.post(doc);
  }

  async updateMember(member: MemberModel) {
    if (!member._id || !member._rev) {
      throw new Error('Member must have _id and _rev to update');
    }
    await this.db.put(member as any);
  }

  async getMember(id: string) {
    return this.db.get(id);
  }

  async showBirthdayCelebrants() {
    const result = await this.db.allDocs({ include_docs: true });
    const currentMonth = new Date().getMonth();

    const celebrants = result.rows
      .filter((r: any) => r.doc?.dateOfBirth)
      .map((r: any) => new MemberModel(r.doc))
      .filter((m: MemberModel) => new Date(m.dateOfBirth).getMonth() === currentMonth);

    this.members$.next(celebrants);
    this.activeFilter$.next('birthday');
  }

  resetFilter() {
    this.loadMembers();
    this.activeFilter$.next(null);
  }

  async deleteMember(member: MemberModel): Promise<void> {
    await this.db.remove(member._id, member._rev);
  }

  getMemberById(id: string): BehaviorSubject<MemberModel | undefined> {
    const member$ = new BehaviorSubject<MemberModel | undefined>(undefined);

    this.db
      .get(id)
      .then((doc: any) => member$.next(new MemberModel(doc)))
      .catch((err: any) => console.error('Error fetching member', err));

    this.db
      .changes({ live: true, include_docs: true, since: 'now', doc_ids: [id] })
      .on('change', (c: any) => {
        if (c.deleted) {
          member$.next(undefined);
        } else if (c.doc) {
          member$.next(new MemberModel(c.doc));
        }
      });

    return member$;
  }
}
