const request = require('supertest');
const app = require('../server');
const pool = require('../db');

const PASSWORD = 'Support2027!';
const otherEmail = `test.${Date.now()}@supporthub.fr`;
let employeeToken;
let technicianToken;
let otherEmployeeToken;
let ticketId;

async function login(email) {
  const response = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  return response.body.token;
}

beforeAll(async () => {
  employeeToken = await login('marie.dupont@supporthub.fr');
  technicianToken = await login('karim.b@supporthub.fr');
  const response = await request(app)
    .post('/api/auth/register')
    .send({ fullName: 'Test Employé', email: otherEmail, password: PASSWORD, acceptPrivacy: true });
  otherEmployeeToken = response.body.token;
});

afterAll(async () => {
  await pool.query('DELETE FROM tickets WHERE id = $1', [ticketId]);
  await pool.query('DELETE FROM users WHERE email = $1', [otherEmail]);
  await pool.end();
});

describe('Tickets', () => {
  test('un employé crée un ticket', async () => {
    const response = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ title: 'Souris cassée', description: 'Le clic droit ne marche plus.' });
    expect(response.status).toBe(201);
    expect(response.body.status).toBe('ouvert');
    ticketId = response.body.id;
  });

  test('un employé ajoute un message sous son ticket', async () => {
    const response = await request(app)
      .post(`/api/tickets/${ticketId}/messages`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ content: 'Merci de votre aide.' });
    expect(response.status).toBe(201);
    expect(response.body.content).toBe('Merci de votre aide.');
  });

  test('un technicien ferme puis rouvre le ticket', async () => {
    const closed = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${technicianToken}`)
      .send({ status: 'ferme' });
    expect(closed.body.status).toBe('ferme');

    const reopened = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${technicianToken}`)
      .send({ status: 'ouvert' });
    expect(reopened.body.status).toBe('ouvert');
  });
});

describe('Sécurité', () => {
  test('sans token, la liste des tickets renvoie 401', async () => {
    const response = await request(app).get('/api/tickets');
    expect(response.status).toBe(401);
  });

  test('un employé ne peut pas fermer un ticket (403)', async () => {
    const response = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ status: 'ferme' });
    expect(response.status).toBe(403);
  });

  test("un employé ne peut pas lire le ticket d'un autre (404)", async () => {
    const response = await request(app)
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${otherEmployeeToken}`);
    expect(response.status).toBe(404);
  });

  test("une injection SQL est enregistrée comme du simple texte", async () => {
    const attack = "'; DROP TABLE users; --";
    const response = await request(app)
      .post(`/api/tickets/${ticketId}/messages`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ content: attack });
    expect(response.body.content).toBe(attack);

    const users = await pool.query('SELECT COUNT(*) FROM users');
    expect(Number(users.rows[0].count)).toBeGreaterThan(0);
  });

  test('un mot de passe trop faible est refusé (400)', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ fullName: 'Test', email: 'faible@supporthub.fr', password: 'abc', acceptPrivacy: true });
    expect(response.status).toBe(400);
  });
});
