import { describe, it, expect } from 'vitest';
import {
  ErrorCode,
  AppError,
  ValidationError,
  AuthenticationError,
  RateLimitError,
  ModelNotFoundError,
  RoutingError,
  StreamError,
} from '../../lib/errors.js';

describe('Error Classes', () => {
  describe('AppError', () => {
    it('should create an error with default values', () => {
      const error = new AppError('test error');
      expect(error.message).toBe('test error');
      expect(error.code).toBe(ErrorCode.SERVER_ERROR);
      expect(error.status).toBe(500);
      expect(error.name).toBe('AppError');
    });

    it('should create an error with custom code and status', () => {
      const error = new AppError('validation failed', ErrorCode.INVALID_REQUEST, 400);
      expect(error.message).toBe('validation failed');
      expect(error.code).toBe(ErrorCode.INVALID_REQUEST);
      expect(error.status).toBe(400);
    });

    it('should serialize to JSON correctly', () => {
      const error = new AppError('test error', ErrorCode.INVALID_REQUEST, 400);
      expect(error.toJSON()).toEqual({
        error: {
          message: 'test error',
          type: ErrorCode.INVALID_REQUEST,
        },
      });
    });
  });

  describe('ValidationError', () => {
    it('should have correct code and status', () => {
      const error = new ValidationError('invalid input');
      expect(error.message).toBe('invalid input');
      expect(error.code).toBe(ErrorCode.INVALID_REQUEST);
      expect(error.status).toBe(400);
      expect(error.name).toBe('ValidationError');
    });
  });

  describe('AuthenticationError', () => {
    it('should have correct code and status with default message', () => {
      const error = new AuthenticationError();
      expect(error.message).toBe('Invalid API key');
      expect(error.code).toBe(ErrorCode.AUTHENTICATION_ERROR);
      expect(error.status).toBe(401);
      expect(error.name).toBe('AuthenticationError');
    });

    it('should allow custom message', () => {
      const error = new AuthenticationError('Token expired');
      expect(error.message).toBe('Token expired');
    });
  });

  describe('RateLimitError', () => {
    it('should have correct code and status with default message', () => {
      const error = new RateLimitError();
      expect(error.message).toBe('Rate limit exceeded');
      expect(error.code).toBe(ErrorCode.RATE_LIMIT_ERROR);
      expect(error.status).toBe(429);
      expect(error.name).toBe('RateLimitError');
    });

    it('should allow custom message', () => {
      const error = new RateLimitError('Too many requests');
      expect(error.message).toBe('Too many requests');
    });
  });

  describe('ModelNotFoundError', () => {
    it('should have correct code and status for not_found', () => {
      const error = new ModelNotFoundError('gpt-4');
      expect(error.message).toContain("Model 'gpt-4' is not in the catalog");
      expect(error.code).toBe(ErrorCode.MODEL_NOT_FOUND);
      expect(error.status).toBe(400);
      expect(error.name).toBe('ModelNotFoundError');
    });

    it('should have correct message for disabled model', () => {
      const error = new ModelNotFoundError('gpt-4', 'disabled');
      expect(error.message).toContain("Model 'gpt-4' is disabled");
    });
  });

  describe('RoutingError', () => {
    it('should have correct code and status with default message', () => {
      const error = new RoutingError();
      expect(error.message).toBe('All models exhausted');
      expect(error.code).toBe(ErrorCode.ROUTING_ERROR);
      expect(error.status).toBe(503);
      expect(error.name).toBe('RoutingError');
    });

    it('should allow custom message', () => {
      const error = new RoutingError('No available providers');
      expect(error.message).toBe('No available providers');
    });
  });

  describe('StreamError', () => {
    it('should have correct code and status', () => {
      const error = new StreamError('Stream closed unexpectedly');
      expect(error.message).toBe('Stream closed unexpectedly');
      expect(error.code).toBe(ErrorCode.STREAM_ERROR);
      expect(error.status).toBe(500);
      expect(error.name).toBe('StreamError');
    });
  });

  describe('ErrorCode enum', () => {
    it('should have all expected error codes', () => {
      expect(ErrorCode.INVALID_REQUEST).toBe('invalid_request_error');
      expect(ErrorCode.AUTHENTICATION_ERROR).toBe('authentication_error');
      expect(ErrorCode.RATE_LIMIT_ERROR).toBe('rate_limit_error');
      expect(ErrorCode.MODEL_NOT_FOUND).toBe('model_not_found');
      expect(ErrorCode.ROUTING_ERROR).toBe('routing_error');
      expect(ErrorCode.STREAM_ERROR).toBe('stream_error');
      expect(ErrorCode.SERVER_ERROR).toBe('server_error');
    });
  });

  describe('instanceof checks', () => {
    it('should correctly identify error types', () => {
      const errors = [
        new ValidationError('test'),
        new AuthenticationError(),
        new RateLimitError(),
        new ModelNotFoundError('test'),
        new RoutingError(),
        new StreamError('test'),
      ];

      for (const error of errors) {
        expect(error instanceof AppError).toBe(true);
      }

      expect(new ValidationError('test') instanceof ValidationError).toBe(true);
      expect(new AuthenticationError() instanceof AuthenticationError).toBe(true);
      expect(new RateLimitError() instanceof RateLimitError).toBe(true);
      expect(new ModelNotFoundError('test') instanceof ModelNotFoundError).toBe(true);
      expect(new RoutingError() instanceof RoutingError).toBe(true);
      expect(new StreamError('test') instanceof StreamError).toBe(true);
    });
  });
});
