import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/400-italic.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/opendyslexic/400.css';
import '@fontsource/opendyslexic/700.css';
import '@fontsource-variable/jetbrains-mono';
import 'katex/dist/katex.min.css';
import { mount } from 'svelte';
import App from './App.svelte';
import './styles/global.css';

const app = mount(App, { target: document.getElementById('app')! });

// Copy-to-clipboard for every rendered code block (delegated).
document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const button = target?.closest<HTMLButtonElement>('[data-copy-code]');
  if (!button) return;
  const card = button.closest('.f-code');
  const code = card?.querySelector('code')?.textContent ?? '';
  navigator.clipboard?.writeText(code).then(() => {
    const label = button.querySelector('span');
    button.classList.add('is-copied');
    if (label) label.textContent = 'Copiato!';
    window.setTimeout(() => {
      button.classList.remove('is-copied');
      if (label) label.textContent = 'Copia';
    }, 1600);
  });
});

export default app;
