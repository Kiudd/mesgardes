# Mes gardes

Application de planning et de suivi de gardes, reconstruite en React avec Vite.

## Développement local

```sh
npm install
npm run auth:hash
```

La commande `auth:hash` demande un mot de passe sans l’afficher et produit une valeur `AUTH_PASSWORD_HASH`. Dans PowerShell, crée le fichier local ignoré par Git :

```powershell
Copy-Item .env.example .env.local
```

Renseigne `AUTH_PASSWORD_HASH` et `AUTH_SESSION_SECRET` dans `.env.local`. Pour créer le secret de session, lance :

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Puis lance `npm run dev`.

## Déploiement Vercel

Dans les paramètres du projet Vercel, ajoute les variables d’environnement `AUTH_USERNAME`, `AUTH_PASSWORD_HASH` et `AUTH_SESSION_SECRET`, puis redéploie. Garde ces valeurs hors du dépôt. Vercel utilise `npm run build` et le dossier `dist`.

La connexion est vérifiée par les fonctions dans `api/`. Le serveur crée une session signée dans un cookie `HttpOnly`. Les données du planning restent enregistrées dans le navigateur (`localStorage`) et ne sont pas envoyées au serveur.

## Production locale

```sh
npm run build
npm run preview
```
