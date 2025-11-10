import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Observable, of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import * as AuthActions from './auth.actions';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);

  login$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap(({ email, password }) => {
        if (!this.authService) {
          console.error('[AuthEffects] AuthService is not available');
          return of(AuthActions.loginFailure({
            error: 'Servicio de autenticación no disponible'
          }));
        }

        try {
          const loginObservable = this.authService.login(email, password);
          
          if (!loginObservable) {
            console.error('[AuthEffects] AuthService.login() returned null/undefined');
            return of(AuthActions.loginFailure({
              error: 'Error al iniciar sesión: servicio no respondió'
            }));
          }

          if (typeof loginObservable.pipe !== 'function') {
            console.error('[AuthEffects] AuthService.login() no retornó un Observable válido');
            return of(AuthActions.loginFailure({
              error: 'Error al iniciar sesión: respuesta inválida del servicio'
            }));
          }

          return loginObservable.pipe(
            map((response) => {
              if (!response || !response.user || !response.token) {
                console.error('[AuthEffects] Respuesta del servidor inválida:', response);
                throw new Error('Respuesta del servidor inválida');
              }
              return AuthActions.loginSuccess({
                user: response.user,
                token: response.token
              });
            }),
            catchError((error) => {
              console.error('[AuthEffects] Error en login:', error);
              const errorMessage = error?.error?.message || 
                                  error?.message || 
                                  'Error de autenticación';
              return of(AuthActions.loginFailure({
                error: errorMessage
              }));
            })
          );
        } catch (error) {
          console.error('[AuthEffects] Error al llamar AuthService.login():', error);
          return of(AuthActions.loginFailure({
            error: error instanceof Error ? error.message : 'Error desconocido'
          }));
        }
      })
    );
  });
}
