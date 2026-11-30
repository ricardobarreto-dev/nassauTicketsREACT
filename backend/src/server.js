import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data.json');
const PORT = Number(process.env.PORT || 3333);
const OPEN_MINUTE = 7 * 60;
const CLOSE_MINUTE = 17 * 60;
const TYPES = ['SP', 'SE', 'SG'];
const labels = { SP: 'Prioritária', SE: 'Retirada de exames', SG: 'Geral' };
const sessions = new Map();

function emptyState() { return { tickets: [], audit: [], counters: { date: '', SP: 0, SE: 0, SG: 0 }, rotation: 0, nextId: 1, auditId: 1 }; }
function loadState() { try { return { ...emptyState(), ...JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) }; } catch { return emptyState(); } }
let state = loadState();
function saveState() { fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2)); }
function dateKey(value = new Date()) { return value.toISOString().slice(0, 10); }
function dateCode(value = new Date()) { return dateKey(value).slice(2).replaceAll('-', ''); }
function minutesOfDay(value = new Date()) { return value.getHours() * 60 + value.getMinutes(); }
function withinHours(value = new Date()) { const minute = minutesOfDay(value); return minute >= OPEN_MINUTE && minute < CLOSE_MINUTE; }
function ensureCounterDate() { const today = dateKey(); if (state.counters.date !== today) state.counters = { date: today, SP: 0, SE: 0, SG: 0 }; }
function userFrom(req) { const token = req.headers.authorization?.replace(/^Bearer\s+/i, ''); return token ? sessions.get(token) : null; }
function requireAuth(req, res, next) { const user = userFrom(req); if (!user) return res.status(401).json({ message: 'Faça login para continuar.' }); req.user = user; next(); }
function requireManager(req, res, next) { if (req.user?.role !== 'GESTOR') return res.status(403).json({ message: 'Acesso exclusivo do gestor.' }); next(); }
function audit(ticket, action, user) { const event = { id: state.auditId++, ticketId: ticket.id, ticket: ticket.number, action, attendant: user.name, username: user.username, counter: ticket.counter || 'Guichê 01', at: new Date().toISOString() }; state.audit.push(event); return event; }
function issueTicket(type) { ensureCounterDate(); state.counters[type] += 1; return `${dateCode()}-${type}${String(state.counters[type]).padStart(3, '0')}`; }
function nextWaiting() { const waiting = state.tickets.filter(t => t.status === 'AGUARDANDO'); if (!waiting.length) return null; for (let offset = 0; offset < TYPES.length; offset += 1) { const type = TYPES[(state.rotation + offset) % TYPES.length]; const ticket = waiting.find(item => item.type === type); if (ticket) { state.rotation = (TYPES.indexOf(type) + 1) % TYPES.length; return ticket; } } return waiting[0]; }
function closePending() { const pending = state.tickets.filter(t => ['AGUARDANDO', 'CHAMADA', 'CHAMADA_NOVAMENTE'].includes(t.status)); pending.forEach(ticket => { ticket.status = 'DESCARTADA_FECHAMENTO'; ticket.closedAt = new Date().toISOString(); }); if (pending.length) saveState(); }
function checkOpen(res) { if (!withinHours()) { closePending(); res.status(400).json({ message: 'O expediente funciona das 07:00 às 17:00.' }); return false; } return true; }
function findTicket(id) { return state.tickets.find(t => t.id === Number(id)); }
function report(from, to) {
  const start = from ? new Date(`${from}T00:00:00`) : new Date('1970-01-01');
  const end = to ? new Date(`${to}T23:59:59.999`) : new Date('2999-12-31');
  const tickets = state.tickets.filter(t => { const issued = new Date(t.issuedAt); return issued >= start && issued <= end; });
  const auditEvents = state.audit.filter(event => { const at = new Date(event.at); return at >= start && at <= end; });
  const byType = Object.fromEntries(TYPES.map(type => [type, { type, label: labels[type], emitted: tickets.filter(t => t.type === type).length, served: tickets.filter(t => t.type === type && t.status === 'ATENDIDA').length, abandoned: tickets.filter(t => ['NAO_COMPARECEU', 'DESCARTADA_FECHAMENTO'].includes(t.status) && t.type === type).length }]));
  const durations = tickets.filter(t => t.startedAt && t.finishedAt).map(t => new Date(t.finishedAt) - new Date(t.startedAt));
  return { period: { from: from || null, to: to || null }, emitted: tickets.length, served: tickets.filter(t => t.status === 'ATENDIDA').length, abandoned: tickets.filter(t => t.status === 'NAO_COMPARECEU').length, discarded: tickets.filter(t => t.status === 'DESCARTADA_FECHAMENTO').length, averageMinutes: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length / 60000 * 10) / 10 : 0, byType, details: tickets, audit: auditEvents };
}

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());
app.get('/api/health', (_, res) => res.json({ ok: true, service: 'nassauTickets', hours: '07:00-17:00' }));
app.post('/api/auth/login', (req, res) => { const username = String(req.body.username || '').trim(); const password = String(req.body.password || ''); if (username === 'admin' && password === 'nassau2026') { const user = { name: 'Gestor / Atendente 01', username, role: 'GESTOR', counter: 'Guichê 01' }; const token = crypto.randomBytes(24).toString('hex'); sessions.set(token, user); return res.json({ token, user }); } res.status(401).json({ message: 'Usuário ou senha inválidos.' }); });
app.post('/api/auth/logout', requireAuth, (req, res) => { const token = req.headers.authorization?.replace(/^Bearer\s+/i, ''); sessions.delete(token); res.status(204).end(); });
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: req.user }));
app.post('/api/tickets', (req, res) => { if (!checkOpen(res)) return; const type = String(req.body.type || '').toUpperCase(); if (!TYPES.includes(type)) return res.status(400).json({ message: 'Tipo de senha inválido.' }); const ticket = { id: state.nextId++, number: issueTicket(type), type, label: labels[type], status: 'AGUARDANDO', issuedAt: new Date().toISOString(), firstCalledAt: null, secondCalledAt: null, startedAt: null, finishedAt: null, attempts: 0, counter: null, attendant: null }; state.tickets.push(ticket); saveState(); res.status(201).json(ticket); });
app.get('/api/tickets', requireAuth, (_, res) => res.json(state.tickets));
app.get('/api/panel', (_, res) => { const calls = state.audit.filter(e => ['PRIMEIRA_CHAMADA', 'CHAMADA_NOVAMENTE'].includes(e.action)); res.json({ current: calls.at(-1) || null, lastFive: calls.slice(-5).reverse(), waiting: state.tickets.filter(t => t.status === 'AGUARDANDO').length, open: withinHours() }); });
app.post('/api/attendant/next', requireAuth, (req, res) => { if (!checkOpen(res)) return; const ticket = nextWaiting(); if (!ticket) return res.status(404).json({ message: 'Não há senhas aguardando.' }); const counter = String(req.body.counter || req.user.counter || 'Guichê 01'); ticket.status = 'CHAMADA'; ticket.attempts += 1; ticket.counter = counter; ticket.attendant = req.user.name; const called = new Date().toISOString(); ticket.calledAt = called; if (!ticket.firstCalledAt) ticket.firstCalledAt = called; audit(ticket, 'PRIMEIRA_CHAMADA', req.user); saveState(); res.json(ticket); });
app.post('/api/attendant/:id/start', requireAuth, (req, res) => { const ticket = findTicket(req.params.id); if (!ticket || !['CHAMADA', 'CHAMADA_NOVAMENTE'].includes(ticket.status)) return res.status(400).json({ message: 'Senha não pode iniciar atendimento.' }); ticket.status = 'EM_ATENDIMENTO'; ticket.startedAt = new Date().toISOString(); ticket.attendant = req.user.name; audit(ticket, 'INICIO_ATENDIMENTO', req.user); saveState(); res.json(ticket); });
app.post('/api/attendant/:id/finish', requireAuth, (req, res) => { const ticket = findTicket(req.params.id); if (!ticket || ticket.status !== 'EM_ATENDIMENTO') return res.status(400).json({ message: 'Senha não está em atendimento.' }); ticket.status = 'ATENDIDA'; ticket.finishedAt = new Date().toISOString(); audit(ticket, 'FINALIZACAO', req.user); saveState(); res.json(ticket); });
app.post('/api/attendant/:id/retry', requireAuth, (req, res) => { const ticket = findTicket(req.params.id); if (!ticket || !['CHAMADA', 'CHAMADA_NOVAMENTE'].includes(ticket.status)) return res.status(400).json({ message: 'Senha não pode ser chamada novamente.' }); if (ticket.attempts >= 2) { ticket.status = 'NAO_COMPARECEU'; ticket.secondCalledAt ||= ticket.calledAt; audit(ticket, 'NAO_COMPARECEU', req.user); saveState(); return res.json(ticket); } ticket.status = 'CHAMADA_NOVAMENTE'; ticket.attempts += 1; ticket.secondCalledAt = new Date().toISOString(); ticket.calledAt = ticket.secondCalledAt; audit(ticket, 'CHAMADA_NOVAMENTE', req.user); saveState(); res.json(ticket); });
app.post('/api/attendant/:id/absent', requireAuth, (req, res) => { const ticket = findTicket(req.params.id); if (!ticket || ticket.attempts < 2 || !['CHAMADA', 'CHAMADA_NOVAMENTE'].includes(ticket.status)) return res.status(400).json({ message: 'A senha precisa ter duas chamadas antes de ser marcada como não compareceu.' }); ticket.status = 'NAO_COMPARECEU'; audit(ticket, 'NAO_COMPARECEU', req.user); saveState(); res.json(ticket); });
app.get('/api/reports/summary', requireAuth, requireManager, (req, res) => res.json(report(req.query.from, req.query.to)));
app.get('/api/reports/daily', requireAuth, requireManager, (req, res) => { const day = req.query.date || dateKey(); res.json(report(day, day)); });
app.get('/api/reports/monthly', requireAuth, requireManager, (req, res) => { const month = /^\d{4}-\d{2}$/.test(req.query.month || '') ? req.query.month : dateKey().slice(0, 7); res.json(report(`${month}-01`, `${month}-31`)); });
app.get('/api/reports/audit', requireAuth, requireManager, (req, res) => res.json({ audit: report(req.query.from, req.query.to).audit }));
app.listen(PORT, '0.0.0.0', () => console.log(`nassauTickets API em http://localhost:${PORT}`));
