import { randomBytes, pbkdf2Sync } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const username = 'alyssa.smadjahnna';
if (!process.stdin.isTTY || !process.stdin.setRawMode) {
  console.error('Lance cette commande dans un terminal interactif pour saisir le mot de passe sans l’afficher.');
  process.exit(1);
}

process.stdout.write('Nouveau mot de passe (saisie masquée) : ');
process.stdin.setRawMode(true);
process.stdin.resume();
let password = '';

process.stdin.on('data', chunk => {
  for (const char of chunk.toString()) {
    if (char === '\u0003') {
      process.stdout.write('\n');
      process.exit(1);
    }
    if (char === '\r' || char === '\n') {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
      if (password.length < 12) {
        console.error('Choisis un mot de passe d’au moins 12 caractères.');
        process.exit(1);
      }
      const salt = randomBytes(16).toString('hex');
      const hash = pbkdf2Sync(password, Buffer.from(salt, 'hex'), 310_000, 32, 'sha256').toString('hex');
      const secret = randomBytes(32).toString('base64url');
      password = '';
      writeFileSync('.env.local', `AUTH_USERNAME=${username}\nAUTH_PASSWORD_HASH=${salt}.${hash}\nAUTH_SESSION_SECRET=${secret}\n`, { mode: 0o600 });
      console.log('Variables locales configurées dans .env.local.');
      process.exit(0);
    }
    if (char === '\u007f' || char === '\b') password = password.slice(0, -1);
    else if (char >= ' ') password += char;
  }
});
