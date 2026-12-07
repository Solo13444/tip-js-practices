import { ApiError } from './errors.js';

const priorities = new Set(['low', 'medium', 'high']);

export function parsePositiveId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

export function parseFilters(searchParams) {
  const filters = { completed: null, priority: null, categoryId: null, q: '' };
  const seen = new Set();

  for (const [name, raw] of searchParams) {
    const invalid = () => new ApiError(400, 'INVALID_QUERY', 'Некорректный параметр запроса.', { name });
    if (!Object.hasOwn(filters, name) || seen.has(name)) throw invalid();
    seen.add(name);
    switch (name) {
      case 'completed':
        if (raw !== 'true' && raw !== 'false') throw invalid();
        filters.completed = raw === 'true';
        break;
      case 'priority':
        if (!priorities.has(raw)) throw invalid();
        filters.priority = raw;
        break;
      case 'categoryId':
        filters.categoryId = parsePositiveId(raw);
        if (filters.categoryId === null) throw invalid();
        break;
      case 'q':
        filters.q = raw.trim();
        if (filters.q.length > 100) throw invalid();
        break;
    }
  }
  return filters;
}

export function validateTaskDraft(draft, categories) {
  const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
  const { priority, categoryId } = draft ?? {};
  const errors = {};
  if (!title || title.length > 100) errors.title = 'Введите название от 1 до 100 символов.';
  if (!priorities.has(priority)) errors.priority = 'Укажите приоритет low, medium или high.';
  if (!categories.some(category => category.id === categoryId)) {
    errors.categoryId = 'Укажите существующий числовой идентификатор категории.';
  }
  if (Object.keys(errors).length) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Проверьте поля задачи.', errors);
  }
  return { title, priority, categoryId };
}
