DROP TABLE IF EXISTS messages, tickets, users;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'technician')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE tickets (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'ouvert' CHECK (status IN ('ouvert', 'ferme')),
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Données de test : mot de passe des deux comptes = Support2027!
INSERT INTO users (id, full_name, email, password_hash, role) VALUES
  (1, 'Karim B.', 'karim.b@supporthub.fr', '$2b$10$1oi.9XZMD/4ZIH8o4HkCRea24n9w15G8qBUr08I3UuVOipzOaBFnW', 'technician'),
  (2, 'Marie Dupont', 'marie.dupont@supporthub.fr', '$2b$10$1oi.9XZMD/4ZIH8o4HkCRea24n9w15G8qBUr08I3UuVOipzOaBFnW', 'employee');

INSERT INTO tickets (id, title, description, status, user_id, created_at) VALUES
  (8, 'Demande d''installation de Teams', 'J''ai besoin de Teams pour les réunions d''équipe.', 'ferme', 2, '2026-11-12 09:00'),
  (11, 'Écran qui clignote', 'Mon écran clignote plusieurs fois par minute.', 'ferme', 2, '2026-11-20 14:30'),
  (13, 'Accès VPN impossible depuis chez moi', 'Le VPN refuse la connexion depuis mon domicile.', 'ouvert', 2, '2026-11-28 08:45'),
  (14, 'Imprimante du 2e étage en panne', 'L''imprimante du 2e étage n''imprime plus rien.', 'ouvert', 2, '2026-12-02 09:10');

INSERT INTO messages (content, ticket_id, user_id, created_at) VALUES
  ('Teams est-il possible sur mon poste ?', 8, 2, '2026-11-12 09:05'),
  ('C''est installé, vous pouvez redémarrer.', 8, 1, '2026-11-12 11:00'),
  ('L''écran clignote encore ce matin.', 11, 2, '2026-11-20 14:35'),
  ('Pouvez-vous changer le câble HDMI ?', 11, 1, '2026-11-20 15:10'),
  ('Avec le nouveau câble, ça marche.', 11, 2, '2026-11-20 15:40'),
  ('Parfait, je ferme le ticket.', 11, 1, '2026-11-20 16:00'),
  ('Le VPN affiche « délai dépassé ».', 13, 2, '2026-11-28 08:50'),
  ('L''imprimante du 2e étage affiche « Erreur 52 » et n''imprime plus rien.', 14, 2, '2026-12-02 09:14'),
  ('Bonjour, avez-vous essayé de l''éteindre puis de la rallumer ?', 14, 1, '2026-12-02 10:02'),
  ('Oui, le message reste affiché.', 14, 2, '2026-12-02 10:20');

SELECT setval('users_id_seq', 2);
SELECT setval('tickets_id_seq', 14);
