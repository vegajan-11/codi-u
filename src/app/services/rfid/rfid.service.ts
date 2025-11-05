import { Injectable } from '@angular/core';
import PouchDB from 'pouchdb';
import PouchFind from 'pouchdb-find';
import { RfidModel } from '../../models/rfid.model';
import { DatabaseService } from '../database-service';

PouchDB.plugin(PouchFind);

@Injectable({ providedIn: 'root' })
export class RfidService {
  private localDb: any;

  constructor(private dbService: DatabaseService) {
    this.localDb = this.dbService.getDb('rfids');
    this.createIndexes();
  }

  private async createIndexes() {
    try {
      await this.localDb.createIndex({ index: { fields: ['code'] } });
      await this.localDb.createIndex({ index: { fields: ['memberId'] } });
      console.log('Indexes on code and memberId created/exists ✅');
    } catch (err) {
      console.error('Error creating indexes:', err);
    }
  }

  async assignRfid(memberId: string, code: string): Promise<{ success: boolean; message: string }> {
    const id = `rfid:${code.trim()}`;

    try {
      const existing = await this.localDb.get(id);
      if (existing.memberId !== memberId) {
        return { success: false, message: `RFID already assigned to another member.` };
      }
      return { success: false, message: `RFID already assigned to this member.` };
    } catch (err: any) {
      if (err.status !== 404) throw err;
    }

    const rfid: RfidModel = {
      id,
      memberId,
      code: code.trim(),
      assignedAt: new Date().toISOString(),
    };

    await this.localDb.put({ _id: id, ...rfid });

    return { success: true, message: `RFID ${code} assigned successfully.` };
  }

  async getRfidsByMember(memberId: string): Promise<RfidModel[]> {
    const result = await this.localDb.find({ selector: { memberId } });
    return result.docs as RfidModel[];
  }

  async removeRfid(code: string): Promise<void> {
    const id = `rfid:${code.trim()}`;
    const doc = await this.localDb.get(id);
    await this.localDb.remove(doc);
  }

  async getMemberByRfid(code: string): Promise<RfidModel | null> {
    const result = await this.localDb.find({ selector: { code: code.trim() }, limit: 1 });
    return result.docs[0] || null;
  }
}
