import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePicker, DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { statusModel, TaskListResponseModel } from '../../models/taskModel';
import { Subject, takeUntil } from 'rxjs';
import { ApiService } from '../../services/api-service/api.service';
import { UtilityService } from '../../../shared/services/utility.service';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from "../../../shared/header/header.component";

@Component({
  selector: 'app-edit',
  imports: [DatePicker, Select, ReactiveFormsModule, DatePickerModule, HeaderComponent],
  templateUrl: './edit.component.html',
  styleUrl: './edit.component.css',
})
export class EditComponent implements OnInit {
  addTaskForm!: FormGroup;
  taskStatus: statusModel[] = [
    { id: 1, name: 'To Do' },
    { id: 2, name: 'In Progress' },
    { id: 3, name: 'Done' },
  ];
  minDate: any;
  destroy$ = new Subject<boolean>();

  constructor(private formBuilder: FormBuilder, private apiService: ApiService, private utility: UtilityService, private activeRouter: ActivatedRoute, private router: Router) {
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

    this.activeRouter.params.subscribe((taskParamId: any) => {
      const taskId  = taskParamId['id'];
      this.editUser(taskId);
    })
  }

    editUser(taskId: TaskListResponseModel['id']){
      this.apiService.editUser(taskId).pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => {
          if(res){
            this.addTaskForm.patchValue({
              id: res.id,
              title: res.title,
              description: res.description,
              status: res.status,
              assignedTo: res.assignedTo,
              dueDate: new Date(res.dueDate),
            })
          }else{
            this.utility.showErrorMessage('Data not found');
          }
        },
          error: (err) => {
            this.utility.showErrorMessage('An unexpected error occurred');
        }
      })
    }

    updateTask(){
      if(this.addTaskForm.valid){
        this.apiService.updateTask(this.addTaskForm.value).pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => {
          if(res){
            this.router.navigate(['/task-list']);
            this.utility.showSuccessMessage('Task updated successfully');
          }else{
            this.utility.showErrorMessage('Data not found');
          }
        },
          error: (err) => {
          this.utility.showErrorMessage('An unexpected error occurred');
        }
      })
      }else{
        this.addTaskForm.markAllAsTouched();
      }
    }
      
}
