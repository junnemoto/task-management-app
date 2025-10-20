import type { AuthResponse, LoginData, SignupData, Task, User } from '../types/index.js';

const API_BASE_URL = 'http://localhost:3000/api';

const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'An error occurred');
  }

  return response.json();
};

// Auth API
export const signup = async (data: SignupData): Promise<AuthResponse> => {
  return apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const login = async (data: LoginData): Promise<AuthResponse> => {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

// Task API
export const getTasks = async (): Promise<Task[]> => {
  return apiRequest('/tasks');
};

export const getTask = async (id: number): Promise<Task> => {
  return apiRequest(`/tasks/${id}`);
};

export const createTask = async (task: Partial<Task>): Promise<Task> => {
  return apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify(task),
  });
};

export const updateTask = async (id: number, task: Partial<Task>): Promise<Task> => {
  return apiRequest(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(task),
  });
};

export const deleteTask = async (id: number): Promise<{ message: string }> => {
  return apiRequest(`/tasks/${id}`, {
    method: 'DELETE',
  });
};

export const getUsers = async (): Promise<User[]> => {
  return apiRequest('/users');
};
