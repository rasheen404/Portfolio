import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/anybody/standard.css';
import '@fontsource/b612/latin-400.css';
import '@fontsource/b612/latin-700.css';
import './wrapped.css';
import { Export } from './Export.jsx';
import Wrapped from './Wrapped.jsx';

const container = document.getElementById('root');
const format = new URLSearchParams(window.location.search).get('export');

if (['pdf', 'card', 'og'].includes(format)) {
  document.documentElement.classList.add('exporting');
  container.replaceChildren();
  createRoot(container).render(<Export format={format} />);
} else {
  const app = <StrictMode><Wrapped /></StrictMode>;
  if (container.hasChildNodes()) hydrateRoot(container, app);
  else createRoot(container).render(app);
}
