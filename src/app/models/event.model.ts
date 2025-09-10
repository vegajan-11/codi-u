export class EventModel {
  _id?: string;
  _rev?: string;

  // 🔹 Basic Info
  title!: string;             // Event name (e.g., Sunday Worship Service)
  description?: string;       // Optional details
  date!: string;              // "YYYY-MM-DD"
  time?: string;              // Optional start time
  location?: string;          // Venue (church hall, online, etc.)
  type?: string;              // Worship, Fellowship, Training, etc.

  // 🔹 Organizing

  speakers?: string;        // name/s of speaker/s


  constructor(init?: Partial<EventModel>) {
    Object.assign(this, init);
  }
}
