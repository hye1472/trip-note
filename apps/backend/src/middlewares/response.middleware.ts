import { Response, Request, NextFunction } from 'express';
import { ApiResponse } from '../utils/apiResponse';

export const responseMiddleware = (_req: Request, res: Response, next: NextFunction) => {
  res.success = function (data, message?: string) {
    return this.status(200).json(ApiResponse.success(data, message));
  };

  res.created = function (data, message?: string) {
    return this.status(201).json(ApiResponse.created(data, message));
  };

  res.error = function (
    arg1?: number | { code?: number; message?: string; e?: Error },
    arg2?: string,
  ) {
    let code: number;
    let message: string | undefined;
    let e: Error | undefined;

    // case 1. res.error(400, '메시지')
    if (typeof arg1 === 'number') {
      code = arg1;
      message = arg2;
    }
    // case 2. res.error({ e, code, message })
    else if (typeof arg1 === 'object' && arg1 !== null) {
      code = arg1.code ?? 500;
      message = arg1.message;
      e = arg1.e;
    }
    // case 3. 아무것도 안 넘겼을 때
    else {
      code = 500;
    }

    // ApiResponse.error 내부에서 CustomError 판단
    return this.status(code).json(ApiResponse.error({ code, message, e }));
  };

  next();
};
