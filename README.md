# Mes gardes

Application de planning et de suivi de gardes, reconstruite en React avec Vite.

## Développement local

```sh
npm install
npm run auth:local
```

La commande `auth:local` demande le mot de passe sans l’afficher et crée `.env.local` avec son hash et un secret de session aléatoire. Ce fichier est ignoré par Git. Puis lance `npm run dev`.

## Déploiement Vercel

Dans les paramètres du projet Vercel, copie les trois valeurs de `.env.local` vers les variables d’environnement `AUTH_USERNAME`, `AUTH_PASSWORD_HASH` et `AUTH_SESSION_SECRET` de l’environnement Production, puis redéploie. Garde ces valeurs hors du dépôt. Vercel utilise `npm run build` et le dossier `dist`.

La connexion est vérifiée par les fonctions dans `api/`. Le serveur crée une session signée dans un cookie `HttpOnly`. Les données du planning restent enregistrées dans le navigateur (`localStorage`) et ne sont pas envoyées au serveur.

## Production locale

```sh
npm run build
npm run preview
```
