import { Component, inject, OnInit, signal } from '@angular/core';
import { BrandsService } from '../../shared/services/brands.service';
import { IBrands } from '../../core/models/i-brands.interface';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-brands',
  styleUrl: './brands.component.css',
  templateUrl: './brands.component.html',
})
export class BrandsComponent implements OnInit {
  private brandService = inject(BrandsService);
  brandsList = signal<IBrands>({} as IBrands);
  isLoading = signal<boolean>(false);

  ngOnInit(): void {
    this.getAllBrands();
  }

  getAllBrands() {
    this.isLoading.set(true);
    this.brandService.getBrands().subscribe({
      next: (res) => {
        this.brandsList.set(res);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }
}
