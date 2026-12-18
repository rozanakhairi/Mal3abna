import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Field, FieldRequest } from '../models/field.model';

@Injectable({
  providedIn: 'root'
})
export class FieldService {

  private apiUrl = `${environment.apiUrl}/fields`;

  constructor(private http: HttpClient) { }

  getAllFields(): Observable<Field[]> {
    return this.http.get<Field[]>(this.apiUrl);
  }

  getAvailableFields(): Observable<Field[]> {
    return this.http.get<Field[]>(`${this.apiUrl}/available`);
  }

  getFieldById(id: number): Observable<Field> {
    return this.http.get<Field>(`${this.apiUrl}/${id}`);
  }

  getFieldsByOwner(ownerId: number): Observable<Field[]> {
    return this.http.get<Field[]>(`${this.apiUrl}/owner/${ownerId}`);
  }

  createField(field: FieldRequest): Observable<Field> {
    return this.http.post<Field>(this.apiUrl, field);
  }

  updateField(id: number, field: FieldRequest): Observable<Field> {
    return this.http.put<Field>(`${this.apiUrl}/${id}`, field);
  }

  deleteField(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
