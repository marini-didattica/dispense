import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [svelte()],
  server: { port: 4103, strictPort: true, host: true },
  preview: { port: 4103, strictPort: true, host: true },
});
