const priorities = new Set(['low', 'medium', 'high']);

export function validateTaskDraft(draft, categories) {
  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  const priority = draft.priority;
  const rawCategory = draft.categoryId;
  const categoryId = typeof rawCategory === 'string' && /^[1-9]\d*$/.test(rawCategory)
    ? Number(rawCategory)
    : rawCategory;
  const errors = {};

  if (!title || title.length > 100) errors.title = 'Введите от 1 до 100 символов.';
  if (!priorities.has(priority)) errors.priority = 'Выберите приоритет.';
  if (!Number.isSafeInteger(categoryId) || !categories.some(category => category.id === categoryId)) {
    errors.categoryId = 'Выберите категорию.';
  }

  return { valid: Object.keys(errors).length === 0, value: { title, priority, categoryId }, errors };
}

export function selectTasks(tasks, filters) {
  const query = filters.q.trim().toLowerCase();
  return tasks.filter(task =>
    task.title.toLowerCase().includes(query)
    && (!filters.completed || task.completed === (filters.completed === 'true'))
    && (!filters.priority || task.priority === filters.priority)
    && (!filters.categoryId || task.categoryId === Number(filters.categoryId)));
}

export function getTaskStats(tasks) {
  const completed = tasks.filter(task => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed };
}

export function addTask(tasks, { title, priority, categoryId }, id) {
  if (!Number.isSafeInteger(id) || id < 1 || tasks.some(task => task.id === id)) {
    throw new Error('Идентификатор должен быть положительным целым и уникальным.');
  }
  return [...tasks, { id, title, priority, categoryId, completed: false }];
}

export function updateTask(tasks, id, { title, priority, categoryId }) {
  return tasks.map(task => task.id === id ? { ...task, title, priority, categoryId } : task);
}

export function toggleTask(tasks, id) {
  return tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
}

export function removeTask(tasks, id) {
  return tasks.filter(task => task.id !== id);
}
