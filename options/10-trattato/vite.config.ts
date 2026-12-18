import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 4110, strictPort: true, host: true },
  preview: { port: 4110, strictPort: true, host: true },
});
