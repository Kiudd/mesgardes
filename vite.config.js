import { defineConfig, loadEnv } from 'vite';
import login from './api/login.js';
import session from './api/session.js';
import logout from './api/logout.js';

const handlers = new Map([
  ['/api/login', login],
  ['/api/session', session],
  ['/api/logout', logout],
]);

function localAuthApi() {
  return {
    name: 'local-auth-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url || '').split('?')[0];
        const handler = handlers.get(path);
        if (!handler) return next();
        try {
          await handler(req, res);
        } catch {
          res.statusCode = 500;
          res.end('Erreur serveur.');
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (key.startsWith('AUTH_') && !process.env[key]) process.env[key] = value;
  }
  return { plugins: [localAuthApi()] };
});
