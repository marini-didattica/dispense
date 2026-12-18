import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 4118, strictPort: true, host: true },
  preview: { port: 4118, strictPort: true, host: true },
});
