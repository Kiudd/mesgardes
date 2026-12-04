import React from 'react';

function Icon({ children }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{children}</svg>;
}

export default function Sidebar() {
  return (
    <aside>
      <div className="logo">mes·gardes</div>
      <div className="lbl">Général</div>
      <button className="nav" data-view="dash" type="button">
        <Icon><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></Icon>
        Tableau de bord
      </button>
      <button className="nav" data-view="plan" type="button">
        <Icon><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Icon>
        Planning
      </button>
      <button className="nav" data-view="kids" type="button">
        <Icon><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-4 3.5-6 6.5-6s5.7 2 6.5 6" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14c2.5 0 4 1.6 4.5 5" /></Icon>
        Enfants
      </button>
      <button className="nav" data-act="logout" type="button">
        <Icon><path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 8l4 4-4 4M20 12H9" /></Icon>
        Déconnexion
      </button>
      <div className="rate">Taux horaire<b>12,31 €</b></div>
    </aside>
  );
}
