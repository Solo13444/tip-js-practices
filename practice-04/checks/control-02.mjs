import assert from "node:assert/strict";
import { validateTaskDraft } from "../src/form-validation.js";

const tasks = [];
const draft = { id: "20", priority: "high" };
const normalized = validateTaskDraft({ ...draft, title: "  Изучить localStorage  " }, tasks);
const empty = validateTaskDraft({ ...draft, title: "   " }, tasks);

assert.equal(normalized.ok, true);
assert.equal(normalized.value.title, "Изучить localStorage");
assert.equal(empty.ok, false);
assert.ok(empty.errors.title.trim());

console.log("КР № 2 · Проверка названия задачи");
console.log('title = "  Изучить localStorage  "');
console.log("→", JSON.stringify({ ok: normalized.ok, title: normalized.value.title }));
console.log('title = "   "');
console.log("→", JSON.stringify({ ok: empty.ok, "errors.title": empty.errors.title }));
