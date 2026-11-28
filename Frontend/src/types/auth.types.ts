export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'EMPLOYEE' | 'USER';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING' | 'DELETED';

export type AuthProvider = 'LOCAL' | 'GOOGLE' | 'FACEBOOK' | 'APPLE' | 'GITHUB';

export interface UserProfile {
  id: number;
  uuid: string;
  name: string | null;
  username: string | null;
  email: string;
  phone: string | null;
  avatar: string | null;
  role: UserRole;
  status: UserStatus;
  provider: AuthProvider;
  isVerified: boolean;
  lastLogin: string | null;
  loginCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoleInfo {
  name: UserRole;
  label: string;
  description: string;
  level: number;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: UserProfile;
  accessToken?: string;
  refreshToken?: string;
}

export interface RegisterRequest {
  name?: string;
  username?: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
}

export interface RegisterResponse {
  user: UserProfile;
  developmentToken?: string;
}

export interface TokenChallengeResponse {
  developmentToken?: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileRequest {
  name?: string;
  username?: string;
  phone?: string;
}

export interface SendOtpRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface LoginHistoryEntry {
  id: number;
  userId: number;
  ipAddress: string | null;
  userAgent: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  successful: boolean;
  message: string | null;
  createdAt: string;
}

export interface UsersQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: Exclude<UserStatus, 'DELETED'>;
  sortBy?: 'name' | 'email' | 'role' | 'status' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

export interface CreateUserRequest {
  name?: string;
  username?: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  status: Exclude<UserStatus, 'DELETED'>;
}

export interface UpdateUserRequest {
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
}
