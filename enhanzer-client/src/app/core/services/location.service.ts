import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Location } from '../../core/models/auth.models';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private http = inject(HttpClient);

  getLocations(): Observable<Location[]> {
    return this.http.get<Location[]>('http://localhost:5034/api/locations');
  }
}
