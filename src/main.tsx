import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/selawik/latin-400.css';
import '@fontsource/selawik/latin-600.css';
import '@fontsource/selawik/latin-700.css';
import './styles/theme.css';
import './styles/app.css';
import { App } from './App';
import { ErrorBoundary } from './ErrorBoundary';
import { I18nProvider } from './i18n';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </I18nProvider>
  </StrictMode>,
);
