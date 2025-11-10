import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { environment } from '../../../environments/environment';
import { AppState } from '../../store/app.state';
import { loginSuccess, logout } from '../../store/auth/auth.actions';
import { User } from '../../shared/models/user.model';
import { AuthResponse } from '../../shared/models/auth-response.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'tcc_token';
  private readonly USER_KEY = 'tcc_user';
  private currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());

  constructor(
    private http: HttpClient,
    private store: Store<AppState>
  ) {}

  login(email: string, password: string): Observable<AuthResponse> {
    if (!this.http) {
      console.error('HttpClient no está disponible en AuthService');
      throw new Error('HttpClient no está disponible');
    }

    if (!environment?.apiGatewayUrl) {
      console.error('apiGatewayUrl no está configurado en environment');
      throw new Error('URL del API Gateway no está configurada');
    }

    const url = `${environment.apiGatewayUrl}/api/auth/login`;
    console.log('Iniciando login en:', url);

    try {
      const request = this.http.post<AuthResponse>(url, {
        email,
        password
      });

      if (!request) {
        console.error('http.post() retornó undefined');
        throw new Error('Error al realizar la petición HTTP');
      }

      return request.pipe(
        tap(response => {
          if (response) {
            this.storeToken(response.token);
            this.storeRefreshToken(response.refreshToken);
            this.storeUser(response.user);
            this.store.dispatch(loginSuccess({ user: response.user, token: response.token }));
            this.currentUserSubject.next(response.user);
          }
        })
      );
    } catch (error) {
      console.error('Error en AuthService.login():', error);
      throw error;
    }
  }

  register(firstName: string, lastName: string, email: string, password: string, confirmPassword: string): Observable<AuthResponse> {
    if (!this.http) {
      console.error('HttpClient no está disponible en AuthService');
      throw new Error('HttpClient no está disponible');
    }

    if (!environment?.apiGatewayUrl) {
      console.error('apiGatewayUrl no está configurado en environment');
      throw new Error('URL del API Gateway no está configurada');
    }

    const url = `${environment.apiGatewayUrl}/api/auth/register`;
    console.log('Registrando usuario en:', url);

    try {
      const request = this.http.post<AuthResponse>(url, {
        firstName,
        lastName,
        email,
        password,
        confirmPassword
      });

      if (!request) {
        console.error('http.post() retornó undefined');
        throw new Error('Error al realizar la petición HTTP');
      }

      return request.pipe(
        tap(response => {
          if (response) {
            // El registro también hace login automático, así que guardamos el token y el usuario
            this.storeToken(response.token);
            this.storeRefreshToken(response.refreshToken);
            this.storeUser(response.user);
            this.store.dispatch(loginSuccess({ user: response.user, token: response.token }));
            this.currentUserSubject.next(response.user);
          }
        })
      );
    } catch (error) {
      console.error('Error en AuthService.register():', error);
      throw error;
    }
  }

  private storeRefreshToken(refreshToken: string): void {
    localStorage.setItem('tcc_refresh_token', refreshToken);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('tcc_refresh_token');
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.store.dispatch(logout());
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    
    // Verificar expiración del token JWT
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000; // Convertir a milisegundos
      return Date.now() < exp;
    } catch (e) {
      return false;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getCurrentUser(): Observable<User | null> {
    return this.currentUserSubject.asObservable();
  }

  private storeToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private storeUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  private getStoredUser(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }
}

