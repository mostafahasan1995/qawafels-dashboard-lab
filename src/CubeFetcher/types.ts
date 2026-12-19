export interface ApiResponse<T = unknown> {
  data?: T;
  code: number;
  message?: string;
  success: boolean;
}
export interface ApiResponseError {
  errorType: ApiErrorType;
  message: string;
  errors?: {
    success: false;
    errors: string;
  };
  code?: number;
}
export type ApiResult<T> = ApiResponse<T>;
export enum ApiErrorType {
  CONNECTION_ERROR = "connection-error",
  UNAUTHORIZED = "unauthorized",
  UNAUTHENTICATED = "unAuthenticated",
  BAD_REQUEST = "BadRequestException",
  UNKNOWN_ERROR = "unknown-error",
  NOT_FOUND = "not-found",
  UNPROCESSABLE_CONTENT = "Unprocessable Content",
}
