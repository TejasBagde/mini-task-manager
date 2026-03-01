import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { signInReqModel } from '../../models/auth-formModel';
import { Router } from '@angular/router';
import { AuthService } from '../../auth-service/auth.service';
import { UtilityService } from '../../../shared/services/utility.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  signInForm!: FormGroup;
  showPassword: boolean = false;
  loginReqData: signInReqModel[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private utility: UtilityService,
  ) {
    this.signInForm = this.formBuilder.group(
      {
        username: [
          '',
          [Validators.required, Validators.pattern(/^(user|admin)$/)],
        ],
        password: [
          '',
          [Validators.required, Validators.pattern(/^(admin123|user123)$/)],
        ],
      },
      {
        validators: (formGroup: AbstractControl) => {
          const username = formGroup.get('username')?.value;
          const password = formGroup.get('password')?.value;

          if (
            (username === 'admin' && password !== 'admin123') ||
            (username === 'user' && password !== 'user123')
          ) {
            return { invalidCredentials: true };
          }
          return null;
        },
      },
    );
  }

  Submit() {
    if (this.signInForm.valid) {
      // this.loginReqData = JSON.parse(localStorage.getItem('login') || '[]');
      const lastId =
        this.loginReqData.length > 0
          ? this.loginReqData[this.loginReqData.length - 1].id
          : 0;

      const username = this.signInForm.value['username'];
      const role = username.toLowerCase() === 'admin' ? 'Admin' : 'User';

      const objReq: signInReqModel = {
        id: lastId + 1,
        username: username,
        password: this.signInForm.value['password'],
        role: role,
      };

      this.authService.login(objReq);
      this.signInForm.reset();
      this.router.navigate(['/task-list']);
      this.utility.showSuccessMessage('Login Successfull');
    } else {
      this.signInForm.markAllAsTouched();
    }
  }
}
