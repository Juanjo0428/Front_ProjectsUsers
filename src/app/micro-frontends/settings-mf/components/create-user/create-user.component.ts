import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-create-user',
  templateUrl: './create-user.component.html',
  styleUrls: ['./create-user.component.scss']
})
export class CreateUserComponent {
  createUserForm: FormGroup;
  loading = false;
  error: string | null = null;

  availableRoles = [
    { value: 'ADMIN', label: 'Administrador' },
    { value: 'PROJECT_MANAGER', label: 'Gestor de Proyectos' },
    { value: 'DEVELOPER', label: 'Desarrollador' },
    { value: 'VIEWER', label: 'Visualizador' }
  ];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.createUserForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      enabled: [true]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.createUserForm.valid) {
      this.loading = true;
      this.error = null;

      const { firstName, lastName, email, password, confirmPassword } = this.createUserForm.value;

      this.userService.createUser({
        firstName,
        lastName,
        email,
        password,
        confirmPassword
      }).subscribe({
        next: (response) => {
          this.loading = false;
          this.snackBar.open('Usuario creado exitosamente', 'Cerrar', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top'
          });
          
          // Redirigir de vuelta al listado de usuarios
          this.router.navigate(['/users']);
        },
        error: (error) => {
          this.loading = false;
          console.error('Error al crear usuario:', error);
          
          // Manejar diferentes tipos de errores
          if (error.error && error.error.message) {
            this.error = error.error.message;
          } else if (error.error && error.error.error) {
            this.error = error.error.error;
          } else if (error.message) {
            this.error = error.message;
          } else {
            this.error = 'Error al crear usuario. Por favor, intenta de nuevo.';
          }

          // Errores específicos
          if (error.status === 400) {
            if (error.error && error.error.message) {
              this.error = error.error.message;
            } else {
              this.error = 'Los datos proporcionados no son válidos. Por favor, verifica la información.';
            }
          } else if (error.status === 409) {
            this.error = 'El email ya está registrado. Por favor, usa otro email.';
          } else if (error.status === 0) {
            this.error = 'No se pudo conectar con el servidor. Por favor, verifica tu conexión.';
          } else if (error.status === 403) {
            this.error = 'No tienes permisos para crear usuarios.';
          }

          this.snackBar.open(this.error || 'Error al crear usuario', 'Cerrar', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
        }
      });
    } else {
      // Marcar todos los campos como touched para mostrar los errores
      Object.keys(this.createUserForm.controls).forEach(key => {
        this.createUserForm.get(key)?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/users']);
  }

  getFieldError(fieldName: string): string {
    const field = this.createUserForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} es requerido`;
      }
      if (field.errors['email']) {
        return 'Email inválido';
      }
      if (field.errors['minlength']) {
        return `${this.getFieldLabel(fieldName)} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors['maxlength']) {
        return `${this.getFieldLabel(fieldName)} debe tener máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      }
      if (field.errors['passwordMismatch']) {
        return 'Las contraseñas no coinciden';
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      firstName: 'Nombre',
      lastName: 'Apellido',
      email: 'Email',
      password: 'Contraseña',
      confirmPassword: 'Confirmar contraseña'
    };
    return labels[fieldName] || fieldName;
  }
}

