import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { LayoutComponent } from './layout.component';
import { HeaderComponent } from './header/header.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { FooterComponent } from './footer/footer.component';
import { AuthGuard } from '../core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadChildren: () => import('../micro-frontends/project-mf/project.module').then(m => m.ProjectModule)
      },
      {
        path: 'projects',
        loadChildren: () => import('../micro-frontends/project-mf/project.module').then(m => m.ProjectModule)
      },
      {
        path: 'tasks',
        loadChildren: () => import('../micro-frontends/project-mf/project.module').then(m => m.ProjectModule)
      },
      {
        path: 'analytics',
        loadChildren: () => import('../micro-frontends/analytics-mf/analytics.module').then(m => m.AnalyticsModule)
      },
      {
        path: 'users',
        redirectTo: 'settings/users',
        pathMatch: 'full'
      },
      {
        path: 'users/new',
        redirectTo: 'settings/users/new',
        pathMatch: 'full'
      },
      {
        path: 'settings',
        loadChildren: () => import('../micro-frontends/settings-mf/settings.module').then(m => m.SettingsModule)
      }
    ]
  }
];

@NgModule({
  declarations: [
    LayoutComponent,
    HeaderComponent,
    SidebarComponent,
    FooterComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule
  ],
  exports: [
    LayoutComponent,
    HeaderComponent,
    SidebarComponent,
    FooterComponent
  ]
})
export class LayoutModule { }

