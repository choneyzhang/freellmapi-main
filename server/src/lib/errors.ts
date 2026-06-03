export enum ErrorCode {
  INVALID_REQUEST = 'invalid_request_error',
  AUTHENTICATION_ERROR = 'authentication_error',
  RATE_LIMIT_ERROR = 'rate_limit_error',
  MODEL_NOT_FOUND = 'model_not_found',
  ROUTING_ERROR = 'routing_error',
  STREAM_ERROR = 'stream_error',
  SERVER_ERROR = 'server_error',
}

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: ErrorCode = ErrorCode.SERVER_ERROR,
    public readonly status: number = 500,
  ) {
    super(message);
    this.name = 'AppError';
  }

  toJSON() {
    return {
      error: {
        message: this.message,
        type: this.code,
      },
    };
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, ErrorCode.INVALID_REQUEST, 400);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Invalid API key') {
    super(message, ErrorCode.AUTHENTICATION_ERROR, 401);
    this.name = 'AuthenticationError';
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, ErrorCode.RATE_LIMIT_ERROR, 429);
    this.name = 'RateLimitError';
  }
}

export class ModelNotFoundError extends AppError {
  constructor(modelId: string, reason: 'disabled' | 'not_found' = 'not_found') {
    const message = reason === 'disabled'
      ? `Model '${modelId}' is disabled. Use 'auto' (or omit the 'model' field) to auto-route, or call /v1/models for the available list.`
      : `Model '${modelId}' is not in the catalog. Use 'auto' (or omit the 'model' field) to auto-route, or call /v1/models for the available list.`;
    super(message, ErrorCode.MODEL_NOT_FOUND, 400);
    this.name = 'ModelNotFoundError';
  }
}

export class RoutingError extends AppError {
  constructor(message: string = 'All models exhausted') {
    super(message, ErrorCode.ROUTING_ERROR, 503);
    this.name = 'RoutingError';
  }
}

export class StreamError extends AppError {
  constructor(message: string) {
    super(message, ErrorCode.STREAM_ERROR, 500);
    this.name = 'StreamError';
  }
}
