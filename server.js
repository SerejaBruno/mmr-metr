const express = require('express');
const http = require('http');
const path = require('path');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Отдаём статику из /public
app.use(express.static(path.join(__dirname, 'public')));

// Маршруты для удобства
app.get('/control', (req, res) => res.sendFile(path.join(__dirname, 'public', 'control.html')));
app.get('/display', (req, res) => res.sendFile(path.join(__dirname, 'public', 'display.html')));

let currentValue = '0';

function broadcast(msg) {
  const data = JSON.stringify(msg);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(data);
  });
}

wss.on('connection', (ws) => {
  // При подключении отправляем текущее значение
  ws.send(JSON.stringify({ type: 'init', value: currentValue }));

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.type === 'set' && typeof msg.value === 'string') {
        const clean = msg.value.replace(/[^0-9]/g, '');
        const prev = Number(currentValue || '0');
        const next = Number(clean || '0');
        currentValue = clean || '0';
        broadcast({ type: 'update', value: currentValue, prev, next });
      }
    } catch (e) {
      console.error('WS parse error:', e);
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
