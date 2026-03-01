import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../../../shared/header/header.component';
import { DatePicker } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  statusModel,
  TaskListReqModel,
  TaskListResponseModel,
} from '../../models/taskModel';
import { Subject, takeUntil } from 'rxjs';
import { ApiService } from '../../services/api-service/api.service';
import { UtilityService } from '../../../shared/services/utility.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add',
  imports: [
    HeaderComponent,
    DatePicker,
    Select,
    ReactiveFormsModule,
    DatePicker,
  ],
  templateUrl: './add.component.html',
  styleUrl: './add.component.css',
})
export class AddComponent implements OnInit{
  addTaskForm!: FormGroup;
  taskStatus: statusModel[] = [
    { id: 1, name: 'To Do' },
    { id: 2, name: 'In Progress' },
    { id: 3, name: 'Done' },
  ];
  minDate: any;
  destroy$ = new Subject<boolean>();

  constructor(private formBuilder: FormBuilder, private apiService: ApiService, private utility: UtilityService, private router: Router) {

    this.addTaskForm = this.formBuilder.group({
      id: [''],
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(3)]],
      status: ['', [Validators.required, Validators.minLength(3)]],
      assignedTo: ['', [Validators.required, Validators.minLength(3)]],
      dueDate: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    this.minDate = today;
  }

  addTask() {
    if (this.addTaskForm.valid) {
      const objReq: TaskListReqModel = {
        title: this.addTaskForm.value['title'],
        description: this.addTaskForm.value['description'],
        status: this.addTaskForm.value['status'],
        assignedTo: this.addTaskForm.value['assignedTo'],
        dueDate: this.addTaskForm.value['dueDate'],
        Action: 'A'
      };
      this.apiService.addTast(objReq).pipe(takeUntil(this.destroy$)).subscribe({
          next: (res: TaskListResponseModel) => {
            if (res) {
              this.addTaskForm.reset();
              this.router.navigate(['/task-list'])
              this.utility.showSuccessMessage('Task Added Successfully');
            } else {
              this.utility.showErrorMessage('Data not found');
            }
          },
          error: (err) => {
            this.utility.showErrorMessage('An unexpected error occurred');
          },
        });
    } else {
      this.addTaskForm.markAllAsTouched();
    }
  }
}
