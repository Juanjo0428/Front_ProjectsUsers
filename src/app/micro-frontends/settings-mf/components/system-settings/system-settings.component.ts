import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-system-settings',
  templateUrl: './system-settings.component.html',
  styleUrls: ['./system-settings.component.scss']
})
export class SystemSettingsComponent {
  systemForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.systemForm = this.fb.group({
      theme: ['light'],
      language: ['es'],
      notifications: [true],
      emailNotifications: [true],
      autoSave: [true]
    });
  }

  onSubmit(): void {
    // TODO: Guardar preferencias del sistema
    console.log('System settings:', this.systemForm.value);
  }
}

