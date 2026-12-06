export class ApiError extends Error {
  constructor(message, {
    kind,
    status = null,
    code = null,
    details = null,
    url = null,
    cause,
  } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.details = details;
    this.url = url;
  }
}

// Создаёт URL относительно baseUrl и добавляет непустые параметры query.
// Значения кодируются средствами URL и URLSearchParams, а не вручную.
export function buildUrl(baseUrl, path, query = {}) {
  const url = new URL(baseUrl);
  if (!["http:", "https:"].includes(url.protocol) || url.search || url.hash) {
    throw new TypeError("Ожидается HTTP(S)-адрес API без параметров и фрагмента.");
  }
  if (typeof path !== "string" || !path.replace(/^\/+|\/+$/g, "")
    || /[:?#\\]/.test(path)) {
    throw new TypeError("Ожидается относительный путь к ресурсу.");
  }
  if (!query || ![Object.prototype, null].includes(Object.getPrototypeOf(query))) {
    throw new TypeError("Параметры запроса должны быть объектом.");
  }
  url.pathname = `${url.pathname.replace(/\/+$/, "")}/${path.replace(/^\/+|\/+$/g, "")}`;
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url.href;
}

function assertTimeout(value) {
  if (!Number.isInteger(value) || value <= 0 || value > 2_147_483_647) {
    throw new TypeError("Тайм-аут должен быть положительным целым числом миллисекунд.");
  }
}

function isJson(response) {
  const mediaType = response.headers.get("content-type")?.split(";")[0].trim();
  return /^application\/(?:[\w.+-]+\+)?json$/i.test(mediaType ?? "");
}

// fetchFn передаётся явно, чтобы модуль можно было проверить без реальной сети.
// Возвращаемый объект: { requestJson(path, { query, signal, timeoutMs } = {}) }.
export function createApiClient({
  baseUrl,
  fetchFn = globalThis.fetch,
  timeoutMs = 2000,
} = {}) {
  buildUrl(baseUrl, "/tasks");
  assertTimeout(timeoutMs);
  if (typeof fetchFn !== "function") throw new TypeError("Требуется функция fetch.");

  async function requestJson(path, {
    query, signal, timeoutMs: limit = timeoutMs, method = "GET", body,
  } = {}) {
    assertTimeout(limit);
    const url = buildUrl(baseUrl, path, query);
    const verb = typeof method === "string" ? method.toUpperCase() : "";
    if (!["GET", "POST", "PATCH", "DELETE"].includes(verb) || (verb === "GET" && body !== undefined)) {
      throw new TypeError("Недопустимый HTTP-метод или тело запроса.");
    }
    const headers = { Accept: "application/json" };
    const options = { method: verb, headers };
    if (body !== undefined) {
      options.body = JSON.stringify(body);
      headers["Content-Type"] = "application/json";
    }
    const deadline = AbortSignal.timeout(limit);
    const combinedSignal = signal ? AbortSignal.any([signal, deadline]) : deadline;
    try {
      combinedSignal.throwIfAborted();
      const response = await fetchFn(url, { ...options, signal: combinedSignal });
      if (!(response instanceof Response)) {
        throw new ApiError("Ожидался HTTP-ответ.", { kind: "invalid-response", url });
      }

      if (!response.ok) {
        const payload = isJson(response) ? await response.json().catch(() => null) : null;
        combinedSignal.throwIfAborted();
        const failure = payload?.error;
        throw new ApiError(failure?.message ?? `Ошибка HTTP ${response.status}.`, {
          kind: "http", status: response.status, code: failure?.code,
          details: failure?.details, url,
        });
      }
      if (response.status === 204) return null;
      if (!isJson(response)) {
        throw new ApiError("Сервер вернул ответ без JSON.", { kind: "invalid-response", url });
      }
      try {
        return await response.json();
      } catch (cause) {
        combinedSignal.throwIfAborted();
        throw new ApiError("Сервер вернул некорректный JSON.", {
          kind: "invalid-response", url, cause,
        });
      }
    } catch (cause) {
      if (cause instanceof ApiError) throw cause;
      if (combinedSignal.aborted && deadline.aborted && combinedSignal.reason === deadline.reason) {
        throw new ApiError("Время ожидания ответа истекло.", { kind: "timeout", url, cause });
      }
      if (combinedSignal.aborted) {
        throw new ApiError("Запрос отменён.", { kind: "aborted", url, cause });
      }
      throw new ApiError("Не удалось выполнить сетевой запрос.", { kind: "network", url, cause });
    }
  }

  return { requestJson };
}
