import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-notification-settings',
  templateUrl: './notification-settings.component.html',
  styleUrls: ['./notification-settings.component.scss']
})
export class NotificationSettingsComponent {
  notificationForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.notificationForm = this.fb.group({
      projectUpdates: [true],
      taskAssignments: [true],
      deadlineReminders: [true],
      teamMessages: [true],
      emailFrequency: ['daily']
    });
  }

  onSubmit(): void {
    // TODO: Guardar preferencias de notificaciones
    console.log('Notification settings:', this.notificationForm.value);
  }
}

