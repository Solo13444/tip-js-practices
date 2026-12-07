export default function TaskStats({ stats }) {
  return (
    <section className="stats" aria-label="Статистика">
      <div>Всего <strong>{stats.total}</strong></div>
      <div>Завершено <strong>{stats.completed}</strong></div>
      <div>В работе <strong>{stats.active}</strong></div>
    </section>
  );
}
