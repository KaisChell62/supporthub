# SupportHub

Mini-helpdesk qui **centralise les demandes d'assistance informatique** d'une entreprise.
Avant, les demandes étaient éparpillées sur plusieurs outils. Avec SupportHub, tout est au même endroit.

Projet réalisé pour le titre professionnel **Concepteur Développeur d'Applications** (CDA).

![Tests](https://github.com/KaisChell62/supporthub/actions/workflows/ci.yml/badge.svg)

---

## Fonctionnalités

| Rôle | Ce qu'il peut faire |
|---|---|
| **Employé** | Créer un compte, créer un ticket, voir **ses** tickets, écrire des messages |
| **Technicien** | Voir **tous** les tickets, écrire des messages, **fermer ou rouvrir** un ticket |

1. Inscription, connexion, déconnexion
2. Création d'un ticket (titre + description)
3. Liste des tickets avec filtre **Tous / Ouverts / Fermés**
4. Messages sous un ticket
5. Fermeture et réouverture d'un ticket (technicien)

---

## Technologies

| Partie | Outils |
|---|---|
| Front | React (JavaScript), Vite, React Router, CSS |
| Back | Node.js, Express |
| Base de données | PostgreSQL (SQL, librairie `pg`) |
| Sécurité | bcrypt, JWT, helmet, express-rate-limit, CORS |
| Tests | Jest, Supertest |
| DevOps | Git, GitHub, Docker, docker-compose, GitHub Actions |

---

## Architecture

```mermaid
flowchart LR
  U[Navigateur] -->|pages React| F[Front React<br/>port 5173]
  F -->|API REST + JWT| A[API Express<br/>port 3000]
  A -->|requêtes SQL paramétrées| D[(PostgreSQL<br/>port 5432)]
```

L'application est découpée en **3 couches** : l'interface (front), la logique métier (API) et les données (base).
Chaque couche tourne dans son propre conteneur Docker.

---

## Base de données

```mermaid
erDiagram
  users ||--o{ tickets : "crée"
  users ||--o{ messages : "écrit"
  tickets ||--o{ messages : "contient"

  users {
    int id PK
    varchar full_name
    varchar email UK
    varchar password_hash
    varchar role "employee ou technician"
    timestamptz created_at
  }
  tickets {
    int id PK
    varchar title "100 caractères max"
    text description
    varchar status "ouvert ou ferme"
    int user_id FK
    timestamptz created_at
  }
  messages {
    int id PK
    text content
    int ticket_id FK
    int user_id FK
    timestamptz created_at
  }
```

- **1-N** : un utilisateur crée plusieurs tickets ; un ticket contient plusieurs messages.
- **N-N** : entre `users` et `tickets`, à travers la table `messages`.
- Contraintes : clés étrangères `ON DELETE CASCADE`, `CHECK` sur `role` et `status`, `NOT NULL`, email `UNIQUE`.

---

## API REST

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| POST | `/api/auth/register` | tous | Créer un compte employé |
| POST | `/api/auth/login` | tous | Se connecter (renvoie un JWT) |
| GET | `/api/tickets?status=` | connecté | Employé : ses tickets / Technicien : tous |
| POST | `/api/tickets` | employé | Créer un ticket |
| GET | `/api/tickets/:id` | connecté | Détail du ticket et messages |
| POST | `/api/tickets/:id/messages` | connecté | Ajouter un message |
| PATCH | `/api/tickets/:id/status` | technicien | Fermer ou rouvrir |

---

## Sécurité

- Mot de passe de **12 caractères minimum** (majuscule, minuscule, chiffre, caractère spécial), recommandation CNIL / ANSSI
- Mot de passe **haché avec bcrypt**
- **JWT** valable 2 heures, envoyé dans l'en-tête `Authorization: Bearer`
- **Requêtes SQL paramétrées** (`$1`, `$2`) contre l'injection SQL
- **Validation de toutes les entrées** côté serveur
- **Contrôle du rôle côté serveur** (403 si l'action est interdite)
- **5 tentatives de connexion échouées maximum par 15 minutes**
- Message d'erreur volontairement vague : « Email ou mot de passe incorrect »
- `helmet` (en-têtes de sécurité), CORS limité au front, secrets dans `.env`

## Accessibilité et RGPD

- Contraste d'au moins **4,5:1** (RGAA), thème clair et thème sombre
- Statut toujours affiché avec **couleur + icône + texte** (lisible par les daltoniens)
- Libellé visible au-dessus de chaque champ, focus visible au clavier, zones cliquables de 44 px
- Police Inter hébergée avec l'application (aucune donnée envoyée à un service externe)
- Case **« J'accepte la politique de confidentialité »** obligatoire, page Mentions légales / RGPD

---

## Lancer le projet

**Prérequis :** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows ou macOS) et Git.

```bash
git clone https://github.com/KaisChell62/supporthub.git
cd supporthub
cp .env.example .env
docker compose up --build
```

Ouvrir ensuite **http://localhost:5173**.

### Comptes de test

| Rôle | Email | Mot de passe |
|---|---|---|
| Technicien | karim.b@supporthub.fr | Support2027! |
| Employée | marie.dupont@supporthub.fr | Support2027! |

### Lancer les tests

```bash
docker compose up -d db
cd server
npm install
npm test
```

Les tests sont aussi lancés **automatiquement par GitHub Actions** à chaque `push`.

---

## Structure du projet

```
supporthub/
├── server/                  API Express
│   ├── server.js            démarrage, middlewares, routes
│   ├── db.js                connexion à PostgreSQL
│   ├── schema.sql           tables + données de test
│   ├── routes/auth.js       inscription, connexion
│   ├── routes/tickets.js    tickets et messages
│   ├── middleware/checkAuth.js  vérification du JWT et du rôle
│   └── tests/tickets.test.js    tests unitaires et de sécurité
├── client/src/              Front React
│   ├── main.jsx             point d'entrée
│   ├── App.jsx              routes, en-tête, pied de page, thème
│   ├── pages/               Auth, TicketList, NewTicket, TicketDetail, Legal
│   └── style.css            charte graphique, thèmes, responsive
├── docker-compose.yml       PostgreSQL + API + front
└── .github/workflows/ci.yml intégration continue
```

## Évolutions futures

- Notifications par email quand un ticket reçoit une réponse
- Priorité et catégorie des tickets
- Pièces jointes (captures d'écran)
- Mise à jour en temps réel des messages
- Suppression du compte depuis l'interface (droit à l'effacement)
