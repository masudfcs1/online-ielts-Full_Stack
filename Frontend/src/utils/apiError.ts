import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { IApiValidationError, NormalizedApiError } from '@/types/api.types';

interface BackendErrorBody {
  success?: boolean;
  message?: string;
  requestId?: string;
  errors?: IApiValidationError[];
}

export function normalizeApiError(error: unknown, endpoint?: string): NormalizedApiError {
  if (!error || typeof error !== 'object') {
    return {
      status: 0,
      message: 'An unexpected error occurred.',
      isEndpointMissing: false,
      isNetworkError: true,
      isUnauthorized: false,
      isForbidden: false,
      isRateLimited: false,
      endpoint,
    };
  }

  const rtkError = error as FetchBaseQueryError;

  if (rtkError.status === 'FETCH_ERROR' || rtkError.status === 'TIMEOUT_ERROR') {
    return {
      status: 0,
      message: 'Cannot reach the backend API server. Verify that the backend service is running.',
      isEndpointMissing: false,
      isNetworkError: true,
      isUnauthorized: false,
      isForbidden: false,
      isRateLimited: false,
      endpoint,
    };
  }

  if (rtkError.status === 'PARSING_ERROR') {
    return {
      status: rtkError.originalStatus || 500,
      message: 'Received an unexpected non-JSON response from the server.',
      isEndpointMissing: rtkError.originalStatus === 404,
      isNetworkError: false,
      isUnauthorized: rtkError.originalStatus === 401,
      isForbidden: rtkError.originalStatus === 403,
      isRateLimited: rtkError.originalStatus === 429,
      endpoint,
    };
  }

  const numericStatus = typeof rtkError.status === 'number' ? rtkError.status : 500;
  const body = (rtkError.data || {}) as BackendErrorBody;

  const isEndpointMissing =
    numericStatus === 404 &&
    typeof body.message === 'string' &&
    body.message.includes('not found') &&
    body.message.includes('/api/v1');

  return {
    status: numericStatus,
    message: body.message || `Request failed with status ${numericStatus}`,
    requestId: body.requestId,
    errors: Array.isArray(body.errors) ? body.errors : undefined,
    isEndpointMissing,
    isNetworkError: false,
    isUnauthorized: numericStatus === 401,
    isForbidden: numericStatus === 403,
    isRateLimited: numericStatus === 429,
    endpoint,
  };
}
