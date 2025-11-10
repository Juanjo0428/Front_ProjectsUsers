import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { RoleService, UserRole } from '../../core/services/role.service';

@Directive({
  selector: '[appHasRole]'
})
export class HasRoleDirective implements OnInit, OnDestroy {
  @Input() appHasRole!: UserRole | UserRole[];
  private subscription?: Subscription;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    if (Array.isArray(this.appHasRole)) {
      this.subscription = this.roleService.hasAnyRole$(this.appHasRole).subscribe(
        hasRole => {
          if (hasRole) {
            this.viewContainer.createEmbeddedView(this.templateRef);
          } else {
            this.viewContainer.clear();
          }
        }
      );
    } else {
      this.subscription = this.roleService.hasRole$(this.appHasRole).subscribe(
        hasRole => {
          if (hasRole) {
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

