import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router';
import Auth from './pages/Auth';
import TicketList from './pages/TicketList';
import NewTicket from './pages/NewTicket';
import TicketDetail from './pages/TicketDetail';
import Legal from './pages/Legal';

const ROLE_LABELS = { employee: 'Employé', technician: 'Technicien' };

export default function App() {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('session')));
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  function handleLogin(data) {
    localStorage.setItem('session', JSON.stringify(data));
    setSession(data);
    navigate('/tickets');
  }

  function handleLogout() {
    localStorage.removeItem('session');
    setSession(null);
    navigate('/connexion');
  }

  function privatePage(page) {
    return session ? page : <Navigate to="/connexion" replace />;
  }

  function publicPage(page) {
    return session ? <Navigate to="/tickets" replace /> : page;
  }

  return (
    <>
      <header className="header">
        <Link to="/" className="logo">
          <span className="logo-mark" aria-hidden="true">S</span>SupportHub
        </Link>
        {session && (
          <>
            <button
              className="menu-button"
              aria-label="Menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              ☰
            </button>
            <nav className={isMenuOpen ? 'nav nav-open' : 'nav'} onClick={() => setIsMenuOpen(false)}>
              <NavLink to="/tickets">Tickets</NavLink>
              {session.user.role === 'employee' && <NavLink to="/nouveau-ticket">Nouveau ticket</NavLink>}
              <button
                className="theme-button"
                aria-label={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'}
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              >
                ☾
              </button>
              <span className="user-name">
                {session.user.fullName} · {ROLE_LABELS[session.user.role]}
              </span>
              <button className="link-button" onClick={handleLogout}>Déconnexion</button>
            </nav>
          </>
        )}
      </header>

      <main className="main">
        <Routes>
          <Route path="/connexion" element={publicPage(<Auth key="login" mode="login" onLogin={handleLogin} />)} />
          <Route path="/inscription" element={publicPage(<Auth key="register" mode="register" onLogin={handleLogin} />)} />
          <Route path="/tickets" element={privatePage(<TicketList session={session} onLogout={handleLogout} />)} />
          <Route path="/tickets/:id" element={privatePage(<TicketDetail session={session} onLogout={handleLogout} />)} />
          <Route path="/nouveau-ticket" element={privatePage(<NewTicket session={session} onLogout={handleLogout} />)} />
          <Route path="/mentions-legales" element={<Legal />} />
          <Route path="*" element={<Navigate to={session ? '/tickets' : '/connexion'} replace />} />
        </Routes>
      </main>

      <footer className="footer">
        © 2027 SupportHub · <Link to="/mentions-legales">Mentions légales</Link> ·{' '}
        <Link to="/mentions-legales">Données personnelles (RGPD)</Link>
      </footer>
    </>
  );
}
