export const STORAGE_VERSION = 1;
const priorities = new Set(["low", "medium", "high"]);

export function isValidTaskList(value) {
  if (!Array.isArray(value)) return false;
  const ids = new Set();
  for (const task of value) {
    if (!task || !Number.isSafeInteger(task.id) || task.id <= 0 || ids.has(task.id)
      || typeof task.title !== "string" || task.title.trim().length < 1
      || task.title.trim().length > 100 || typeof task.completed !== "boolean"
      || !priorities.has(task.priority)) return false;
    ids.add(task.id);
  }
  return true;
}

export function loadTasks(storage, key, fallbackTasks) {
  const copy = () => fallbackTasks.map((task) => ({ ...task }));
  try {
    const raw = storage.getItem(key);
    if (raw === null) return { ok: true, source: "initial", tasks: copy() };
    const payload = JSON.parse(raw);
    if (payload?.version !== STORAGE_VERSION || !isValidTaskList(payload.tasks)) {
      throw new Error("Неизвестная версия или неверная структура задач.");
    }
    return { ok: true, source: "storage", tasks: payload.tasks };
  } catch (error) {
    return { ok: false, source: "fallback", tasks: copy(), error: `Ошибка чтения: ${error.message}` };
  }
}

export function saveTasks(storage, key, tasks) {
  if (!isValidTaskList(tasks)) return { ok: false, error: "Некорректный список задач." };
  try {
    storage.setItem(key, JSON.stringify({ version: STORAGE_VERSION, tasks }));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: `Ошибка записи: ${error.message}` };
  }
}

export function removeSavedTasks(storage, key) {
  try {
    storage.removeItem(key);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: `Ошибка сброса: ${error.message}` };
  }
}
