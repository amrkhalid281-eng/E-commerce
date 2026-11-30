import { AfterViewChecked, Component, OnInit, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { initFlowbite } from 'flowbite';
import { FlowbiteService } from '../../core/services/flowbite.service';
import { AuthenticationService } from '../../shared/services/authentication.service';
import { CookieService } from 'ngx-cookie-service';
import { CartService } from '../../shared/services/cart.service';


@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
  host: { class: 'contents' },
})
export class NavbarComponent implements OnInit, AfterViewChecked {
  private flowbiteService = inject(FlowbiteService)
  private readonly authenticationService = inject(AuthenticationService)
  private readonly cartService = inject(CartService)
  private readonly cookieService = inject(CookieService)
  private readonly router = inject(Router)

  isLogged = computed(() => this.authenticationService.isloggin())
  userData = computed(()=>this.authenticationService.userInfo())
  cartPadge = computed(()=>this.cartService.count())

  logout() {
    this.authenticationService.logout();
    this.router.navigate(['/']);
  }

  ngOnInit(): void {
    if (this.cookieService.get('userToken')) {
      this.authenticationService.isloggin.set(true)
      this.authenticationService.decodeToken()
      this.cartService.getCount()
    }

    this.flowbiteService.loadFlowbite((flowbite) => {
      initFlowbite();
    });
  }

  ngAfterViewChecked(): void {
    this.flowbiteService.loadFlowbite((flowbite) => {
      initFlowbite();
    });
  }
}




