import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/atkinson-hyperlegible-next/index.css';
import './styles.css';
import App from './App';
import { loadInitialTown } from './engine/history';
import { completeSignInFromUrl } from './engine/oauth';

// Handle the OAuth callback before React mounts so StrictMode cannot exchange the code twice.
const callbackParams = new URLSearchParams(window.location.search);
const signInPending = callbackParams.has('code') || callbackParams.has('error');
const signInOutcome = completeSignInFromUrl();
const initialTown = loadInitialTown();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initialTown={initialTown} signInOutcome={signInOutcome} signInPending={signInPending} />
  </StrictMode>,
);
