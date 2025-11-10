import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  error: string | null = null;
  success = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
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
    if (this.registerForm.valid) {
      this.loading = true;
      this.error = null;
      this.success = false;

      const { firstName, lastName, email, password, confirmPassword } = this.registerForm.value;

      this.authService.register(firstName, lastName, email, password, confirmPassword).subscribe({
        next: (response) => {
          this.loading = false;
          this.success = true;
          console.log('Usuario registrado exitosamente:', response);
          
          // El registro también hace login automático, así que redirigimos al dashboard
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 1000);
        },
        error: (error) => {
          this.loading = false;
          console.error('Error al registrar usuario:', error);
          
          // Manejar diferentes tipos de errores
          if (error.error && error.error.message) {
            this.error = error.error.message;
          } else if (error.error && error.error.error) {
            this.error = error.error.error;
          } else if (error.message) {
            this.error = error.message;
          } else {
            this.error = 'Error al registrar usuario. Por favor, intenta de nuevo.';
          }

          // Errores específicos
          if (error.status === 400) {
            if (error.error && error.error.message) {
              this.error = error.error.message;
            } else {
              this.error = 'Los datos proporcionados no son válidos. Por favor, verifica la información.';
            }
          } else if (error.status === 409) {
            this.error = 'El email ya está registrado. Por favor, usa otro email o inicia sesión.';
          } else if (error.status === 0) {
            this.error = 'No se pudo conectar con el servidor. Por favor, verifica tu conexión.';
          }
        }
      });
    } else {
      // Marcar todos los campos como touched para mostrar los errores
      Object.keys(this.registerForm.controls).forEach(key => {
        this.registerForm.get(key)?.markAsTouched();
      });
    }
  }
}

