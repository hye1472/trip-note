import { CustomError } from './customError';

export class ApiResponse<T> {
  code: number;
  message?: string;
  data: T;

  constructor(code: number, data: T, message?: string) {
    this.code = code;
    this.message = message;
    this.data = data;
  }

  static success<T>(data: T, message?: string): ApiResponse<T> {
    return new ApiResponse(200, data, (message = 'success'));
  }

  static created<T>(data: T, message?: string): ApiResponse<T> {
    return new ApiResponse(201, data, (message = 'created'));
  }

  static error(params: {
    code?: number;
    message?: string;
    e?: CustomError | Error;
  }): ApiResponse<null> {
    let { code = 500, message } = params;
    const { e } = params;

    if (e instanceof CustomError) {
      code = e.statusCode;
      message = e.message;
    } else if (e instanceof Error) {
      code = 500;
    }

    // 일반 Error면 내부 메시지는 숨기고 기본 메시지 사용
    const defaultMessages: Record<number, string> = {
      400: '잘못된 요청입니다.',
      401: '인증이 필요합니다.',
      403: '접근이 거부되었습니다.',
      404: '요청한 리소스를 찾을 수 없습니다.',
      409: '충돌이 발생했습니다.',
      500: '서버 내부 오류가 발생했습니다.',
    };

    const resolvedMessage = message || defaultMessages[code] || '오류가 발생했습니다.';

    return new ApiResponse(code, null, resolvedMessage);
  }
}
