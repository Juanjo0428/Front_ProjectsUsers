import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ProfileSettingsComponent } from './components/profile-settings/profile-settings.component';
import { SystemSettingsComponent } from './components/system-settings/system-settings.component';
import { NotificationSettingsComponent } from './components/notification-settings/notification-settings.component';
import { UserListComponent } from './components/user-list/user-list.component';
import { CreateUserComponent } from './components/create-user/create-user.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'profile',
    pathMatch: 'full'
  },
  {
    path: 'profile',
    component: ProfileSettingsComponent
  },
  {
    path: 'users',
    component: UserListComponent
  },
  {
    path: 'users/new',
    component: CreateUserComponent
  },
  {
    path: 'system',
    component: SystemSettingsComponent
  },
  {
    path: 'notifications',
    component: NotificationSettingsComponent
  }
];

@NgModule({
  declarations: [
    ProfileSettingsComponent,
    SystemSettingsComponent,
    NotificationSettingsComponent,
    UserListComponent,
    CreateUserComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class SettingsModule { }

