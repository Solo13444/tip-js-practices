const priorities = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };

export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  return (
    <li className="task">
      <div className="task-heading">
        <strong>{task.title}</strong>
        <span className={task.completed ? 'badge completed' : 'badge'}>
          {task.completed ? 'Завершена' : 'В работе'}
        </span>
      </div>
      <p className="muted">{categoryName} · {priorities[task.priority]} приоритет</p>
      <div className="actions">
        <button type="button" onClick={() => onToggle(task.id)}>
          {task.completed ? 'Вернуть в работу' : 'Завершить'}
        </button>
        <button type="button" onClick={() => onEdit(task.id)}>Редактировать</button>
        <button type="button" onClick={() => onDelete(task.id)}>Удалить</button>
      </div>
    </li>
  );
}
