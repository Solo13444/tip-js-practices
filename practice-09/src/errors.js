export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof URIError) {
    error = new ApiError(400, 'INVALID_ID', 'Некорректное кодирование id.');
  } else if (error.type === 'entity.parse.failed') {
    error = new ApiError(400, 'INVALID_JSON', 'Тело запроса должно содержать корректный JSON-объект.');
  } else if (error.type === 'entity.too.large') {
    error = new ApiError(413, 'BODY_TOO_LARGE', 'Тело запроса превышает 16 КБ.');
  } else if (error.status === 415) {
    error = new ApiError(415, 'UNSUPPORTED_BODY_ENCODING', 'Кодировка тела запроса не поддерживается.');
  }

  const known = error instanceof ApiError;
  const payload = {
    code: known ? error.code : 'INTERNAL_ERROR',
    message: known ? error.message : 'Внутренняя ошибка API.',
  };
  if (known && error.details !== undefined) payload.details = error.details;
  res.status(known ? error.status : 500).json({ error: payload });
}
