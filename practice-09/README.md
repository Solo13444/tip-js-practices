# Практическая работа № 9. HTTP API на Node.js и Express

Облов Арнольд Александрович, ЭФБО-14-25, вариант 4.

## Запуск и проверка

В этой папке выполните `npm ci`. `npm start` запускает режим КР3 на http://localhost:5505. Для исходного контракта ПР9 используется `npm run start:practice`. Режимы используют один порт, поэтому запускаются по очереди. Сервер ПР8 также использует порт 5505.

`app.js` настраивает Express, CORS и обработку ошибок. `routes.js` принимает запросы и формирует ответы. `validation.js` проверяет параметры и входные данные. `task-service.js` фильтрует задачи, а `store.js` хранит отдельный набор задач в памяти каждого экземпляра приложения.

Для исходной ПР9 список содержит `data` и `meta`. Поддерживаются чтение и фильтрация. Для контрольной работы GET списка возвращает JSON-массив, а POST проверяет черновик, возвращает 400 при ошибке и создаёт корректную задачу со статусом 201. В обоих режимах запрос варианта 4 `GET /api/tasks?priority=medium` возвращает задачи с id 1, 10, 19, 28. Повтор `priority=medium&priority=medium` даёт `400 INVALID_QUERY`.

Команды ниже предназначены для PowerShell. Они проверяют GET и POST в режиме КР3.

```powershell
curl.exe -i 'http://localhost:5505/api/tasks?completed=true'
Invoke-WebRequest -SkipHttpErrorCheck -Method Post `
  -Uri 'http://localhost:5505/api/tasks' -ContentType 'application/json' `
  -Body '{"title":"   ","priority":"medium","categoryId":1}' |
  Format-List StatusCode, Content
```

GET вернул `200 OK` и 5 завершённых задач с id 1, 10, 16, 25, 31. POST вернул `400 Bad Request` с кодом `VALIDATION_ERROR` и сообщением в `error.details.title`. После ошибки `GET /api/health` вернул 200. `npm test` проверяет отдельно исходный контракт ПР9 и требования КР3.
