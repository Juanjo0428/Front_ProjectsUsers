import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit {
  @Input() projectId: string = '';

  tasks: any[] = []; // TODO: Get from store

  ngOnInit(): void {
    // TODO: Load tasks
  }
}

