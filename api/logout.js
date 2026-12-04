import { clearedSessionCookie, sendJson } from '../lib/auth.js';

export default function logout(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Méthode non autorisée.' }, { Allow: 'POST' });
  return sendJson(res, 200, { authenticated: false }, { 'Set-Cookie': clearedSessionCookie() });
}
