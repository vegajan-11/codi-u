import { Injectable } from '@angular/core';
import { MemberModel } from '../../models/member.model';
import { BehaviorSubject, map } from 'rxjs';
import { DatabaseService } from '../database-service';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private members$ = new BehaviorSubject<MemberModel[]>([]);
  activeFilter$ = new BehaviorSubject<string | null>(null);

  constructor(private dbService: DatabaseService) {
    // Subscribe to live members list
    this.dbService.getDocs$('members')
      .pipe(map(docs => docs.map((doc: any) => new MemberModel(doc))))
      .subscribe(members => {
        this.members$.next(members);
      });

    // Run sync stub when online (local-only version)
    window.addEventListener('online', () => this.syncPendingMembers());
  }

  /** 📋 Observable for member list */
  getMembers() {
    return this.members$.asObservable();
  }

  /** ➕ Add new member */
  async addMember(member: MemberModel) {
    const db = this.dbService.getDb('members');
    const doc = { ...member };
    delete doc._id;
    delete doc._rev;
    await db.post(doc);
    this.resetFilter();
  }

  /** ✏️ Update existing member (including Base64 photo) */
  async updateMember(member: MemberModel) {
    const db = this.dbService.getDb('members');
    const existing = await db.get(member._id).catch(() => null);

    if (existing) {
      member._rev = existing._rev;
    }

    await db.put(member);
    return member;
  }


  

  /** 🔍 Get single member */
  async getMember(id: string): Promise<MemberModel> {
    const db = this.dbService.getDb('members');
    return db.get(id);
  }

  /** 🖼 Save Base64 photo directly in document */
  async saveMemberAvatar(memberId: string, base64DataUrl: string) {
    const db = this.dbService.getDb('members');
    const doc = await db.get(memberId);
    doc.photoBase64 = base64DataUrl;
    await db.put(doc);
    console.log(`🖼 Avatar stored inline for ${memberId}`);
  }

  /** 🖼 Load photo directly from document */
  async loadMemberAvatar(memberId: string): Promise<string> {
    const db = this.dbService.getDb('members');
    try {
      const doc = await db.get(memberId);
      return doc.photoBase64 || 'assets/default-avatar.png';
    } catch {
      return 'assets/default-avatar.png';
    }
  }

  /** 🗑 Delete avatar from document */
  async deleteMemberAvatar(memberId: string) {
    const db = this.dbService.getDb('members');
    const doc = await db.get(memberId);
    delete doc.photoBase64;
    await db.put(doc);
    console.log(`🧹 Avatar deleted for ${memberId}`);
  }

  /** 🎂 Show birthday celebrants */
  async showBirthdayCelebrants() {
    const members = this.members$.getValue();
    const currentMonth = new Date().getMonth();

    const celebrants = members
      .filter(m => m.dateOfBirth)
      .sort((a, b) => {
        const dayA = new Date(a.dateOfBirth).getDate();
        const dayB = new Date(b.dateOfBirth).getDate();
        return dayA - dayB;
      })
      .filter(m => new Date(m.dateOfBirth).getMonth() === currentMonth);

    this.members$.next(celebrants);
    this.activeFilter$.next('birthday');
  }

  resetFilter() {
    this.activeFilter$.next(null);
  }

  /** 🗑 Delete member */
  async deleteMember(member: MemberModel): Promise<void> {
    const db = this.dbService.getDb('members');
    await db.remove(member._id, member._rev);
  }

  /** 👤 Watch a specific member reactively */
  getMemberById(id: string): BehaviorSubject<MemberModel | undefined> {
    const member$ = new BehaviorSubject<MemberModel | undefined>(undefined);
    this.getMembers().subscribe(members => {
      const found = members.find(m => m._id === id);
      member$.next(found);
    });
    return member$;
  }

  /** 🔄 Offline stub (no cloud sync) */
  async syncPendingMembers() {
    console.log('🛰 Offline mode: no remote sync');
  }
}
