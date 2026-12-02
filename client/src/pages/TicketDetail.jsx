import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { StatusBadge, formatDate } from './TicketList';

const ROLE_LABELS = { employee: 'Employé', technician: 'Technicien' };

function formatDateTime(date) {
  return new Date(date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
}

export default function TicketDetail({ session, onLogout }) {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [reply, setReply] = useState('');
  const isTechnician = session.user.role === 'technician';

  async function sendRequest(method, path = '', body) {
    const response = await fetch(`/api/tickets/${id}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
      body: body && JSON.stringify(body),
    });
    if (response.status === 401) onLogout();
    return response;
  }

  async function loadTicket() {
    const response = await sendRequest('GET');
    if (response.status === 404) return setNotFound(true);
    if (response.ok) setTicket(await response.json());
  }

  useEffect(() => {
    loadTicket();
  }, [id]);

  async function handleReply(event) {
    event.preventDefault();
    await sendRequest('POST', '/messages', { content: reply });
    setReply('');
    loadTicket();
  }

  async function toggleStatus() {
    await sendRequest('PATCH', '/status', { status: ticket.status === 'ouvert' ? 'ferme' : 'ouvert' });
    loadTicket();
  }

  if (notFound) return <p className="page">Ticket introuvable. <Link to="/tickets">Retour aux tickets</Link></p>;
  if (!ticket) return <p className="page">Chargement…</p>;

  return (
    <section className="page">
      <Link to="/tickets" className="back-link">← Retour aux tickets</Link>

      <div className="card ticket-header">
        <span className="ticket-id">#{ticket.id}</span>
        <div className="ticket-info">
          <h1>{ticket.title}</h1>
          <p className="meta">Ouvert par {ticket.author} le {formatDate(ticket.created_at)}</p>
          <p className="description">{ticket.description}</p>
        </div>
        <StatusBadge status={ticket.status} />
        {isTechnician && (
          <button className="button button-secondary" onClick={toggleStatus}>
            {ticket.status === 'ouvert' ? 'Fermer le ticket' : 'Rouvrir le ticket'}
          </button>
        )}
      </div>

      <h2>Échanges ({ticket.messages.length})</h2>
      <ul className="message-list">
        {ticket.messages.map((message) => (
          <li key={message.id} className={message.author_role === 'technician' ? 'card message message-tech' : 'card message'}>
            <div className="message-header">
              <strong>{message.author} · {ROLE_LABELS[message.author_role]}</strong>
              <span className="meta">{formatDateTime(message.created_at)}</span>
            </div>
            <p>{message.content}</p>
          </li>
        ))}
      </ul>

      <form className="reply-form" onSubmit={handleReply}>
        <label htmlFor="reply" className="visually-hidden">Votre réponse</label>
        <textarea
          id="reply"
          rows={3}
          value={reply}
          placeholder="Écrire une réponse…"
          onChange={(event) => setReply(event.target.value)}
        />
        <button type="submit" className="button" disabled={!reply.trim()}>Envoyer</button>
      </form>
    </section>
  );
}
