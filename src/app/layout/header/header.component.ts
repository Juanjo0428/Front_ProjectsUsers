import { Component, EventEmitter, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AppState } from '../../store/app.state';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { logout } from '../../store/auth/auth.actions';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
  
  userName$: Observable<string | null>;
  isAdminOrManager$: Observable<boolean>;

  constructor(
    private store: Store<AppState>,
    private authService: AuthService,
    private router: Router
  ) {
    this.userName$ = this.store.select(state => state.auth.user).pipe(
      map(user => user ? `${user.firstName} ${user.lastName}` : null)
    );

    // Verificar si el usuario tiene rol ADMIN o PROJECT_MANAGER
    this.isAdminOrManager$ = this.store.select(state => state.auth.user).pipe(
      map(user => {
        if (!user || !user.roles) {
          return false;
        }
        return user.roles.some(role => 
          role === 'ADMIN' || role === 'PROJECT_MANAGER' || 
          role === 'ROLE_ADMIN' || role === 'ROLE_PROJECT_MANAGER'
        );
      })
    );
  }

  onToggleSidebar(): void {
    this.toggleSidebar.emit();
  }

  onLogout(): void {
    this.store.dispatch(logout());
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
