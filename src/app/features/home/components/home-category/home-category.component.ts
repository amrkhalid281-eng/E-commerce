import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../../../shared/services/category.service';
import { ICategory } from '../../../../core/models/i-category.interface';

@Component({
  imports: [RouterLink],
  selector: 'app-home-category',
  styleUrl: './home-category.component.css',
  templateUrl: './home-category.component.html',
})
export class HomeCategoryComponent implements OnInit{
  private readonly categoryService = inject(CategoryService)
  
  categories=signal<ICategory[]>([])

  ngOnInit(): void {
    this.getAllCategory()
  }

  getAllCategory(){
    this.categoryService.getAllCategory().subscribe({
      next:(res)=>{
        // console.log(res);
        this.categories.set(res.data)
      },
      error:(err)=>{
        // console.log(err);
        
      }
    })
  }

}
