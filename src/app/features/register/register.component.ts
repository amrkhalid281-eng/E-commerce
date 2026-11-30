import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FlowbiteService } from '../../core/services/flowbite.service';
import { AuthenticationService } from '../../shared/services/authentication.service';
import { ToastrService } from 'ngx-toastr';

interface FeatureHighlight {
  icon: string;
  title: string;
  description: string;
}

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.component.css',
  templateUrl: './register.component.html',
})
export class RegisterComponent implements OnInit {
  private readonly authenticationService = inject(AuthenticationService);
  private readonly flowbiteService = inject(FlowbiteService);
  private readonly toastrService = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly showPassword = signal<boolean>(false);
  readonly showRePassword = signal<boolean>(false);

  readonly features: FeatureHighlight[] = [
    {
      icon: 'fa-solid fa-star',
      title: 'Premium Quality',
      description: 'Premium quality products sourced from trusted suppliers.',
    },
    {
      icon: 'fa-solid fa-truck',
      title: 'Fast Delivery',
      description: 'Same-day delivery available in most areas',
    },
    {
      icon: 'fa-solid fa-shield-halved',
      title: 'Secure Shopping',
      description: 'Your data and payments are completely secure',
    },
  ];

  readonly ratingStars = [1, 2, 3, 4, 5];

  readonly passwordControl = new FormControl('', [
    Validators.required,
    Validators.minLength(6),
  ]);

  readonly registerForm: FormGroup = new FormGroup(
    {
      name: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20),
      ]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: this.passwordControl,
      rePassword: new FormControl('', [Validators.required]),
      phone: new FormControl('', [
        Validators.required,
        Validators.pattern(/^01[0125][0-9]{8}$/),
      ]),
    },
    { validators: this.confirmPassword },
  );

  /** Kept outside registerForm so signUp receives only the API's expected fields. */
  readonly termsControl = new FormControl(false, {
    nonNullable: true,
    validators: [Validators.requiredTrue],
  });

  private readonly passwordValue = toSignal(this.passwordControl.valueChanges, {
    initialValue: '',
  });

  readonly passwordStrength = computed(() => {
    const value = this.passwordValue() ?? '';
    if (!value) {
      return {
        label: 'Weak',
        widthClass: 'w-0',
        barClass: 'bg-gray-300',
        textClass: 'text-gray-600',
      };
    }

    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    if (score >= 3) {
      return {
        label: 'Strong',
        widthClass: 'w-full',
        barClass: 'bg-green-600',
        textClass: 'text-green-600',
      };
    }
    if (score === 2) {
      return {
        label: 'Fair',
        widthClass: 'w-2/3',
        barClass: 'bg-amber-400',
        textClass: 'text-amber-600',
      };
    }
    return {
      label: 'Weak',
      widthClass: 'w-1/3',
      barClass: 'bg-red-500',
      textClass: 'text-red-600',
    };
  });

  ngOnInit(): void {
    this.flowbiteService.loadFlowbite((flowbite) => {
      flowbite.initFlowbite();
    });
  }

  /**
   * Validates that password and rePassword controls match.
   */
  confirmPassword(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const rePassword = group.get('rePassword')?.value;
    return password === rePassword ? null : { mismatch: true };
  }

  /**
   * Returns true when the given form control has been touched and is invalid.
   */
  isFieldInvalid(controlName: string): boolean {
    const control = this.registerForm.get(controlName);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  /**
   * Returns true when rePassword has been touched and either is invalid or mismatches password.
   */
  isRePasswordInvalid(): boolean {
    const control = this.registerForm.get('rePassword');
    if (!control || !(control.touched || control.dirty)) {
      return false;
    }
    return control.invalid || this.registerForm.hasError('mismatch');
  }

  /**
   * Returns Tailwind/Flowbite input classes reflecting validation state.
   */
  getInputClasses(isInvalid: boolean, extraClasses = ''): string {
    const stateClasses = isInvalid
      ? 'bg-red-50 border-red-500 focus:ring-red-500 focus:border-red-500'
      : 'bg-white border-gray-300 focus:ring-green-500 focus:border-green-500';
    return `border text-gray-900 text-sm rounded-lg block w-full p-2.5 placeholder-gray-400 ${stateClasses} ${extraClasses}`.trim();
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  toggleRePasswordVisibility(): void {
    this.showRePassword.update((visible) => !visible);
  }

  /**
   * Submits the registration form to AuthenticationService and navigates to login on success.
   */
  submitForm(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.termsControl.markAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authenticationService
      .signUp(this.registerForm.value)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.toastrService.success(res.message,  'registered',{
            progressBar:true,
            progressAnimation:'decreasing'
          })
          this.isLoading.set(false);
          if (res?.message === 'success') {
            this.router.navigate(['/login']);
          }
        },
        error: (err) => {
          this.toastrService.error(err.error.message , 'Fild', {
            progressBar:true,
            progressAnimation:'decreasing',
          })
          this.isLoading.set(false);
          this.errorMessage.set(err?.error?.message ?? 'Registration failed.');
        },
      });
  }
}
