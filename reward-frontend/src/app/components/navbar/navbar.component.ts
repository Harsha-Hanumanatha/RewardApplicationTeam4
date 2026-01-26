import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RewardApiService } from '../../services/reward-api.service'; 

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {

  constructor(
    public authService: AuthService, 
    public router: Router,
    public rewardService: RewardApiService 
  ) {}

  logout() {
    this.authService.logout();
  }

  shouldShowNavbar(): boolean {
    const url = this.router.url;
    if (url.includes('/login')) return false;

    return this.authService.isLoggedIn();
  }

  isDirectoryPage(): boolean {
    return this.router.url === '/';
  }
}