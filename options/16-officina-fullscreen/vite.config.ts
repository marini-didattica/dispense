import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 4116, strictPort: true, host: true },
  preview: { port: 4116, strictPort: true, host: true },
});
