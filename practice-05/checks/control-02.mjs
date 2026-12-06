import assert from "node:assert/strict";
import { createApiClient } from "../src/api-client.js";
import { createTaskApi } from "../src/task-api.js";

const baseUrl = process.env.API_URL ?? "http://127.0.0.1:5505/api";
const client = createApiClient({ baseUrl, timeoutMs: 2000 });
const api = createTaskApi(client);

async function checkList() {
  const { tasks, meta } = await api.getTasks({ completed: false, priority: "high" });
  const ids = tasks.map((task) => task.id);
  assert.deepEqual(ids, [4, 13, 34]);
  assert.equal(meta.total, 3);
  console.log("КР № 2 · Получение задач с сервера");
  console.log("GET /api/tasks?completed=false&priority=high");
  console.log("id =", ids);
  console.log("meta.total =", meta.total);
}

async function checkHttpError() {
  try {
    await api.getTaskById(999);
  } catch (error) {
    assert.equal(error.kind, "http");
    assert.equal(error.status, 404);
    console.log("КР № 2 · Обработка HTTP-ошибки");
    console.log("GET /api/tasks/999");
    console.log("kind =", JSON.stringify(error.kind));
    console.log("status =", error.status);
    return;
  }
  assert.fail("Для id 999 ожидался ответ HTTP 404.");
}

const scenario = process.argv[2];
if (scenario !== "http") await checkList();
if (scenario !== "list") await checkHttpError();
