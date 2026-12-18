import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 4117, strictPort: true, host: true },
  preview: { port: 4117, strictPort: true, host: true },
});
