import { configReady, createSession, readJson, sendJson, sessionCookie, verifyCredentials } from '../lib/auth.js';

export default async function login(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Méthode non autorisée.' }, { Allow: 'POST' });
  if (!configReady()) return sendJson(res, 503, { error: 'La connexion n’est pas encore configurée.' });
  try {
    const { username, password, remember } = await readJson(req);
    if (!verifyCredentials(username, password)) return sendJson(res, 401, { error: 'Nom d’utilisateur ou mot de passe incorrect.' });
    const session = createSession(Boolean(remember));
    return sendJson(res, 200, { authenticated: true }, { 'Set-Cookie': sessionCookie(session.token, session.maxAge) });
  } catch {
    return sendJson(res, 400, { error: 'Requête invalide.' });
  }
}
