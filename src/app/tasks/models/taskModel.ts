export interface TaskListReqModel {
  id?: number;
  title: string;
  description: string;
  status: statusModel;
  assignedTo: string;
  dueDate: string;
  Action: 'A' | 'U' | 'D';
}

export interface TaskListResponseModel {
  id?: string | number;
  title: string;
  description: string;
  status: statusModel;
  assignedTo: string;
  dueDate: string;
  Action: 'A' | 'U' | 'D';
}

export interface statusModel {
  id: number;
  name: string;
}
