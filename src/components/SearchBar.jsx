import React from 'react';

export default function SearchBar() {
  return (
    <div className="search">
      <span className="mag">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M20 20l-4-4" /></svg>
      </span>
      <input id="q" placeholder="Rechercher un enfant ou une adresse…" aria-label="Rechercher un enfant ou une adresse" />
    </div>
  );
}
