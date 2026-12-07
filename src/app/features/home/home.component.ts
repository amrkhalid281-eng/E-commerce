import { Component } from '@angular/core';
import { HomeSliderComponent } from './components/home-slider/home-slider.component';
import { HomeCategoryComponent } from './components/home-category/home-category.component';
import { HomeProductsComponent } from './components/home-products/home-products.component';
import { CardSaleHomeComponent } from './components/card-sale-home/card-sale-home.component';

@Component({
  imports: [HomeSliderComponent, HomeCategoryComponent, HomeProductsComponent, CardSaleHomeComponent],
  selector: 'app-home',
  styleUrl: './home.component.css',
  templateUrl: './home.component.html',
})
export class HomeComponent {}
