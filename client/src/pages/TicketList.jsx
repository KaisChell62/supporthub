import { useEffect, useState } from 'react';
import { Link } from 'react-router';

const FILTERS = [
  { value: 'tous', label: 'Tous' },
  { value: 'ouvert', label: 'Ouverts' },
  { value: 'ferme', label: 'Fermés' },
];

export function StatusBadge({ status }) {
  return status === 'ouvert'
    ? <span className="badge badge-open"><span aria-hidden="true">●</span> Ouvert</span>
    : <span className="badge badge-closed"><span aria-hidden="true">✓</span> Fermé</span>;
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('fr-FR');
}

export default function TicketList({ session, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('tous');
  const isTechnician = session.user.role === 'technician';

  useEffect(() => {
    async function loadTickets() {
      const response = await fetch('/api/tickets', {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (response.status === 401) return onLogout();
      setTickets(await response.json());
    }
    loadTickets();
  }, [session.token]);

  function countTickets(value) {
    return value === 'tous' ? tickets.length : tickets.filter((ticket) => ticket.status === value).length;
  }

  const visibleTickets = tickets.filter((ticket) => filter === 'tous' || ticket.status === filter);

  return (
    <section className="page">
      <div className="page-header">
        <h1>{isTechnician ? 'Tous les tickets' : 'Mes tickets'}</h1>
        {!isTechnician && <Link to="/nouveau-ticket" className="button">+ Nouveau ticket</Link>}
      </div>

      <div className="filters" role="group" aria-label="Filtrer par statut">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            className={filter === item.value ? 'pill pill-active' : 'pill'}
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
          >
            {item.label} ({countTickets(item.value)})
          </button>
        ))}
      </div>

      {visibleTickets.length === 0 && <p className="empty">Aucun ticket à afficher.</p>}

      <ul className="ticket-list">
        {visibleTickets.map((ticket) => (
          <li key={ticket.id}>
            <Link to={`/tickets/${ticket.id}`} className="card ticket-card">
              <span className="ticket-id">#{ticket.id}</span>
              <div className="ticket-info">
                <h2>{ticket.title}</h2>
                <p className="meta">
                  Créé le {formatDate(ticket.created_at)}
                  {isTechnician && ` par ${ticket.author}`} · <span aria-hidden="true">💬</span>{' '}
                  {ticket.message_count} message{ticket.message_count > 1 ? 's' : ''}
                </p>
              </div>
              <StatusBadge status={ticket.status} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
