import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { AuthenticationService } from '../../../../shared/services/authentication.service';

interface UpdateProfileResponse {
  message?: string;
  user?: {
    name?: string;
  };
}

interface UpdatePasswordResponse {
  message?: string;
  token?: string;
}

const matchPasswords = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const rePassword = group.get('rePassword')?.value;
  return password === rePassword ? null : { mismatch: true };
};

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-setting',
  styleUrl: './setting.component.css',
  templateUrl: './setting.component.html',
})
export class SettingComponent implements OnInit {
  private readonly authenticationService = inject(AuthenticationService);
  private readonly cookieService = inject(CookieService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  readonly userInfo = this.authenticationService.userInfo;
  readonly userId = computed(() => this.userInfo()?.id || '—');
  readonly userRole = computed(() => this.userInfo()?.role || '—');

  readonly isProfileLoading = signal<boolean>(false);
  readonly profileError = signal<string>('');

  readonly isPasswordLoading = signal<boolean>(false);
  readonly passwordError = signal<string>('');

  readonly showCurrentPassword = signal<boolean>(false);
  readonly showNewPassword = signal<boolean>(false);
  readonly showConfirmPassword = signal<boolean>(false);

  readonly profileForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(20)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    }),
  });

  readonly passwordForm = new FormGroup(
    {
      currentPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      password: new FormControl('', {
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

  ngOnInit(): void {
    if (!this.userInfo()?.id) {
      this.authenticationService.decodeToken();
    }

    const name = this.userInfo()?.name;
    if (name) {
      this.profileForm.patchValue({ name });
    }
  }

  updateProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isProfileLoading.set(true);
    this.profileError.set('');

    const payload = this.profileForm.getRawValue();

    this.authenticationService
      .updateMyProfile(payload)
      .pipe(
        finalize(() => this.isProfileLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res: UpdateProfileResponse) => {
          const updatedName = res?.user?.name ?? payload.name;
          this.authenticationService.userInfo.update((current) => ({
            ...current,
            name: updatedName,
          }));
          this.toastr.success(res?.message ?? 'Profile updated successfully');
        },
        error: (err: HttpErrorResponse) => {
          this.profileError.set(err?.error?.message ?? 'Failed to update profile.');
        },
      });
  }

  updatePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isPasswordLoading.set(true);
    this.passwordError.set('');

    this.authenticationService
      .updatePassword(this.passwordForm.getRawValue())
      .pipe(
        finalize(() => this.isPasswordLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res: UpdatePasswordResponse) => {
          if (res?.token) {
            this.cookieService.set('userToken', res.token, undefined, '/');
            this.authenticationService.decodeToken();
          }
          this.passwordForm.reset();
          this.toastr.success(res?.message ?? 'Password updated successfully');
        },
        error: (err: HttpErrorResponse) => {
          this.passwordError.set(err?.error?.message ?? 'Failed to update password.');
        },
      });
  }

  toggleCurrentPassword(): void {
    this.showCurrentPassword.update((v) => !v);
  }

  toggleNewPassword(): void {
    this.showNewPassword.update((v) => !v);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update((v) => !v);
  }

  isInvalid(control: AbstractControl): boolean {
    return control.invalid && (control.touched || control.dirty);
  }

  isRePasswordInvalid(): boolean {
    const control = this.passwordForm.controls.rePassword;
    if (!(control.touched || control.dirty)) return false;
    return control.invalid || this.passwordForm.hasError('mismatch');
  }
}
