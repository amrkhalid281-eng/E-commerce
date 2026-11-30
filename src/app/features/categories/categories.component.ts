import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ICategory } from '../../core/models/i-category.interface';
import { CategoryService } from '../../shared/services/category.service';

@Component({
  imports: [RouterLink],
  selector: 'app-categories',
  styleUrl: './categories.component.css',
  templateUrl: './categories.component.html',
})
export class CategoriesComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);

  categoriesList = signal<ICategory[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.getAllCategories();
  }

  getAllCategories(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.categoryService.getAllCategory().subscribe({
      next: (res) => {
        this.categoriesList.set(res?.data ?? []);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err?.error?.message || 'Unable to load categories right now.');
      },
    });
  }
}
