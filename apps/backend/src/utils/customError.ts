const defaultMessages: Record<number, string> = {
  400: '잘못된 요청입니다.',
  401: '인증이 필요합니다.',
  403: '접근이 거부되었습니다.',
  404: '요청한 리소스를 찾을 수 없습니다.',
  409: '충돌이 발생했습니다.',
  500: '서버 내부 오류가 발생했습니다.',
};

export class CustomError extends Error {
  statusCode: number;

  constructor(statusCode = 500, message?: string) {
    const resolvedMessage = message || defaultMessages[statusCode] || '오류가 발생했습니다.';
    super(resolvedMessage);

    this.statusCode = statusCode;

    Object.setPrototypeOf(this, CustomError.prototype);
  }
}
