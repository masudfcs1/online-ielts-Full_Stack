export interface IMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface IApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: IMeta;
  requestId?: string;
  errors?: IApiValidationError[];
}

export interface IApiValidationError {
  field: string;
  message: string;
}

export interface NormalizedApiError {
  status: number;
  message: string;
  requestId?: string;
  errors?: IApiValidationError[];
  isEndpointMissing: boolean;
  isNetworkError: boolean;
  isUnauthorized: boolean;
  isForbidden: boolean;
  isRateLimited: boolean;
  endpoint?: string;
}

export interface PaginatedQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
