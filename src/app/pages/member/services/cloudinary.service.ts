import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CloudinaryService {
  private cloudName = 'dv8rvynfb';             // ⬅️ replace with your Cloudinary cloud name
  private uploadPreset = 'unsigned_preset';       // ⬅️ replace with your unsigned upload preset

  constructor(private http: HttpClient) {}

  /**
   * Upload image to Cloudinary
   * @param file The file to upload
   * @returns Observable with Cloudinary response
   */
  uploadImage(file: File): Promise<string> {
    const url = `https://api.cloudinary.com/v1_1/${this.cloudName}/image/upload`;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', this.uploadPreset);

    return this.http.post<any>(url, formData).toPromise()
      .then(res => res.secure_url);
  }
}
