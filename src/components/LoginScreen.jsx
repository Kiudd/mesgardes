import React from 'react';
import { useState } from 'react';

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div id="login">
      <div className="lbox">
        <img src="/app-icon.png" alt="" />
        <h1>Mes gardes</h1>
        <p className="sub">Connecte-toi pour accéder à ton espace.</p>
        <label htmlFor="l-u">Nom d’utilisateur</label>
        <input id="l-u" autoComplete="username" autoCapitalize="none" spellCheck="false" />
        <label htmlFor="l-p">Mot de passe</label>
        <div className="password-field">
          <input id="l-p" type={showPassword ? 'text' : 'password'} autoComplete="current-password" />
          <button
            className="password-toggle"
            type="button"
            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(value => !value)}
          >
            {showPassword ? 'Masquer' : 'Afficher'}
          </button>
        </div>
        <label className="lrem">
          <input type="checkbox" id="l-r" defaultChecked /> Rester connecté sur cet appareil
        </label>
        <div id="l-err" />
        <button className="btn" id="l-go" type="button">Se connecter</button>
      </div>
    </div>
  );
}
