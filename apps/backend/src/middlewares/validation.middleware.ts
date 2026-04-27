import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { Request, Response, NextFunction } from 'express';

// TODO : 추후 공통 에러 핸들링 미들웨어로 리팩토링
export function validateDto(dtoClass: any) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const dtoInstance = plainToInstance(dtoClass, req.body);
    const errors = await validate(dtoInstance);

    if (errors.length > 0) {
      const messages = errors
        .map((error: ValidationError) => Object.values(error.constraints || {}))
        .flat();

      return res.status(400).json({
        code: 400,
        message: 'Validation failed',
        errors: messages,
      });
    }

    req.body = dtoInstance;
    next();
  };
}
