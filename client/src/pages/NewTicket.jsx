import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

export default function NewTicket({ session, onLogout }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim() || !description.trim()) {
      return setError('Le titre et la description sont obligatoires.');
    }

    const response = await fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
      body: JSON.stringify({ title, description }),
    });
    if (response.status === 401) return onLogout();
    if (!response.ok) return setError((await response.json()).error);
    navigate('/tickets');
  }

  return (
    <section className="page page-narrow">
      <Link to="/tickets" className="back-link">← Retour aux tickets</Link>
      <h1>Nouveau ticket</h1>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="title">Titre du problème</label>
          <input
            id="title"
            value={title}
            maxLength={100}
            placeholder="Ex. : Imprimante en panne"
            onChange={(event) => setTitle(event.target.value)}
          />
          <p className="help">100 caractères maximum</p>
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={6}
            value={description}
            placeholder="Décrivez le problème : depuis quand, sur quel poste, message d'erreur…"
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        {error && <p className="error" role="alert">⚠ {error}</p>}

        <div className="form-actions">
          <Link to="/tickets" className="button button-secondary">Annuler</Link>
          <button type="submit" className="button">Envoyer le ticket</button>
        </div>
      </form>
    </section>
  );
}
