import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const tickets = [];
const calls = [];
const counters = { SP: 0, SE: 0, SG: 0 };
let rotation = 0;
const priorityOrder = ['SP', 'SE', 'SG'];

function dateCode() {
  const d = new Date();
  return `${String(d.getFullYear()).slice(-2)}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
}
function nextTicket(type) {
  counters[type] += 1;
  return `${dateCode()}-${type}${String(counters[type]).padStart(3,'0')}`;
}
function nextWaiting() {
  const waiting = tickets.filter(t => t.status === 'AGUARDANDO');
  if (!waiting.length) return null;
  for (let i = 0; i < 3; i += 1) {
    const type = priorityOrder[(rotation + i) % 3];
    const found = waiting.find(t => t.type === type);
    if (found) { rotation = (priorityOrder.indexOf(type) + 1) % 3; return found; }
  }
  return waiting[0];
}
function audit(ticket, action, attendant = 'Atendente 01', counter = 'Guichê 01') {
  calls.push({ id: calls.length + 1, ticket: ticket.number, action, attendant, counter, at: new Date().toISOString() });
}

app.get('/api/health', (_, res) => res.json({ ok: true, service: 'nassauTickets' }));
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'nassau2026') return res.json({ token: 'demo-token', user: { name: 'Atendente 01', role: 'GESTOR' } });
  return res.status(401).json({ message: 'Usuário ou senha inválidos.' });
});
app.post('/api/tickets', (req, res) => {
  const type = String(req.body.type || '').toUpperCase();
  if (!priorityOrder.includes(type)) return res.status(400).json({ message: 'Tipo de senha inválido.' });
  const ticket = { id: tickets.length + 1, number: nextTicket(type), type, status: 'AGUARDANDO', issuedAt: new Date().toISOString(), calledAt: null, startedAt: null, finishedAt: null, attempts: 0, counter: null };
  tickets.push(ticket); res.status(201).json(ticket);
});
app.get('/api/tickets', (_, res) => res.json(tickets));
app.get('/api/panel', (_, res) => res.json({ current: calls.at(-1) || null, lastFive: calls.slice(-5).reverse(), waiting: tickets.filter(t => t.status === 'AGUARDANDO').length }));
app.post('/api/attendant/next', (req, res) => {
  const ticket = nextWaiting();
  if (!ticket) return res.status(404).json({ message: 'Não há senhas aguardando.' });
  ticket.status = 'CHAMADA'; ticket.attempts += 1; ticket.calledAt = new Date().toISOString(); ticket.counter = req.body.counter || 'Guichê 01';
  audit(ticket, ticket.attempts === 1 ? 'PRIMEIRA_CHAMADA' : 'CHAMADA_NOVAMENTE', req.body.attendant, ticket.counter);
  res.json(ticket);
});
app.post('/api/attendant/:id/start', (req, res) => {
  const ticket = tickets.find(t => t.id === Number(req.params.id));
  if (!ticket || !['CHAMADA','CHAMADA_NOVAMENTE'].includes(ticket.status)) return res.status(400).json({ message: 'Senha não pode iniciar atendimento.' });
  ticket.status = 'EM_ATENDIMENTO'; ticket.startedAt = new Date().toISOString(); audit(ticket, 'INICIO_ATENDIMENTO', req.body.attendant, ticket.counter); res.json(ticket);
});
app.post('/api/attendant/:id/finish', (req, res) => {
  const ticket = tickets.find(t => t.id === Number(req.params.id));
  if (!ticket || ticket.status !== 'EM_ATENDIMENTO') return res.status(400).json({ message: 'Senha não está em atendimento.' });
  ticket.status = 'ATENDIDA'; ticket.finishedAt = new Date().toISOString(); audit(ticket, 'FINALIZACAO', req.body.attendant, ticket.counter); res.json(ticket);
});
app.post('/api/attendant/:id/retry', (req, res) => {
  const ticket = tickets.find(t => t.id === Number(req.params.id));
  if (!ticket || !['CHAMADA','CHAMADA_NOVAMENTE'].includes(ticket.status)) return res.status(400).json({ message: 'Senha não pode ser chamada novamente.' });
  if (ticket.attempts >= 2) { ticket.status = 'NAO_COMPARECEU'; audit(ticket, 'NAO_COMPARECEU', req.body.attendant, ticket.counter); return res.json(ticket); }
  ticket.status = 'CHAMADA_NOVAMENTE'; ticket.attempts += 1; ticket.calledAt = new Date().toISOString(); audit(ticket, 'CHAMADA_NOVAMENTE', req.body.attendant, ticket.counter); res.json(ticket);
});
app.get('/api/reports/summary', (_, res) => {
  const byType = Object.fromEntries(priorityOrder.map(type => [type, { emitted: tickets.filter(t=>t.type===type).length, served: tickets.filter(t=>t.type===type && t.status==='ATENDIDA').length }]));
  const durations = tickets.filter(t => t.startedAt && t.finishedAt).map(t => new Date(t.finishedAt) - new Date(t.startedAt));
  res.json({ emitted: tickets.length, served: tickets.filter(t=>t.status==='ATENDIDA').length, abandoned: tickets.filter(t=>t.status==='NAO_COMPARECEU').length, averageMinutes: durations.length ? Math.round(durations.reduce((a,b)=>a+b,0)/durations.length/60000*10)/10 : 0, byType, audit: calls, details: tickets });
});
app.listen(3333, '0.0.0.0', () => console.log('nassauTickets API em http://localhost:3333'));
