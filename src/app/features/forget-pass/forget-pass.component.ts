import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subscription, finalize, interval, take } from 'rxjs';
import { AuthenticationService } from '../../shared/services/authentication.service';

type Step = 1 | 2 | 3;

/** يتأكد إن كلمة السر الجديدة وتأكيدها متطابقين */
const matchPasswords = (group: AbstractControl): ValidationErrors | null => {
  const newPassword = group.get('newPassword')?.value;
  const rePassword = group.get('rePassword')?.value;
  return newPassword === rePassword ? null : { mismatch: true };
};

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-forget-pass',
  styleUrl: './forget-pass.component.css',
  templateUrl: './forget-pass.component.html',
})
export class ForgetPassComponent {
  private readonly authenticationService = inject(AuthenticationService);
  private readonly toastr = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // ---------- الحالة ----------
  readonly step = signal<Step>(1);
  readonly email = signal<string>('');
  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly resendSeconds = signal<number>(0);
  readonly showPassword = signal<boolean>(false);
  readonly showRePassword = signal<boolean>(false);

  private countdown?: Subscription;

  /** أيقونات مؤشر التقدم */
  readonly steps = [
    { icon: 'fa-solid fa-envelope' },
    { icon: 'fa-solid fa-key' },
    { icon: 'fa-solid fa-lock' },
  ];

  /** العنوان والوصف حسب الخطوة */
  readonly heading = computed(() => {
    switch (this.step()) {
      case 1:
        return { title: 'Forgot Password?', subtitle: "No worries, we'll send you a reset code" };
      case 2:
        return {
          title: 'Check Your Email',
          subtitle: `Enter the 6-digit code sent to ${this.email()}`,
        };
      default:
        return {
          title: 'Create New Password',
          subtitle: 'Your new password must be different from previous passwords',
        };
    }
  });

  // ---------- الفورمز ----------
  readonly emailForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  readonly codeForm = new FormGroup({
    resetCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{6}$/)],
    }),
  });

  readonly passwordForm = new FormGroup(
    {
      newPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(6)],
      }),
      rePassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: matchPasswords },
  );

  // ================= الخطوة 1: إرسال الكود =================
  sendCode(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }

    const email = this.emailForm.controls.email.value.trim();
    this.run(this.authenticationService.forgotPassword(email), (res) => {
      this.email.set(email);
      this.step.set(2);
      this.startCountdown();
      this.toastr.success(res?.message ?? 'Reset code sent to your email');
    });
  }

  // ================= الخطوة 2: التحقق من الكود =================
  verifyCode(): void {
    if (this.codeForm.invalid) {
      this.codeForm.markAllAsTouched();
      return;
    }

    this.run(
      this.authenticationService.verifyResetCode({
        resetCode: this.codeForm.controls.resetCode.value,
      }),
      () => this.step.set(3),
      'Invalid or expired code.',
    );
  }

  resendCode(): void {
    if (this.resendSeconds() > 0 || this.isLoading()) return;

    this.run(this.authenticationService.forgotPassword(this.email()), (res) => {
      this.codeForm.reset();
      this.startCountdown();
      this.toastr.success(res?.message ?? 'A new code has been sent');
    });
  }

  /** يسمح بالأرقام فقط في خانة الكود */
  onCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 6);
    input.value = digits;
    this.codeForm.controls.resetCode.setValue(digits);
  }

  changeEmail(): void {
    this.errorMessage.set('');
    this.codeForm.reset();
    this.step.set(1);
  }

  // ================= الخطوة 3: كلمة السر الجديدة =================
  resetPassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.run(
      this.authenticationService.resetPassword({
        email: this.email(),
        newPassword: this.passwordForm.controls.newPassword.value,
      }),
      () => {
        this.toastr.success('Password reset successfully. Please sign in.');
        this.router.navigate(['/login']);
      },
    );
  }

  // ================= مساعدات =================
  /** ينفّذ الطلب ويدير الـ loading والخطأ في مكان واحد */
  private run<T>(
    request$: Observable<T>,
    onSuccess: (res: T) => void,
    fallbackError = 'Something went wrong, please try again.',
  ): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    request$
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: onSuccess,
        error: (err) => this.errorMessage.set(err?.error?.message ?? fallbackError),
      });
  }

  private startCountdown(seconds = 60): void {
    this.countdown?.unsubscribe();
    this.resendSeconds.set(seconds);
    this.countdown = interval(1000)
      .pipe(take(seconds), takeUntilDestroyed(this.destroyRef))
      .subscribe((i) => this.resendSeconds.set(seconds - i - 1));
  }

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  toggleRePassword(): void {
    this.showRePassword.update((v) => !v);
  }

  isInvalid(control: AbstractControl): boolean {
    return control.invalid && (control.touched || control.dirty);
  }

  isRePasswordInvalid(): boolean {
    const control = this.passwordForm.controls.rePassword;
    if (!(control.touched || control.dirty)) return false;
    return control.invalid || this.passwordForm.hasError('mismatch');
  }

  getInputClasses(isInvalid: boolean, extra = ''): string {
    const state = isInvalid
      ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/20'
      : 'border-gray-300 bg-white focus:border-green-500 focus:ring-green-500/20';
    return `block w-full rounded-lg border py-3 pl-10 pr-3 text-sm text-gray-900 placeholder-gray-400 outline-none focus:ring-2 ${state} ${extra}`.trim();
  }

  /** لون دايرة كل خطوة في مؤشر التقدم */
  stepCircleClass(index: number): string {
    const current = this.step();
    if (current > index + 1) return 'bg-green-600 text-white';
    if (current === index + 1) return 'bg-green-600 text-white ring-4 ring-green-100';
    return 'bg-gray-100 text-gray-400';
  }
}
