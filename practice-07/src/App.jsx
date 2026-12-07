import { useState } from 'react';
import { tasks as initialTasks, categories } from './data.js';
import { createInitialFilters } from './variant.js';
import { addTask, getTaskStats, removeTask, selectTasks, toggleTask, updateTask } from './domain/task-service.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStats from './components/TaskStats.jsx';

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);

  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = tasks.find(task => task.id === editingId);

  function saveTask(value) {
    if (editingId !== null) {
      if (!editingTask) return false;
      setTasks(previous => updateTask(previous, editingId, value));
      setEditingId(null);
    } else {
      setTasks(previous => {
        const id = previous.reduce((max, task) => Math.max(max, task.id), 0) + 1;
        return addTask(previous, value, id);
      });
    }
    return true;
  }

  function deleteTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task || !window.confirm('Удалить «' + task.title + '»?')) return;
    setTasks(previous => removeTask(previous, id));
    if (editingId === id) setEditingId(null);
  }

  return (
    <main>
      <header>
        <h1>Задачи на React</h1>
        <p>Практическая работа № 7 · Данные в памяти страницы</p>
      </header>
      <TaskStats stats={stats} />
      <div className="workspace">
        <div>
          <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
          <TaskForm key={editingId ?? 'new'} initialTask={editingTask} categories={categories}
            onSave={saveTask} onCancel={() => setEditingId(null)} />
        </div>
        <TaskList tasks={visibleTasks} categories={categories}
          onToggle={id => setTasks(previous => toggleTask(previous, id))}
          onEdit={setEditingId} onDelete={deleteTask} />
      </div>
    </main>
  );
}
