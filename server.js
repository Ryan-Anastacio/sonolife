// Backend em Node.js (sem dependências): serve a página e salva inscrições em leads.json
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DB = path.join(ROOT, 'leads.json');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml' };

const readLeads = () => { try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch { return []; } };
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/inscricao') {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 1e4) req.destroy(); });
    req.on('end', () => {
      let data;
      try { data = JSON.parse(body); } catch { return json(res, 400, { erro: 'Dados inválidos.' }); }
      const nome = String(data.nome || '').trim().slice(0, 100);
      const email = String(data.email || '').trim().toLowerCase().slice(0, 150);
      if (nome.length < 2) return json(res, 400, { erro: 'Digite seu nome para continuar.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(res, 400, { erro: 'Digite um e-mail válido.' });
      const leads = readLeads();
      if (leads.some((l) => l.email === email)) return json(res, 409, { erro: 'Este e-mail já está inscrito.' });
      leads.push({ nome, email, data: new Date().toISOString() });
      fs.writeFileSync(DB, JSON.stringify(leads, null, 2));
      json(res, 201, { ok: true });
    });
    return;
  }

  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  if (!file.startsWith(ROOT) || file === DB || file.endsWith('server.js')) { res.writeHead(404); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Não encontrado'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
}).on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.log(`A porta ${PORT} ja esta em uso: o site provavelmente ja esta aberto em http://localhost:${PORT}`);
  else console.error(e);
}).listen(PORT, () => console.log(`Sonolife rodando em http://localhost:${PORT}  (feche esta janela para desligar)`));
