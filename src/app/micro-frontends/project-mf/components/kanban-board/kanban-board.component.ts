import { Component, OnInit, Input } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { AppState } from '../../../../store/app.state';
import { loadTasks, updateTask } from '../../../../store/project/project.actions';
import { Task, TaskStatus, TaskPriority } from '../../../../shared/models/task.model';

@Component({
  selector: 'app-kanban-board',
  templateUrl: './kanban-board.component.html',
  styleUrls: ['./kanban-board.component.scss']
})
export class KanbanBoardComponent implements OnInit {
  @Input() projectId: string = '';

  tasks$: Observable<Task[]>;
  loading$: Observable<boolean>;

  // Columnas del Kanban
  todoTasks: Task[] = [];
  inProgressTasks: Task[] = [];
  inReviewTasks: Task[] = [];
  doneTasks: Task[] = [];
  blockedTasks: Task[] = [];

  columns = [
    { id: 'todo', title: 'Por Hacer', tasks: this.todoTasks, status: TaskStatus.TODO },
    { id: 'in_progress', title: 'En Progreso', tasks: this.inProgressTasks, status: TaskStatus.IN_PROGRESS },
    { id: 'in_review', title: 'En Revisión', tasks: this.inReviewTasks, status: TaskStatus.IN_REVIEW },
    { id: 'done', title: 'Completadas', tasks: this.doneTasks, status: TaskStatus.DONE },
    { id: 'blocked', title: 'Bloqueadas', tasks: this.blockedTasks, status: TaskStatus.BLOCKED }
  ];

  constructor(private store: Store<AppState>) {
    this.tasks$ = this.store.select(state => state.project.tasks);
    this.loading$ = this.store.select(state => state.project.loading);
  }

  ngOnInit(): void {
    if (this.projectId) {
      this.store.dispatch(loadTasks({ projectId: this.projectId }));
    }

    this.tasks$.subscribe(tasks => {
      this.organizeTasks(tasks);
    });
  }
  createEmptyTask(): Task {
    return {
      id: '',
      title: 'Nueva tarea',
      description: '',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      projectId: this.projectId,
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date()
    } as Task;
  }

  getConnectedColumns(columnId: string): string[] {
    // Retornar todos los IDs de columnas excepto la actual
    return this.columns
      .filter(col => col.id !== columnId)
      .map(col => col.id);
  }

  organizeTasks(tasks: Task[]): void {
    this.todoTasks = tasks.filter(t => t.status === TaskStatus.TODO);
    this.inProgressTasks = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS);
    this.inReviewTasks = tasks.filter(t => t.status === TaskStatus.IN_REVIEW);
    this.doneTasks = tasks.filter(t => t.status === TaskStatus.DONE);
    this.blockedTasks = tasks.filter(t => t.status === TaskStatus.BLOCKED);

    // Actualizar las referencias en las columnas
    this.columns[0].tasks = this.todoTasks;
    this.columns[1].tasks = this.inProgressTasks;
    this.columns[2].tasks = this.inReviewTasks;
    this.columns[3].tasks = this.doneTasks;
    this.columns[4].tasks = this.blockedTasks;
  }

  drop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      // Mover dentro de la misma columna
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Obtener la columna de destino
      const destinationColumn = this.columns.find(col => col.tasks === event.container.data);
      
      if (!destinationColumn) {
        return;
      }

      // Mover entre columnas
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      // Actualizar el estado de la tarea
      const task = event.container.data[event.currentIndex];

      if (task && task.status !== destinationColumn.status) {
        this.store.dispatch(updateTask({
          projectId: this.projectId,
          taskId: task.id,
          task: { status: destinationColumn.status }
        }));
      }
    }
  }


  getPriorityColor(priority: string): string {
    const colors: Record<string, string> = {
      'LOW': '#4caf50',
      'MEDIUM': '#ff9800',
      'HIGH': '#f44336',
      'CRITICAL': '#d32f2f'
    };
    return colors[priority] || '#999';
  }

  onTaskClick(task: Task): void {
    // TODO: Abrir modal de detalle de tarea
    console.log('Task clicked:', task);
  }
}