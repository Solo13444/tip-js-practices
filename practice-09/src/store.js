import { categories as seedCategories, tasks as seedTasks } from './data.js';
import { selectTasks, findTask } from './task-service.js';

export function createStore() {
  const tasks = seedTasks.map(task => ({ ...task }));
  const categories = seedCategories.map(category => ({ ...category }));
  let nextId = tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
  return {
    listTasks: filters => selectTasks(tasks, filters).map(task => ({ ...task })),
    getTask: id => {
      const task = findTask(tasks, id);
      return task && { ...task };
    },
    listCategories: () => categories.map(category => ({ ...category })),
    createTask(value) {
      const task = { ...value, id: nextId++, completed: false };
      tasks.push(task);
      return { ...task };
    },
  };
}
