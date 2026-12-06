import { ApiError } from "./api-client.js";

const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);
const ALLOWED_FILTERS = new Set(["completed", "priority", "categoryId", "q"]);

function invalidResponse(message) {
  return new ApiError(message, { kind: "invalid-response" });
}

function isPositiveSafeInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isTask(value) {
  return Boolean(
    value
    && typeof value === "object"
    && isPositiveSafeInteger(value.id)
    && typeof value.title === "string"
    && value.title.trim().length >= 1
    && value.title.trim().length <= 100
    && typeof value.completed === "boolean"
    && ALLOWED_PRIORITIES.has(value.priority)
    && isPositiveSafeInteger(value.categoryId),
  );
}

function isCategory(value) {
  return Boolean(
    value
    && typeof value === "object"
    && isPositiveSafeInteger(value.id)
    && typeof value.name === "string"
    && value.name.trim().length >= 1
    && value.name.trim().length <= 100,
  );
}

function normalizeFilters(filters) {
  if (!filters || ![Object.prototype, null].includes(Object.getPrototypeOf(filters))) {
    throw new TypeError("Фильтры должны быть объектом.");
  }
  for (const key of Object.keys(filters)) {
    if (!ALLOWED_FILTERS.has(key)) throw new TypeError(`Неизвестный фильтр: ${key}.`);
  }
  const { completed, priority, categoryId, q } = filters;
  if (completed !== undefined && typeof completed !== "boolean") {
    throw new TypeError("Фильтр completed должен быть логическим значением.");
  }
  if (priority !== undefined && !ALLOWED_PRIORITIES.has(priority)) {
    throw new TypeError("Неизвестный приоритет.");
  }
  if (categoryId !== undefined && !isPositiveSafeInteger(categoryId)) {
    throw new TypeError("Фильтр categoryId должен быть положительным целым числом.");
  }
  if (q !== undefined && (typeof q !== "string" || q.trim().length > 100)) {
    throw new TypeError("Поисковый запрос должен быть строкой до 100 символов.");
  }
  const query = { ...filters };
  if (q !== undefined) query.q = q.trim();
  return query;
}

function isValidCollection(data, predicate) {
  return Array.isArray(data) && data.every(predicate)
    && new Set(data.map((item) => item.id)).size === data.length;
}

// client — объект, созданный createApiClient.
// Контракт результата:
// getTasks(filters) -> Promise<{ tasks, meta }>
// getTaskById(id) -> Promise<task>
// getCategories() -> Promise<category[]>
// loadInitialData(filters) -> Promise<{ tasks, categories, meta }>
export function createTaskApi(client) {
  if (typeof client?.requestJson !== "function") throw new TypeError("Требуется requestJson.");

  async function getTasks(filters = {}) {
    const query = normalizeFilters(filters);
    const payload = await client.requestJson("/tasks", { query });
    if (!isValidCollection(payload?.data, isTask) || payload.meta?.total !== payload.data.length) {
      throw invalidResponse("Некорректный список задач.");
    }
    return { tasks: payload.data, meta: payload.meta };
  }

  async function getTaskById(id) {
    if (!isPositiveSafeInteger(id)) throw new TypeError("Некорректный id задачи.");
    const payload = await client.requestJson(`/tasks/${id}`);
    if (!isTask(payload?.data) || payload.data.id !== id) {
      throw invalidResponse("Некорректная задача.");
    }
    return payload.data;
  }

  async function getCategories() {
    const payload = await client.requestJson("/categories");
    if (!isValidCollection(payload?.data, isCategory) || payload.meta?.total !== payload.data.length) {
      throw invalidResponse("Некорректный список категорий.");
    }
    return payload.data;
  }

  async function loadInitialData(filters = {}) {
    const [result, categories] = await Promise.all([getTasks(filters), getCategories()]);
    return { ...result, categories };
  }

  return { getTasks, getTaskById, getCategories, loadInitialData };
}
