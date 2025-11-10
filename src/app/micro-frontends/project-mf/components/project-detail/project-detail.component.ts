import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AppState } from '../../../../store/app.state';
import { loadProject, loadTasks } from '../../../../store/project/project.actions';

@Component({
  selector: 'app-project-detail',
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.scss']
})
export class ProjectDetailComponent implements OnInit {
  project$: Observable<any>;
  tasks$: Observable<any[]>;
  projectId: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private store: Store<AppState>
  ) {
    this.project$ = this.store.select(state => state.project.currentProject);
    this.tasks$ = this.store.select(state => state.project.tasks);
  }

  ngOnInit(): void {
    this.projectId = this.route.snapshot.params['id'];
    this.store.dispatch(loadProject({ id: this.projectId }));
    this.store.dispatch(loadTasks({ projectId: this.projectId }));
  }

  onEdit(): void {
    this.router.navigate(['/projects', this.projectId, 'edit']);
  }

  goBack(): void {
    this.router.navigate(['/projects']);
  }
}

