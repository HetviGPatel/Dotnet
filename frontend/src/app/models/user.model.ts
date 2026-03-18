export interface AuthResponse {
  token: string;
  role: string;
  email: string;
  fullName: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: number; // 0 = Student, 1 = Teacher
  department?: string;
}
