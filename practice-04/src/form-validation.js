const ALLOWED_PRIORITIES = new Set(["low", "medium", "high"]);

// Чистая проверка данных формы. DOM и показ сообщений выполняются в main.js.
// draft: { id, title, priority }; editingId: null либо id редактируемой задачи.
export function validateTaskDraft(draft, tasks, editingId = null) {
  const errors = {};
  const rawId = typeof draft.id === "string" ? draft.id.trim() : draft.id;
  const parsedId = typeof rawId === "string" && /^\d+$/.test(rawId) ? Number(rawId) : rawId;
  const id = editingId ?? parsedId;
  if (!Number.isSafeInteger(id) || id <= 0) {
    errors.id = "Введите положительное целое число.";
  } else {
    const exists = tasks.some((task) => task.id === id);
    if (editingId === null && exists) errors.id = "Задача с этим ID уже существует.";
    if (editingId !== null && !exists) errors.id = "Задача для редактирования не найдена.";
  }

  const title = typeof draft.title === "string" ? draft.title.trim() : "";
  if (title.length < 1 || title.length > 100) {
    errors.title = "Название должно содержать от 1 до 100 символов.";
  }

  const { priority } = draft;
  if (!ALLOWED_PRIORITIES.has(priority)) errors.priority = "Выберите приоритет.";
  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, value: { id, title, priority } };
}
