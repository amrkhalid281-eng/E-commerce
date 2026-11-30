import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-footer',
  styleUrl: './footer.css',
  templateUrl: './footer.html',
})

export class FooterComponent {
  readonly year = new Date().getFullYear();

  readonly features = [
    { icon: 'fa-solid fa-truck', title: 'Free Shipping', text: 'On orders over 500 EGP' },
    { icon: 'fa-solid fa-rotate-left', title: 'Easy Returns', text: '14-day return policy' },
    { icon: 'fa-solid fa-shield-halved', title: 'Secure Payment', text: '100% secure checkout' },
    { icon: 'fa-solid fa-headset', title: '24/7 Support', text: 'Contact us anytime' },
  ];

  readonly contact = [
    { icon: 'fa-solid fa-phone', text: '+1 (800) 123-4567', href: 'tel:+18001234567' },
    { icon: 'fa-solid fa-envelope', text: 'support@freshcart.com', href: 'mailto:support@freshcart.com' },
    { icon: 'fa-solid fa-location-dot', text: '123 Commerce Street, New York, NY 10001', href: '' },
  ];

  readonly socials = [
    { icon: 'fa-brands fa-facebook-f', label: 'Facebook', href: '#' },
    { icon: 'fa-brands fa-twitter', label: 'Twitter', href: '#' },
    { icon: 'fa-brands fa-instagram', label: 'Instagram', href: '#' },
    { icon: 'fa-brands fa-youtube', label: 'YouTube', href: '#' },
  ];

  readonly columns = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', path: '/shop' },
        { label: 'Categories', path: '/categories' },
        { label: 'Brands', path: '/brands' },
        { label: 'Electronics', path: '/categories/electronics' },
        { label: "Men's Fashion", path: '/categories/mens-fashion' },
        { label: "Women's Fashion", path: '/categories/womens-fashion' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'My Account', path: '/account' },
        { label: 'Order History', path: '/orders' },
        { label: 'Wishlist', path: '/wishlist' },
        { label: 'Shopping Cart', path: '/cart' },
        { label: 'Sign In', path: '/login' },
        { label: 'Create Account', path: '/register' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Contact Us', path: '/contact' },
        { label: 'Help Center', path: '/help' },
        { label: 'Shipping Info', path: '/shipping' },
        { label: 'Returns & Refunds', path: '/returns' },
        { label: 'Track Order', path: '/track-order' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', path: '/privacy' },
        { label: 'Terms of Service', path: '/terms' },
        { label: 'Cookie Policy', path: '/cookies' },
      ],
    },
  ];

  readonly payments = ['Visa', 'Mastercard', 'PayPal'];
}