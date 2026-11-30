import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  HostListener,
  OnDestroy,
  OnInit,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AddressService } from '../../../../shared/services/address.service';
import { IAddress } from '../../../../core/models/i-address.interface';


type AddressField = 'name' | 'details' | 'phone' | 'city';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-address',
  styleUrl: './address.component.css',
  templateUrl: './address.component.html',
})
export class AddressComponent implements OnInit, OnDestroy {
  private readonly addressService = inject(AddressService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  // ---------- القائمة ----------
  readonly addresses = signal<IAddress[]>([]);
  readonly loading = signal<boolean>(true);
  readonly loadError = signal<string>('');
  readonly skeletons = [1, 2, 3];

  // ---------- فورم الإضافة / التعديل ----------
  readonly isFormOpen = signal<boolean>(false);
  readonly editingAddress = signal<IAddress | null>(null); // null = إضافة جديدة
  readonly isSaving = signal<boolean>(false);

  readonly addressForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(30)],
    }),
    details: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5)],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)],
    }),
    city: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
  });

  // ---------- تأكيد الحذف ----------
  readonly pendingDelete = signal<IAddress | null>(null);
  readonly isDeleting = signal<boolean>(false);

  constructor() {
    // قفل سكرول الصفحة ورا أي نافذة مفتوحة
    effect(() => {
      const modalOpen = this.isFormOpen() || !!this.pendingDelete();
      this.document.body.classList.toggle('overflow-hidden', modalOpen);
    });
  }

  ngOnInit(): void {
    this.loadAddresses();
  }

  ngOnDestroy(): void {
    this.document.body.classList.remove('overflow-hidden');
  }

  // ================= جلب العناوين =================
  loadAddresses(showSkeleton = true): void {
    if (showSkeleton) this.loading.set(true);
    this.loadError.set('');

    this.addressService
      .getAddresses()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.addresses.set(res.data ?? []);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.loadError.set(err?.error?.message ?? 'Failed to load your addresses.');
        },
      });
  }

  // ================= إضافة / تعديل =================
  openForm(address?: IAddress): void {
    this.editingAddress.set(address ?? null);
    this.addressForm.reset(); // يرجّع كل الحقول فاضية
    if (address) {
      this.addressForm.patchValue({
        name: address.name,
        details: address.details,
        phone: address.phone,
        city: address.city,
      });
    }
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    if (this.isSaving()) return;
    this.isFormOpen.set(false);
    this.editingAddress.set(null);
  }

  submitForm(): void {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }

    const body = this.addressForm.getRawValue();
    const editing = this.editingAddress();
    this.isSaving.set(true);

    const request$ = editing
      ? this.addressService.updateAddress(editing._id, body)
      : this.addressService.addAddress(body);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.toastr.success(res?.message ?? (editing ? 'Address updated' : 'Address added'));
        this.isFormOpen.set(false);
        this.editingAddress.set(null);
        this.loadAddresses(false); // نعيد الجلب عشان القائمة تبقى مظبوطة دايمًا
      },
      error: (err) => {
        this.isSaving.set(false);
        this.toastr.error(err?.error?.message ?? 'Something went wrong, please try again.');
      },
    });
  }

  // ================= حذف =================
  askDelete(address: IAddress): void {
    this.pendingDelete.set(address);
  }

  cancelDelete(): void {
    if (this.isDeleting()) return;
    this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const address = this.pendingDelete();
    if (!address) return;

    this.isDeleting.set(true);
    this.addressService
      .removeAddress(address._id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isDeleting.set(false);
          this.pendingDelete.set(null);
          this.toastr.success(res?.message ?? 'Address removed');
          this.loadAddresses(false);
        },
        error: (err) => {
          this.isDeleting.set(false);
          this.toastr.error(err?.error?.message ?? 'Failed to remove the address.');
        },
      });
  }

  // ================= مساعدات الفورم =================
  isInvalid(field: AddressField): boolean {
    const control = this.addressForm.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  getInputClasses(isInvalid: boolean): string {
    const state = isInvalid
      ? 'border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/20'
      : 'border-gray-300 bg-white focus:border-green-500 focus:ring-green-500/20';
    return `block w-full rounded-lg border p-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:ring-2 ${state}`;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.pendingDelete()) this.cancelDelete();
    else if (this.isFormOpen()) this.closeForm();
  }
}