import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface User {
  id: number;
  nom: string;
  email: string;
  role: 'admin' | 'formateur' | 'apprenant';
  statut: 'actif' | 'inactif';
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  nom: string;
  email: string;
  password: string;
  role: 'apprenant' | 'formateur';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiBase = 'http://localhost/gestion_formation/auth';
  private http = inject(HttpClient);
  private router = inject(Router);
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.loadUserFromStorage();
  }

  private getHttpOptions() {
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      }),
      withCredentials: true
    };
  }

  login(credentials: LoginData): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiBase}/login.php`, 
      credentials, 
      this.getHttpOptions()
    ).pipe(
      tap(response => {
        if (response.success && response.user && response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          this.currentUserSubject.next(response.user);
          this.redirectBasedOnRole(response.user.role);
        }
      })
    );
  }

  register(userData: RegisterData): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiBase}/register.php`, 
      userData, 
      this.getHttpOptions()
    );
  }

  private redirectBasedOnRole(role: string): void {
    switch(role) {
      case 'admin':
        this.router.navigate(['/admin']);
        break;
      case 'formateur':
        this.router.navigate(['/formateur']);
        break;
      case 'apprenant':
        this.router.navigate(['/apprenant']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAdmin(): boolean {
    return this.getUser()?.role === 'admin';
  }

  isFormateur(): boolean {
    return this.getUser()?.role === 'formateur';
  }

  isApprenant(): boolean {
    return this.getUser()?.role === 'apprenant';
  }

  private loadUserFromStorage(): void {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (userData && token) {
      try {
        const user = JSON.parse(userData);
        this.currentUserSubject.next(user);
      } catch (e) {
        this.logout();
      }
    }
  }
}