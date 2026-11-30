import { Component } from '@angular/core';
import { RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterOutlet, RouterLinkActive],
  selector: 'app-my-account',
  styleUrl: './my-account.component.css',
  templateUrl: './my-account.component.html',
})
export class MyAccountComponent {}
