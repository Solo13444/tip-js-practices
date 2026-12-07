import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.js';

test('КР3: фильтр completed, пустой title и работоспособность API после ошибки', async () => {
  const server = createApp({ controlWork: true }).listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port + '/api';
    const result = await fetch(base + '/tasks?completed=true');
    assert.equal(result.status, 200);
    const completed = await result.json();
    assert.deepEqual(completed.map(task => task.id), [1, 10, 16, 25, 31]);
    assert.ok(completed.every(task => task.completed === true));

    const post = draft => fetch(base + '/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });
    for (const draft of [{}, { title: '   ' }, { title: 42 }]) {
      const bad = await post({ priority: 'medium', categoryId: 1, ...draft });
      assert.equal(bad.status, 400);
      const { error } = await bad.json();
      assert.equal(error.code, 'VALIDATION_ERROR');
      assert.ok(error.details.title);
    }
    const unchanged = await fetch(base + '/tasks');
    assert.equal((await unchanged.json()).length, 12);
    const valid = await post({ title: '  Проверить КР3  ', priority: 'medium', categoryId: 1 });
    assert.equal(valid.status, 201);
    const saved = await fetch(new URL(valid.headers.get('location'), base));
    assert.deepEqual((await saved.json()).data,
      { id: 35, title: 'Проверить КР3', completed: false, priority: 'medium', categoryId: 1 });
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
