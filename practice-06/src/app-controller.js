import { ApiError } from "./api-client.js";
import { validateTaskDraft } from "./form-validation.js";

export function messageForError(error) {
  if (!(error instanceof ApiError)) return "Не удалось выполнить операцию.";
  if (error.kind === "timeout") return "Сервер не ответил вовремя. Попробуйте ещё раз.";
  if (error.kind === "network") return "Нет соединения с учебным API. Проверьте, запущен ли npm start.";
  if (error.kind === "invalid-response") return "Сервер вернул ответ неожиданного формата.";
  if (error.kind === "http" && error.status === 404) return "Запись уже отсутствует на сервере. Обновите список.";
  if (error.kind === "http") return error.message || `Сервер вернул ошибку ${error.status}.`;
  return "Не удалось выполнить операцию.";
}

// view — адаптер из dom-app.js. Контроллер не должен обращаться к document.
// Обязательные методы результата:
// start, applyFilters, refresh, submit, beginEdit, cancelEdit,
// toggleTask, deleteTask, resetData и destroy.
export function createAppController({ api, view, validateDraft = validateTaskDraft } = {}) {
  if (typeof api?.loadInitialData !== "function" || typeof view?.setListState !== "function"
    || typeof validateDraft !== "function") throw new TypeError("Требуются API, представление и валидатор.");

  let tasks = [];
  let categories = null;
  let filters = {};
  let editingId = null;
  let activeLoad = null;
  let mutationPending = false;
  let destroyed = false;

  async function loadCurrentTasks() {
    if (destroyed) return;
    activeLoad?.abort();
    const load = new AbortController();
    activeLoad = load;
    const { signal } = load;
    view.setListState("loading");
    try {
      const result = categories === null
        ? await api.loadInitialData(filters, { signal })
        : await api.getTasks(filters, { signal });
      if (signal.aborted) return;
      if (categories === null) {
        categories = result.categories;
        view.setCategories(categories);
      }
      tasks = result.tasks;
      view.setTasks(tasks, categories);
      if (mutationPending) view.setMutationPending(true);
      view.setTotal(result.meta.total);
      view.setListState(tasks.length ? "ready" : "empty");
    } catch (error) {
      if (!signal.aborted && error?.kind !== "aborted") {
        view.setListState("error", messageForError(error));
      }
    } finally {
      if (activeLoad === load) activeLoad = null;
    }
  }

  function applyFilters(nextFilters = {}) {
    filters = { ...nextFilters };
    return loadCurrentTasks();
  }

  function cancelEdit() {
    editingId = null;
    view.setFormTask(null);
    view.showFormErrors({});
  }

  async function mutate(operation, successMessage) {
    if (mutationPending || destroyed) return;
    mutationPending = true;
    view.setMutationPending(true);
    try {
      await operation();
      if (destroyed) return;
      view.notify(successMessage, "success");
      await loadCurrentTasks();
    } catch (error) {
      if (!destroyed) view.notify(messageForError(error), "error");
    } finally {
      mutationPending = false;
      if (!destroyed) view.setMutationPending(false);
    }
  }

  function submit(draft) {
    if (mutationPending || destroyed) return;
    const { valid, value, errors } = validateDraft(draft, categories ?? []);
    view.showFormErrors(errors);
    if (!valid) return;
    const id = editingId;
    return mutate(async () => {
      if (id === null) await api.createTask(value);
      else await api.updateTask(id, value);
      cancelEdit();
    }, id === null ? "Задача добавлена." : "Задача изменена.");
  }

  function beginEdit(id) {
    if (mutationPending || destroyed) return;
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    editingId = id;
    view.setFormTask(task);
    view.showFormErrors({});
  }

  function toggleTask(id) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    return mutate(() => api.setTaskCompleted(id, !task.completed),
      `Статус задачи № ${id} обновлён.`);
  }

  function deleteTask(id) {
    if (!tasks.some((task) => task.id === id)) return;
    return mutate(async () => {
      await api.deleteTask(id);
      if (editingId === id) cancelEdit();
    }, "Задача удалена.");
  }

  function resetData() {
    return mutate(async () => {
      await api.resetDemoData();
      cancelEdit();
    }, "Исходные данные восстановлены.");
  }

  function destroy() {
    destroyed = true;
    activeLoad?.abort();
  }

  return {
    start: applyFilters, applyFilters, refresh: loadCurrentTasks, submit, beginEdit,
    cancelEdit, toggleTask, deleteTask, resetData, destroy,
  };
}
