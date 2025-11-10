import { Component, OnInit, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AppState } from '../../../../store/app.state';
import { loadProjects, loadTasks } from '../../../../store/project/project.actions';
import { Project } from '../../../../shared/models/project.model';
import { Task } from '../../../../shared/models/task.model';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end?: Date;
  color: string;
  type: 'project' | 'task';
  project?: Project;
  task?: Task;
}

@Component({
  selector: 'app-calendar-view',
  templateUrl: './calendar-view.component.html',
  styleUrls: ['./calendar-view.component.scss']
})
export class CalendarViewComponent implements OnInit {
  @Input() viewMode: 'month' | 'week' | 'day' = 'month';

  projects$: Observable<Project[]>;
  tasks$: Observable<Task[]>;
  events$: Observable<CalendarEvent[]>;
  loading$: Observable<boolean>;

  currentDate: Date = new Date();
  selectedDate: Date = new Date();
  
  daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  constructor(private store: Store<AppState>) {
    this.projects$ = this.store.select(state => state.project.projects);
    this.tasks$ = this.store.select(state => state.project.tasks);
    this.loading$ = this.store.select(state => state.project.loading);

    this.events$ = this.projects$.pipe(
      map(projects => {
        const projectEvents: CalendarEvent[] = projects.map(project => ({
          id: project.id,
          title: project.name,
          start: new Date(project.startDate),
          end: project.endDate ? new Date(project.endDate) : undefined,
          color: '#3f51b5',
          type: 'project',
          project
        }));

        return projectEvents;
      })
    );
  }

  ngOnInit(): void {
    this.store.dispatch(loadProjects());
  }

  getDaysInMonth(): Date[] {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: Date[] = [];

    // Días del mes anterior
    const prevMonth = new Date(year, month - 1, 0);
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push(new Date(year, month - 1, prevMonth.getDate() - i));
    }

    // Días del mes actual
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    // Días del mes siguiente
    const remainingDays = 42 - days.length; // 6 semanas x 7 días
    for (let day = 1; day <= remainingDays; day++) {
      days.push(new Date(year, month + 1, day));
    }

    return days;
  }

  getEventsForDate(date: Date): CalendarEvent[] {
    let events: CalendarEvent[] = [];
    
    this.events$.subscribe(e => {
      events = e.filter(event => {
        const eventDate = new Date(event.start);
        return eventDate.toDateString() === date.toDateString();
      });
    }).unsubscribe();

    return events;
  }

  previousMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
  }

  nextMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
  }

  goToToday(): void {
    this.currentDate = new Date();
    this.selectedDate = new Date();
  }

  selectDate(date: Date): void {
    this.selectedDate = date;
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  isSelected(date: Date): boolean {
    return date.toDateString() === this.selectedDate.toDateString();
  }

  isCurrentMonth(date: Date): boolean {
    return date.getMonth() === this.currentDate.getMonth();
  }

  getMonthYearLabel(): string {
    return `${this.months[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
  }

  getWeekDays(): Date[] {
    const week: Date[] = [];
    const startOfWeek = new Date(this.selectedDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day;
    
    for (let i = 0; i < 7; i++) {
      week.push(new Date(startOfWeek.setDate(diff + i)));
    }
    
    return week;
  }
}

