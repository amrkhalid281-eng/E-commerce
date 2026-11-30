import { Component } from '@angular/core';
import { HomeSliderComponent } from './components/home-slider/home-slider.component';
import { HomeCategoryComponent } from './components/home-category/home-category.component';
import { HomeProductsComponent } from './components/home-products/home-products.component';

@Component({
  imports: [HomeSliderComponent,HomeCategoryComponent,HomeProductsComponent],
  selector: 'app-home',
  styleUrl: './home.component.css',
  templateUrl: './home.component.html',
})
export class HomeComponent {}
