import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TableModule } from 'primeng/table';
import { DatePickerModule } from 'primeng/datepicker';
import { signInReqModel } from '../../../auth/models/auth-formModel';
import { ApiService } from '../../services/api-service/api.service';
import {
  statusModel,
  TaskListReqModel,
  TaskListResponseModel,
} from '../../models/taskModel';
import { CommonModule, DatePipe } from '@angular/common';
import { SelectModule } from 'primeng/select';
import { AuthService } from '../../../auth/auth-service/auth.service';
import { HeaderComponent } from '../../../shared/header/header.component';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { UtilityService } from '../../../shared/services/utility.service';
declare let bootstrap: any;
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DragDropModule } from 'primeng/dragdrop';
import { PrimeIcons, MenuItem } from 'primeng/api';

@Component({
  selector: 'app-task-list',
  imports: [
    TableModule,
    ReactiveFormsModule,
    DatePickerModule,
    DatePipe,
    SelectModule,
    HeaderComponent,
    CommonModule,
    FormsModule,
    AutoCompleteModule,
    DialogModule,
    ButtonModule,
    DragDropModule,
    
  ],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.css',
  providers: [DatePipe]
})
export class TaskListComponent implements OnInit {
  @ViewChild('removeTaskForm') removeTaskForm!: ElementRef;
  @ViewChild('openTaskEdit') openTaskEdit!: ElementRef;
  @ViewChild('deleteTaskModal') deleteTaskModal!: ElementRef;
  @ViewChild('removeDelModal') removeDelModal!: ElementRef;
  userRole: signInReqModel['role'] | undefined;
  taskResponseList: TaskListResponseModel[] = [];
  refTaskResponseList: any;
  addTaskForm!: FormGroup;

  taskStatus: statusModel[] = [
    { id: 1, name: 'To Do' },
    { id: 2, name: 'In Progress' },
    { id: 3, name: 'Done' },
  ];

  searchTerm: any;
  statusValue: statusModel | null | undefined;
  updateTask: boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private utility: UtilityService,
    private apiService: ApiService,
    private authService: AuthService,
    private datePipe: DatePipe,
    private destroyRef: DestroyRef,
  ) {
    this.addTaskForm = this.formBuilder.group({
      id: [''],
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(3)]],
      status: ['', [Validators.required, Validators.minLength(3)]],
      assignedTo: ['', [Validators.required, Validators.minLength(3)]],
      dueDate: ['', [Validators.required]],
      Action: [],
    });
  }

  ngOnInit(): void {
    this.authService.auth$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (auth: any) => {
        this.userRole = auth.role;
      },
    });
    this.getUserList();
  }

  search(event: any) {
    const query = event.query.toLowerCase();
    this.taskStatus = this.taskStatus.filter((item) =>
      item.name.toLowerCase().includes(query)
    );
    this.statusValue = null;
    this.getUserList();
  }

  onStatusSelect(event: any) {
    this.taskResponseList = this.taskResponseList.filter(
      (item) => item.status === event.value.id
    );
  }

  clearAddTask() {
    this.updateTask = false;
    this.addTaskForm.reset();
  }

  filterData(): void {
    this.taskResponseList = this.refTaskResponseList;
    this.taskResponseList = this.taskResponseList.filter((item: any) =>
      Object.values(item).some((val) =>
        String(val).toLowerCase().includes(this.searchTerm.toLowerCase())
      )
    );
  }

  getStatusName(statusId: number): string {
    const status = this.taskStatus.find((s) => s.id === statusId);
    return status ? status.name : 'Unknown';
  }

  onRowReorder(event: any) {
    console.log('event', event)
    this.taskResponseList = [...this.taskResponseList];
  }

  getUserList() {
    this.apiService.getUserList().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res: TaskListResponseModel[]) => {
        if (res) {
          this.taskResponseList = res;
          this.refTaskResponseList = res;
          this.taskResponseList.reverse();
        } else {
          this.utility.showErrorMessage('Data not found');
        }
      },
      error: (err) => {
        this.utility.showErrorMessage('An unexpected error occurred');
      },
    });
  }

  commonTaskData(Action: 'A' | 'U' | 'D', Task?: TaskListResponseModel | TaskListReqModel) {
    if (Action === 'U' && Task) {
      const modal = new bootstrap.Modal(this.openTaskEdit.nativeElement);
      modal.show();
      this.updateTask = true;
      this.addTaskForm.patchValue({
        id: Task.id,
        title: Task.title,
        description: Task.description,
        status: Task.status,
        assignedTo: Task.assignedTo,
        dueDate: Task.dueDate ? new Date(Task.dueDate) : null,
        Action: Action,
      })
    }
    else if (Action === 'A') {
      this.updateTask = false;
      this.addTaskForm.patchValue({
        Action: Action
      });
    }
    else if (Action === 'D') {
      const modal = new bootstrap.Modal(this.deleteTaskModal.nativeElement);
      modal.show();
      this.addTaskForm.patchValue({
        Action: Action,
        id: Task?.id,
      });
    }
  }

  submitData() {
    if (this.addTaskForm.invalid && this.addTaskForm.value['Action'] !== 'D') {
      this.addTaskForm.markAllAsTouched();
      return
    }
    const Task = this.addTaskForm.value;
    const CommonReq: TaskListReqModel = {
      title: Task.title,
      description: Task.description,
      status: Task.status,
      assignedTo: Task?.assignedTo,
      dueDate: this.datePipe.transform(Task.dueDate, 'yyyy-MM-dd')!,
      Action: Task.Action,
    }
    if (Task.Action === 'U' || Task.Action === 'D') {
      CommonReq.id = Task.id;
    }
    this.getTaskRequest$(CommonReq).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => {
        if (res) {
          this.updateTask = false;
          this.addTaskForm.reset();
          this.getUserList();
          this.removeTaskForm.nativeElement.click();
          this.removeDelModal.nativeElement.click();
          const message = `Task ${res.Action === 'A' ? 'Added' : res.Action === 'U' ? 'Updated' : 'Deleted'} successfully`;
          this.utility.showSuccessMessage(message);
          console.log('Res', res);
        } else {
          console.log('No Data Found');
        }
      },
      error: (err) => {
        console.log('An unexpected error occurred', err);
      }
    })
  }

  private getTaskRequest$(req: TaskListReqModel) {
    switch (req.Action) {
      case 'A': return this.apiService.addTast(req);
      case 'U': return this.apiService.updateTask(req);
      case 'D': return this.apiService.deleteTask(req.id!);
      default: throw new Error('Unsupported action');
    }
  }
}
