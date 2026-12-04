import React from 'react';
import Sidebar from './Sidebar.jsx';
import SearchBar from './SearchBar.jsx';

export default function AppShell() {
  return (
    <>
      <div className="frame">
        <div className="app">
          <Sidebar />
          <div className="content">
            <header className="top">
              <SearchBar />
              <span className="sp" />
              <button className="btn" data-act="addsess" type="button">+ Ajouter une garde</button>
            </header>
            <main id="main" />
          </div>
        </div>
      </div>
      <div className="ov" id="ov">
        <div className="modal" id="modal" />
      </div>
    </>
  );
}
