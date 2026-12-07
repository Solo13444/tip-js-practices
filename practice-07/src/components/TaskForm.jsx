import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const emptyDraft = () => ({ title: '', priority: 'medium', categoryId: String(categories[0]?.id ?? '') });
  const [draft, setDraft] = useState(() => initialTask
    ? { title: initialTask.title, priority: initialTask.priority, categoryId: String(initialTask.categoryId) }
    : emptyDraft());
  const [errors, setErrors] = useState({});

  function change(event) {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
  }
  function submit(event) {
    event.preventDefault();
    const result = validateTaskDraft(draft, categories);
    setErrors(result.errors);
    if (!result.valid) return;
    if (!onSave(result.value)) setErrors({ submit: 'Задача больше недоступна.' });
    else if (!initialTask) setDraft(emptyDraft());
  }

  return (
    <section aria-label="Форма задачи">
      <h2>{initialTask ? 'Редактирование задачи' : 'Новая задача'}</h2>
      <form onSubmit={submit} noValidate>
        <label htmlFor="task-title">Название</label>
        <input id="task-title" name="title" value={draft.title} onChange={change} required
          aria-invalid={Boolean(errors.title)} aria-describedby="task-title-error" />
        <p id="task-title-error" className="error">{errors.title}</p>
        <div className="field-pair">
          <div>
            <label htmlFor="task-priority">Приоритет</label>
            <select id="task-priority" name="priority" value={draft.priority} onChange={change}
              aria-invalid={Boolean(errors.priority)} aria-describedby="task-priority-error">
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
            </select>
            <p id="task-priority-error" className="error">{errors.priority}</p>
          </div>
          <div>
            <label htmlFor="task-category">Категория</label>
            <select id="task-category" name="categoryId" value={draft.categoryId} onChange={change}
              aria-invalid={Boolean(errors.categoryId)} aria-describedby="task-category-error">
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <p id="task-category-error" className="error">{errors.categoryId}</p>
          </div>
        </div>
        {errors.submit && <p role="alert">{errors.submit}</p>}
        <div className="actions">
          <button type="submit" className="primary">{initialTask ? 'Сохранить' : 'Добавить'}</button>
          {initialTask && <button type="button" onClick={onCancel}>Отмена</button>}
        </div>
      </form>
    </section>
  );
}
