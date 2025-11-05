export class RfidModel {
  id?: string;         // _id if using CouchDB/PouchDB
  memberId!: string;   // reference to MemberModel._id
  code!: string;       // RFID tag value
  assignedAt!: string;  // ISO date string
}
