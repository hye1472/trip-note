import 'express';
import { ApiResponse } from '../utils/ApiResponse';

declare module 'express-serve-static-core' {
  interface Response {
    success<T>(data: T, message?: string): this;
    created<T>(data: T, message?: string): this;
    error(code?: number, message?: string): this;
    error(params: { code?: number; message?: string; e?: Error }): this;
  }
}
