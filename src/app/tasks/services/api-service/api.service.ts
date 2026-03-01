import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from './../../../../environments/environment';
import { TaskListReqModel, TaskListResponseModel } from '../../models/taskModel';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class ApiService {

  apiUrl: any = environment.apiUrl

  constructor(private http: HttpClient) { };

  addTast(reqObj: TaskListReqModel){
    const url = this.apiUrl + 'userData';
    return this.http.post<TaskListResponseModel>(url, reqObj);
  }

  updateTask(reqObj: TaskListReqModel): Observable<TaskListResponseModel>{
    const url = this.apiUrl + 'userData/' + reqObj.id;
    return this.http.put<TaskListResponseModel>(url, reqObj);
  }

  getUserList(){
    const url = this.apiUrl + 'userData';
    return this.http.get<TaskListResponseModel[]>(url);
  }

  editUser(id: TaskListResponseModel['id']){
    const url = this.apiUrl + 'userData/' + id;
    return this.http.get<TaskListResponseModel>(url);
  }

  deleteTask(id: TaskListResponseModel['id']){
    const url = this.apiUrl + 'userData/' + id;
    return this.http.delete<TaskListResponseModel>(url);
  }

}
