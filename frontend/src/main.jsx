import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API = 'http://localhost:3333/api';
const labels = { SP: 'Prioritária', SE: 'Retirada de exames', SG: 'Geral' };

async function request(path, options = {}) {
  const response = await fetch(API + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Erro de comunicação com o servidor.');
  return data;
}

function App() {
  const [tab, setTab] = useState('totem');
  const [panel, setPanel] = useState({ current: null, lastFive: [], waiting: 0 });
  const [active, setActive] = useState(null);
  const [message, setMessage] = useState('');
  const [summary, setSummary] = useState(null);

  const refresh = () => request('/panel').then(setPanel).catch(e => setMessage(e.message));
  useEffect(() => { refresh(); const timer = setInterval(refresh, 3000); return () => clearInterval(timer); }, []);

  async function issue(type) {
    try { const ticket = await request('/tickets', { method: 'POST', body: JSON.stringify({ type }) }); setMessage(`Senha emitida: ${ticket.number}`); setTab('panel'); refresh(); }
    catch (e) { setMessage(e.message); }
  }
  async function next() {
    try { const ticket = await request('/attendant/next', { method: 'POST', body: JSON.stringify({ attendant: 'Atendente 01', counter: 'Guichê 01' }) }); setActive(ticket); setMessage(`Chamando ${ticket.number}`); speak(ticket); refresh(); }
    catch (e) { setMessage(e.message); }
  }
  async function action(name) {
    if (!active) return;
    try { const updated = await request(`/attendant/${active.id}/${name}`, { method: 'POST', body: JSON.stringify({ attendant: 'Atendente 01' }) }); setActive(updated); setMessage(`Status: ${updated.status}`); refresh(); }
    catch (e) { setMessage(e.message); }
  }
  async function loadReport() { try { setSummary(await request('/reports/summary')); } catch (e) { setMessage(e.message); } }
  return <div className="app">
    <header><div><span className="eyebrow">LABORATÓRIO DE ANÁLISES CLÍNICAS</span><h1>nassau<span>Tickets</span></h1></div><nav>{[['totem','Totem'],['panel','Painel'],['attendant','Atendente'],['report','Relatórios']].map(([key, text]) => <button className={tab === key ? 'active' : ''} onClick={() => { setTab(key); if (key === 'report') loadReport(); }} key={key}>{text}</button>)}</nav></header>
    {message && <div className="toast" role="status">{message}<button onClick={() => setMessage('')}>×</button></div>}
    <main>
      {tab === 'totem' && <section className="hero"><div><span className="eyebrow">BEM-VINDO</span><h2>Emita sua senha<br /><em>sem complicação.</em></h2><p>Escolha o tipo de atendimento. Aguarde a chamada no painel.</p></div><div className="ticket-grid">{Object.entries(labels).map(([type, label]) => <button className={`ticket ${type.toLowerCase()}`} onClick={() => issue(type)} key={type}><strong>{type}</strong><span>{label}</span><small>Emitir senha →</small></button>)}</div></section>}
      {tab === 'panel' && <section><div className="section-heading"><div><span className="eyebrow">ACOMPANHE A CHAMADA</span><h2>Painel de atendimento</h2></div><div className="waiting"><strong>{panel.waiting}</strong><span>aguardando</span></div></div><div className="current">{panel.current ? <><span>Senha chamada</span><strong>{panel.current.ticket}</strong><p>{panel.current.counter || 'Guichê 01'} · dirija-se ao guichê</p></> : <><span>Próxima chamada</span><strong>— — —</strong><p>Por favor, aguarde.</p></>}</div><h3>Últimas chamadas</h3><div className="history">{panel.lastFive.map(call => <div key={call.id}><strong>{call.ticket}</strong><span>{call.counter || 'Guichê 01'}</span></div>)}{!panel.lastFive.length && <p>Nenhuma chamada registrada hoje.</p>}</div></section>}
      {tab === 'attendant' && <section><div className="section-heading"><div><span className="eyebrow">ÁREA RESTRITA</span><h2>Operação do guichê</h2></div><button className="primary" onClick={next}>Chamar próxima senha</button></div><div className="operator"><div className="active-ticket"><span>Senha em operação</span><strong>{active?.number || '— — —'}</strong><small>{active ? labels[active.type] : 'Nenhuma senha selecionada'}</small></div><div className="actions"><button onClick={() => action('retry')} disabled={!active}>Chamar novamente</button><button onClick={() => action('start')} disabled={!active}>Iniciar atendimento</button><button className="primary" onClick={() => action('finish')} disabled={!active}>Finalizar atendimento</button></div></div></section>}
      {tab === 'report' && <section><div className="section-heading"><div><span className="eyebrow">GESTÃO</span><h2>Relatório do dia</h2></div><button onClick={loadReport}>Atualizar</button></div>{summary && <><div className="metrics"><div><strong>{summary.emitted}</strong><span>Emitidas</span></div><div><strong>{summary.served}</strong><span>Atendidas</span></div><div><strong>{summary.abandoned}</strong><span>Não compareceram</span></div><div><strong>{summary.averageMinutes} min</strong><span>Tempo médio</span></div></div><div className="table-wrap"><table><thead><tr><th>Senha</th><th>Tipo</th><th>Status</th><th>Emissão</th><th>Guichê</th></tr></thead><tbody>{summary.details.map(t => <tr key={t.id}><td><strong>{t.number}</strong></td><td>{labels[t.type]}</td><td>{t.status}</td><td>{new Date(t.issuedAt).toLocaleTimeString('pt-BR')}</td><td>{t.counter || '—'}</td></tr>)}</tbody></table></div></>}</section>}
    </main><footer>nassauTickets · atendimento organizado, humano e eficiente</footer>
  </div>;
}
function speak(ticket) { if ('speechSynthesis' in window) window.speechSynthesis.speak(new SpeechSynthesisUtterance(`Senha ${ticket.type}, ${ticket.number}, dirigir-se ao ${ticket.counter || 'guichê um'}`)); }
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
