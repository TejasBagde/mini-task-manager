import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../auth/auth-service/auth.service';
import { Subject, takeUntil } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit, OnDestroy{

  userRole: string = '';
  destroy$ = new Subject<boolean>();
  constructor(private authService: AuthService) {};

  ngOnInit(): void {
    this.authService.auth$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (userRole: any) => {
        this.userRole = userRole.role;
      }
    })
  }

  logout(){
    this.authService.logout();
  }

  ngOnDestroy(): void {
    this.destroy$.next(true);
    this.destroy$.complete();
  }


}
