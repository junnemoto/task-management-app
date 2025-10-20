export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  assigned_to: number | null;
  due_date: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface AuthRequest extends Express.Request {
  user?: {
    id: number;
    username: string;
    email: string;
  };
}
