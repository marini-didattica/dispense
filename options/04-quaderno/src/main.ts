import '@fontsource-variable/caveat';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/literata';
import '@fontsource-variable/literata/wght-italic.css';
import 'katex/dist/katex.min.css';
import { createApp } from 'vue';
import App from './App.vue';
import { initTheme } from './lib/theme';
import './styles/global.css';

initTheme();
createApp(App).mount('#app');

// Delegated copy button for rendered code cards.
document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const button = target?.closest<HTMLButtonElement>('[data-copy-code]');
  if (!button) return;
  const card = button.closest('.q-code');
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
