const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);

// Возвращает { valid, value, errors }.
// value содержит нормализованные title, priority и числовой categoryId.
export function validateTaskDraft(draft, categories) {
  const errors = {};
  const title = typeof draft.title === "string" ? draft.title.trim() : "";
  if (title.length < 1 || title.length > 100) {
    errors.title = "Название должно содержать от 1 до 100 символов.";
  }
  const { priority } = draft;
  if (!ALLOWED_PRIORITIES.has(priority)) errors.priority = "Выберите приоритет.";
  const rawId = typeof draft.categoryId === "string" ? draft.categoryId.trim() : draft.categoryId;
  const categoryId = typeof rawId === "string" && /^\d+$/.test(rawId) ? Number(rawId) : rawId;
  if (!Number.isSafeInteger(categoryId) || !categories.some(({ id }) => id === categoryId)) {
    errors.categoryId = "Выберите существующую категорию.";
  }
  if (Object.keys(errors).length) return { valid: false, value: null, errors };
  return { valid: true, value: { title, priority, categoryId }, errors };
}
