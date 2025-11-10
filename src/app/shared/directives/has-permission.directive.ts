import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { RoleService, Permission } from '../../core/services/role.service';

@Directive({
  selector: '[appHasPermission]'
})
export class HasPermissionDirective implements OnInit, OnDestroy {
  @Input() appHasPermission!: Permission | Permission[];
  private subscription?: Subscription;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    if (Array.isArray(this.appHasPermission)) {
      this.subscription = this.roleService.hasAnyPermission$(this.appHasPermission).subscribe(
        hasPermission => {
          if (hasPermission) {
            this.viewContainer.createEmbeddedView(this.templateRef);
          } else {
            this.viewContainer.clear();
          }
        }
      );
    } else {
      this.subscription = this.roleService.hasPermission$(this.appHasPermission).subscribe(
        hasPermission => {
          if (hasPermission) {
            this.viewContainer.createEmbeddedView(this.templateRef);
          } else {
            this.viewContainer.clear();
          }
        }
      );
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}

