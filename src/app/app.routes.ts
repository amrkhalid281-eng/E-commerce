import { Routes } from '@angular/router';
import { NotFoundComponent } from './shared/components/not-found/not-found.component';
import { AddressComponent } from './features/my-account/components/address/address.component';
import { SettingComponent } from './features/my-account/components/setting/setting.component';


export const routes: Routes = [
    {path:"",redirectTo:"home",pathMatch:'full'},
    {path:'home',loadComponent:()=>import('./features/home/home.component').then((c)=>c.HomeComponent)},
    {path:'brands',loadComponent:()=>import('./features/brands/brands.component').then((c)=>c.BrandsComponent)},
    {path:'cart',loadComponent:()=>import('./features/cart/cart.component').then((c)=>c.CartComponent)},
    {path:'categories',loadComponent:()=>import('./features/categories/categories.component').then((c)=>c.CategoriesComponent)},
    {path:'changPass',loadComponent:()=>import('./features/chang-pass/chang-pass.component').then((c)=>c.ChangPassComponent)},
    {path:'checkout',loadComponent:()=>import('./features/checkout/checkout.component').then((c)=>c.CheckoutComponent)},
    {path:'forgetPass',loadComponent:()=>import('./features/forget-pass/forget-pass.component').then((c)=>c.ForgetPassComponent)},
    {path:'login',loadComponent:()=>import('./features/login/login.component').then((c)=>c.LoginComponent)},
    {path:'orders',loadComponent:()=>import('./features/orders/orders.component').then((c)=>c.OrdersComponent)},
    {path:'allorders',redirectTo:'orders',pathMatch:'full'},
    {path:'paymant',loadComponent:()=>import('./features/paymant/paymant.component').then((c)=>c.PaymantComponent)},
    {path:'p-details/:id',loadComponent:()=>import('./features/product-details/product-details.component').then((c)=>c.ProductDetailsComponent)},
    {path:'c-details/:id',loadComponent:()=>import('./features/category-details/category-details.component').then((c)=>c.CategoryDetailsComponent)},
    {path:'b-details/:id',loadComponent:()=>import('./features/brand-details/brand-details.component').then((c)=>c.BrandDetailsComponent)},
    {path:'register',loadComponent:()=>import('./features/register/register.component').then((c)=>c.RegisterComponent)},
    {path:'shop',loadComponent:()=>import('./features/shop/shop.component').then((c)=>c.ShopComponent)},
    {path:'wish-list',loadComponent:()=>import('./features/wish-list/wish-list.component').then((c)=>c.WishListComponent)},
    {path:'profile',loadComponent:()=>import('./features/my-account/my-account.component').then((c)=>c.MyAccountComponent),children:[
        {path:'',redirectTo:'addresses',pathMatch:'full'},
        {path:'addresses',component:AddressComponent},
        {path:'settings',component:SettingComponent}
    ]},
    {path:'**',component:NotFoundComponent}
];
