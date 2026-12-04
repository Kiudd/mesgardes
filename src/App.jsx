import React, { useEffect } from 'react';
import LoginScreen from './components/LoginScreen.jsx';
import AppShell from './components/AppShell.jsx';

export default function App() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = '/legacy-app.js';
    script.async = false;
    document.body.appendChild(script);
    return () => script.remove();
  }, []);

  return (
    <>
      <LoginScreen />
      <AppShell />
    </>
  );
}
