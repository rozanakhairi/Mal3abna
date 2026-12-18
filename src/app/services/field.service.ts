
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Field data returned from the backend
export interface Field {
  id: number;
  name: string;
  location: string;
  description: string;
  pricePerHour: number;
  imageUrl: string;
  sportType: string;
  available: boolean;
  ownerId: number;
}

@Injectable({
  providedIn: 'root'
})
export class FieldService {

  private apiUrl = 'http://localhost:8080/api/fields';

  constructor(private http: HttpClient) { }

  // Get all fields from the backend
  getAllFields(): Observable<Field[]> {
    return this.http.get<Field[]>(this.apiUrl);
  }

  // Get one field by its ID
  getFieldById(id: number): Observable<Field> {
    return this.http.get<Field>(`${this.apiUrl}/${id}`);
  }

}
