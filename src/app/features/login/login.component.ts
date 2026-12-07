import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { FlowbiteService } from '../../core/services/flowbite.service';
import { AuthenticationService } from '../../shared/services/authentication.service';
import { WishlistService } from '../../shared/services/wishlist.service';
import { ToastrService } from 'ngx-toastr';

interface BadgeItem {
  icon: string;
  label: string;
}

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  private readonly authenticationService = inject(AuthenticationService);
  private readonly wishlistService = inject(WishlistService);
  private readonly cookieService = inject(CookieService);
  private readonly flowbiteService = inject(FlowbiteService);
  private readonly toastrServicer = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly showPassword = signal<boolean>(false);

  readonly trustBadges: BadgeItem[] = [
    { icon: 'fa-solid fa-truck', label: 'Free Delivery' },
    { icon: 'fa-solid fa-shield-halved', label: 'Secure Payment' },
    { icon: 'fa-solid fa-clock', label: '24/7 Support' },
  ];

  readonly securityBadges: BadgeItem[] = [
    { icon: 'fa-solid fa-lock', label: 'SSL Secured' },
    { icon: 'fa-solid fa-users', label: '50K+ Users' },
    { icon: 'fa-solid fa-star', label: '4.9 Rating' },
  ];

  readonly loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
  });

  /** Kept outside loginForm so signIn sends only email and password. */
  readonly keepSignedInControl = new FormControl(false, { nonNullable: true });

  ngOnInit(): void {
    this.flowbiteService.loadFlowbite((flowbite) => {
      flowbite.initFlowbite();
    });
  }

  /**
   * Returns true when the given form control has been interacted with and is invalid.
   */
  isFieldInvalid(controlName: string): boolean {
    const control = this.loginForm.get(controlName);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  /**
   * Returns Tailwind/Flowbite input classes reflecting validation state.
   */
  getInputClasses(isInvalid: boolean, extraClasses = ''): string {
    const stateClasses = isInvalid
      ? 'bg-red-50 border-red-500 focus:ring-red-500 focus:border-red-500'
      : 'bg-white border-gray-300 focus:ring-green-500 focus:border-green-500';
    return `border text-gray-900 text-sm rounded-lg block w-full py-2.5 pl-10 placeholder-gray-400 ${stateClasses} ${extraClasses}`.trim();
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  /**
   * Authenticates the user, stores the auth token cookie, and navigates to home on success.
   */
  submitForm(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authenticationService
      .signIn(this.loginForm.value)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res?.message === 'success') {
            if (res?.token) {
              const expiresDays = this.keepSignedInControl.value ? 7 : undefined;
              this.cookieService.set('userToken', res.token, expiresDays, '/');
              this.authenticationService.isloggin.set(true)
              this.authenticationService.decodeToken()
              this.wishlistService.syncWishlistIds()
              this.toastrServicer.success('Login Success', '', {
                progressBar: true,
                progressAnimation: 'increasing'
              });
            }
            this.router.navigate(['/home']);
          }
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(err?.error?.message ?? 'Invalid email or password.');
          this.toastrServicer.error(this.errorMessage(), '', {
            progressBar: true,
            progressAnimation: 'increasing'
          });
        },
      });
  }
}
