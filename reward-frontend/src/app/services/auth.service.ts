import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = 'http://localhost:9090/api/v1/user';

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/login`, credentials);
  }

  saveToken(token: string) {
    sessionStorage.setItem('jwt_token', token); 
  }

  getToken(): string | null {
    return sessionStorage.getItem('jwt_token'); 
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout() {
  
    sessionStorage.clear(); 
    this.router.navigate(['/login']);
  }

  // --- Role Management ---
  getRole(): string {
    const token = this.getToken();
    if (!token) return '';
    try {
      const payloadPart = token.split('.')[1];
      const decodedPayload = atob(payloadPart);
      const payloadObj = JSON.parse(decodedPayload);
      return payloadObj.role || '';
    } catch (e) {
      return '';
    }
  }

  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  // --- ADMIN API CALLS ---
  
  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/all`);
  }

  addUser(user: any): Observable<string> {
    // responseType: 'text' because backend returns a String message
    return this.http.post(`${this.baseUrl}/add`, user, { responseType: 'text' });
  }

  deleteUser(username: string): Observable<string> {
    return this.http.delete(`${this.baseUrl}/delete/${username}`, { responseType: 'text' });
  }
}