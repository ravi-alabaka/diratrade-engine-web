import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  username = '';
  password = '';
  error = false;
  hidePassword = true;

  constructor(private router: Router, private authService: AuthService) { }

  ngOnInit(): void {

  }

  login(): void {

    if (
      this.username === 'admin'
      && this.password === 'tradebot123'
    ) {

      localStorage.setItem('loggedIn', 'true');

      this.router.navigate(['/dashboard']);

      return;
    }

    this.error = true;
  }

  logout() {
    localStorage.removeItem('loggedIn');
    this.router.navigate(['/login']);
  }

}
