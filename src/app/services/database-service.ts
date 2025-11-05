// database.service.ts
import { Injectable } from '@angular/core';
import PouchDB from 'pouchdb';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DatabaseService {
  private dbs: { [key: string]: any } = {};
  private subjects: { [key: string]: BehaviorSubject<any[]> } = {};
  private changesFeeds: { [key: string]: any } = {};

  getDb(dbName: string) {
    if (!this.dbs[dbName]) {
      const localDb = new PouchDB(dbName);
      const remoteUrl = `${environment.protocol}://${environment.username}:${environment.password}@${environment.host}:${environment.port}/${dbName}`;
      const remoteDb = new PouchDB(remoteUrl);

      // 🔄 Start sync once
      localDb.sync(remoteDb, {
        live: true,
        retry: true,
        heartbeat: 10000,
        timeout: false
      })
      .on('paused', (err: any) => console.log(`${dbName} sync paused`, err))
      .on('active', () => console.log(`${dbName} sync resumed`))
      .on('error', (err: any) => console.error(`${dbName} sync error`, err));

      this.dbs[dbName] = localDb;

      // 📡 Create a subject to broadcast changes
      this.subjects[dbName] = new BehaviorSubject<any[]>([]);

      // 🧹 Cancel old feed if exists
      if (this.changesFeeds[dbName]) {
        this.changesFeeds[dbName].cancel();
      }

      // 👂 Listen once per DB
      this.changesFeeds[dbName] = localDb
        .changes({ since: 'now', live: true, include_docs: true })
        .on('change', () => this.loadAllDocs(dbName));
      
      // Initial load
      this.loadAllDocs(dbName);
    }

    return this.dbs[dbName];
  }

  getDocs$(dbName: string) {
    this.getDb(dbName); // ensure DB is initialized
    return this.subjects[dbName].asObservable();
  }

  private async loadAllDocs(dbName: string) {
    const db = this.dbs[dbName];
    const result = await db.allDocs({ include_docs: true });
    const docs = result.rows.map((r: any) => r.doc);
    this.subjects[dbName].next(docs);
  }

  // 🔹 Save an attachment to a document
async saveAttachment(dbName: string, docId: string, attachmentName: string, file: Blob | File, contentType: string) {
  const db = this.getDb(dbName);
  const doc = await db.get(docId);
  await db.putAttachment(docId, attachmentName, doc._rev, file, contentType);
  console.log(`📎 Attachment '${attachmentName}' saved for ${docId}`);
}

// 🔹 Load an attachment (as Blob)
async getAttachment(dbName: string, docId: string, attachmentName: string): Promise<Blob> {
  const db = this.getDb(dbName);
  return await db.getAttachment(docId, attachmentName);
}

// 🔹 Delete an attachment
async deleteAttachment(dbName: string, docId: string, attachmentName: string) {
  const db = this.getDb(dbName);
  const doc = await db.get(docId);
  await db.removeAttachment(docId, attachmentName, doc._rev);
  console.log(`🗑️ Attachment '${attachmentName}' deleted from ${docId}`);
}

  
}
