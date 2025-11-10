import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent {
  forgotPasswordForm: FormGroup;
  loading = false;
  emailSent = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    if (this.forgotPasswordForm.valid) {
      this.loading = true;
      const email = this.forgotPasswordForm.get('email')?.value;
      
      // TODO: Implementar servicio de recuperación de contraseña
      console.log('Reset password for:', email);
      
      // Simulación
      setTimeout(() => {
        this.loading = false;
        this.emailSent = true;
      }, 2000);
    }
  }

  resendEmail(): void {
    this.emailSent = false;
    this.forgotPasswordForm.reset();
  }
}

