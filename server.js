// DectaOne — online server.
// Serves the game page and relays messages between players in 4-digit rooms.
// The room creator's phone runs the battle; the others send it their orders.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PUB = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (url.startsWith('/health')) { res.writeHead(200); res.end('ok'); return; }
  let file = url === '/' || url === '/index.html' ? 'index.html' : path.basename(url);
  const full = path.join(PUB, file);
  if (!full.startsWith(PUB) || !fs.existsSync(full)) file = 'index.html';
  fs.readFile(path.join(PUB, file), (err, data) => {
    if (err) { res.writeHead(500); res.end('page missing'); return; }
    const ext = path.extname(file);
    res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': ext === '.png' ? 'public, max-age=86400' : 'no-cache', ...(file === 'sw.js' ? { 'Service-Worker-Allowed': '/' } : {}) });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 2 * 1024 * 1024 });
const rooms = new Map();
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
const clean = (s, n = 14) => String(s || '').replace(/[<>&"']/g, '').slice(0, n) || "O'yinchi";
const FACS = ['usa', 'china', 'gla'];

function newCode() { let c; do { c = String(1000 + Math.floor(Math.random() * 9000)); } while (rooms.has(c)); return c; }
function lobby(r) {
  const players = r.players.map(p => ({ name: p.name, fac: p.fac, col: p.col }));
  r.players.forEach((p, i) => send(p.ws, { t: 'lobby', code: r.code, players, you: i }));
}
function leave(ws) {
  const r = ws.room; if (!r) return; ws.room = null;
  if (r.host === ws) {
    r.players.forEach(p => { if (p.ws !== ws) { send(p.ws, { t: 'hostleft' }); p.ws.room = null; } });
    rooms.delete(r.code); return;
  }
  const i = r.players.findIndex(p => p.ws === ws); if (i < 0) return;
  if (!r.started) { r.players.splice(i, 1); lobby(r); }
  else { r.players[i].gone = true; send(r.host, { t: 'left', slot: i, name: r.players[i].name }); }
}

wss.on('connection', ws => {
  ws.alive = true; ws.on('pong', () => { ws.alive = true; });
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    const r = ws.room;
    if (m.t === 'create') {
      leave(ws);
      const room = { code: newCode(), host: ws, started: false, players: [] };
      room.players.push({ ws, name: clean(m.name), fac: FACS.includes(m.fac) ? m.fac : 'usa', col: (m.col | 0) % 8 });
      rooms.set(room.code, room); ws.room = room; lobby(room);
    } else if (m.t === 'join') {
      const room = rooms.get(String(m.code));
      if (!room) return send(ws, { t: 'err', msg: 'Bunday xona yo‘q. Kodni tekshiring.' });
      if (room.started) return send(ws, { t: 'err', msg: 'Bu xonada jang allaqachon boshlangan.' });
      if (room.players.length >= 6) return send(ws, { t: 'err', msg: 'Xona to‘la (6 kishi).' });
      leave(ws);
      room.players.push({ ws, name: clean(m.name), fac: FACS.includes(m.fac) ? m.fac : 'usa', col: (m.col | 0) % 8 });
      ws.room = room; lobby(room);
    } else if (m.t === 'start' && r && r.host === ws && !r.started && r.players.length >= 2) {
      r.started = true;
      r.players.forEach((p, i) => { if (i > 0) send(p.ws, { t: 'start', setup: m.setup, slot: i }); });
    } else if (m.t === 'snap' && r && r.host === ws && r.started) {
      const s = raw.toString();
      r.players.forEach((p, i) => { if (i > 0 && !p.gone) send(p.ws, s); });
    } else if (m.t === 'cmd' && r && r.started && r.host !== ws) {
      const i = r.players.findIndex(p => p.ws === ws);
      if (i > 0) send(r.host, { t: 'cmd', from: i, c: m.c });
    }
  });
  ws.on('close', () => leave(ws));
});

setInterval(() => { wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping(); }); }, 25000);
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('DectaOne server: ' + PORT));
