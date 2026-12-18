import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 4111, strictPort: true, host: true },
  preview: { port: 4111, strictPort: true, host: true },
});
