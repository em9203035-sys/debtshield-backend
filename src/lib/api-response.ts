export type ApiSuccess<T> = {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
  request_id?: string;
};

export type ApiErrorShape = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  request_id?: string;
};

export function ok<T>(
  data: T,
  meta?: Record<string, unknown>,
  requestId?: string
): ApiSuccess<T> {
  return {
    success: true,
    data,
    meta,
    request_id: requestId
  };
}

export function fail(
  code: string,
  message: string,
  details?: unknown,
  requestId?: string
): ApiErrorShape {
  return {
    success: false,
    error: {
      code,
      message,
      details
    },
    request_id: requestId
  };
}
