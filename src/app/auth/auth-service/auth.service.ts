import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { signInReqModel } from '../models/auth-formModel';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private authSubject = new BehaviorSubject<signInReqModel | null>(this.getAuthFromStorage());
  auth$ = this.authSubject.asObservable();

  constructor(private router: Router) { }

  private getAuthFromStorage(): signInReqModel | null{
    const userData = localStorage.getItem('login');
    return userData ? JSON.parse(userData) : null;
  }

  login(user: signInReqModel){
    localStorage.setItem('login', JSON.stringify(user));
    this.authSubject.next(user);
  }

  logout() {
    localStorage.removeItem('login');
    this.authSubject.next(null);
    this.router.navigate(['/login']);
  }

  get currentUser(): signInReqModel | null {
    return this.authSubject.value;
  }

}
