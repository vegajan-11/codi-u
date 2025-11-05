export class MemberModel {
  _id?: string;
  _rev?: string;
  isPendingUpload?: boolean;

  // 🔹 Basic Info
  firstName!: string;
  lastName!: string;
  gender!: string;
  dateOfBirth!: string;
  nationality?: string;
  civilStatus?: string;
  address!: string;
  contactNumber?: string;

  // 🔹 Church Info
  baptismDate?: string;       // When baptized
  membershipDate?: string;    // When became a member
  ministry?: string;          // Worship, Youth, Outreach, etc.
  caregroup?: string;         // Small group / cell group
  roles?: string[];           // e.g., Elder, Leader, Member

  // 🔹 Participation
  occupation?: string;
  skills?: string;
  volunteerInterests?: string[];

  // 🔹 Admin
  notes?: string;
  isActive: boolean = true;
   photoBase64?: string;

  constructor(init?: Partial<MemberModel>) {
    Object.assign(this, init);
  }
}

export function getAge(dob: string): number {
  const birthDate = new Date(dob);
  const diff = Date.now() - birthDate.getTime();
  return new Date(diff).getUTCFullYear() - 1970;
}

