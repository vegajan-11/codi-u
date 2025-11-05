export class CaregroupModel {
  _id?: string;
  _rev?: string;

  groupName!: string;       
  leader?: string;       


  constructor(init?: Partial<CaregroupModel>) {
    Object.assign(this, init);
  }
}
