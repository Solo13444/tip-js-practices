import express, { Router } from 'express';
import { ApiError } from './errors.js';
import { parseFilters, parsePositiveId, validateTaskDraft } from './validation.js';

const readMethods = 'GET, HEAD, OPTIONS';
const taskMethods = 'GET, HEAD, POST, OPTIONS';

export function createRouter(store, { controlWork = false } = {}) {
  const router = Router({ caseSensitive: true });
  router.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));

  router.get('/categories', (req, res) => {
    const data = store.listCategories();
    res.json({ data, meta: { total: data.length } });
  });

  router.get('/tasks', (req, res) => {
    const params = new URL(req.originalUrl, 'http://localhost').searchParams;
    const filters = parseFilters(params);
    const data = store.listTasks(filters);
    if (controlWork) return res.json(data);
    res.json({ data, meta: { total: data.length, filters } });
  });

  router.get('/tasks/:id', (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) throw new ApiError(400, 'INVALID_ID', 'Некорректный идентификатор.');
    const data = store.getTask(id);
    if (!data) throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });
    res.json({ data });
  });

  if (controlWork) {
    router.post('/tasks', express.json({ limit: '16kb' }), (req, res) => {
      const value = validateTaskDraft(req.body, store.listCategories());
      const data = store.createTask(value);
      res.location('/api/tasks/' + data.id).status(201).json({ data });
    });
  }

  for (const path of ['/health', '/categories', '/tasks', '/tasks/:id']) {
    router.all(path, (req, res) => {
      res.set('Allow', controlWork && path === '/tasks' ? taskMethods : readMethods);
      throw new ApiError(405, 'METHOD_NOT_ALLOWED', 'Этот метод не поддерживается.');
    });
  }
  return router;
}
