import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ICategory, ISubcategory } from '../../core/models/i-category.interface';
import { CategoryService } from '../../shared/services/category.service';

@Component({
  imports: [RouterLink],
  selector: 'app-category-details',
  styleUrl: './category-details.component.css',
  templateUrl: './category-details.component.html',
})
export class CategoryDetailsComponent implements OnInit {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly categoryService = inject(CategoryService);

  categoryDetails = signal<ICategory | null>(null);
  subcategories = signal<ISubcategory[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.loadCategoryDetails(id);
      } else {
        this.isLoading.set(false);
        this.errorMessage.set('Category not found.');
      }
    });
  }

  loadCategoryDetails(categoryId: string): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      category: this.categoryService.getSpecificCategory(categoryId),
      subcategories: this.categoryService.getCategorySubcategories(categoryId),
    }).subscribe({
      next: ({ category, subcategories }) => {
        this.categoryDetails.set(category?.data ?? null);
        this.subcategories.set(subcategories?.data ?? []);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err?.error?.message || 'Unable to load category details right now.');
      },
    });
  }
}
