import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  @Input() opened: boolean = true;

  menuItems = [
    {
      icon: 'dashboard',
      label: 'Dashboard',
      route: '/dashboard'
    },
    {
      icon: 'folder',
      label: 'Proyectos',
      route: '/projects'
    },
    {
      icon: 'assignment',
      label: 'Tareas',
      route: '/tasks'
    },
    {
      icon: 'analytics',
      label: 'Analíticas',
      route: '/analytics'
    },
    {
      icon: 'people',
      label: 'Usuarios',
      route: '/users'
    },
    {
      icon: 'settings',
      label: 'Configuración',
      route: '/settings/profile'
    }
  ];
}

