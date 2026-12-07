import { emptyFilters } from '../variant.js';

const statuses = [['', 'Все'], ['false', 'В работе'], ['true', 'Завершенные']];

export default function TaskFilters({ filters, categories, onChange }) {
  function change(event) {
    onChange({ ...filters, [event.target.name]: event.target.value });
  }
  return (
    <section aria-label="Фильтры">
      <h2>Фильтры</h2>
      <div className="status-filters" role="group" aria-label="Статус">
        {statuses.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={filters.completed === value}
            onClick={() => onChange({ ...filters, completed: value })}>
            {label}
          </button>
        ))}
      </div>
      <label htmlFor="task-search">Поиск по названию</label>
      <input id="task-search" name="q" value={filters.q} onChange={change} />
      <div className="field-pair">
        <label>Приоритет
          <select name="priority" value={filters.priority} onChange={change}>
            <option value="">Любой</option>
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
        </label>
        <label>Категория
          <select name="categoryId" value={filters.categoryId} onChange={change}>
            <option value="">Любая</option>
            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
      </div>
      <button type="button" onClick={() => onChange({ ...emptyFilters })}>Сбросить фильтры</button>
    </section>
  );
}
