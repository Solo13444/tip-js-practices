import { createApp } from './app.js';

const args = process.argv.slice(2);
const controlWork = !args.includes('--practice');
const raw = args.find(arg => arg !== '--practice') ?? process.env.API_PORT ?? '5505';
const port = Number(raw);
if (!/^\d+$/.test(raw) || !Number.isInteger(port) || port < 1024 || port > 65535) {
  console.error('Порт должен быть целым числом от 1024 до 65535.');
  process.exit(1);
}
const server = createApp({ controlWork }).listen(port, '127.0.0.1', () => {
  const mode = controlWork ? 'КР3 (GET и POST задач)' : 'ПР9 (чтение)';
  console.log(mode + ' · http://127.0.0.1:' + port + '/api');
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Порт ' + port + ' занят.' : error.message);
  process.exitCode = 1;
});
