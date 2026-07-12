import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:5163/api'; // ← your port
  private readonly TOKEN_KEY = 'auth_token';

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/auth/login`, request)
      .pipe(tap(res => sessionStorage.setItem(this.TOKEN_KEY, res.token)));
  }

  get token(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  get isLoggedIn(): boolean {
    return !!this.token;
  }

  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
  }
}
