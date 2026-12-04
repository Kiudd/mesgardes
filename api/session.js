import { configReady, hasValidSession, sendJson } from '../lib/auth.js';

export default function session(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Méthode non autorisée.' }, { Allow: 'GET' });
  if (!configReady()) return sendJson(res, 503, { authenticated: false, error: 'La connexion n’est pas encore configurée.' });
  return sendJson(res, 200, { authenticated: hasValidSession(req) });
}
