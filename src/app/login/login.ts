import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AppIcon } from '../shared/app-icon/app-icon';
import { AuthService, UserRole } from '../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterModule, AppIcon],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  protected readonly mode = signal<'login' | 'signup'>('login');
  protected readonly errorMessage = signal('');

  protected readonly title = computed(() =>
    this.mode() === 'login' ? 'Entrar' : 'Cadastrar'
  );

  protected readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected readonly signupForm = this.fb.group(
    {
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
      role: ['client', [Validators.required]],
    },
    { validators: [passwordsMatchValidator] }
  );

  protected setMode(next: 'login' | 'signup') {
    this.mode.set(next);
    this.errorMessage.set('');
  }

  protected onSubmit() {
    const form = this.mode() === 'login' ? this.loginForm : this.signupForm;
    form.markAllAsTouched();
    if (form.invalid) return;

    this.errorMessage.set('');

    if (this.mode() === 'login') {
      const { email, password } = this.loginForm.getRawValue();
      const result = this.authService.login(email ?? '', password ?? '');
      if (!result.ok) {
        this.errorMessage.set(result.error ?? 'Nao foi possivel entrar.');
        return;
      }

      this.navigateAfterAuth(this.authService.currentUser()?.role ?? 'client');
      return;
    }

    const { email, password, role } = this.signupForm.getRawValue();
    const result = this.authService.signup(email ?? '', password ?? '', (role ?? 'client') as UserRole);
    if (!result.ok) {
      this.errorMessage.set(result.error ?? 'Nao foi possivel cadastrar.');
      return;
    }

    this.navigateAfterAuth((role ?? 'client') as UserRole);
  }

  private navigateAfterAuth(role: UserRole) {
    if (role === 'client') {
      this.router.navigateByUrl('/cardapio');
      return;
    }
    if (role === 'delivery') {
      this.router.navigateByUrl('/motoboy');
      return;
    }
    if (role === 'kitchen') {
      this.router.navigateByUrl('/cozinha');
      return;
    }
    if (role === 'admin') {
      this.router.navigateByUrl('/admin');
      return;
    }

    this.router.navigateByUrl('/');
  }
}

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;

  if (!password || !confirm) return null;
  return password === confirm ? null : { passwordsMismatch: true };
}
