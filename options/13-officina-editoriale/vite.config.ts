import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 4113, strictPort: true, host: true },
  preview: { port: 4113, strictPort: true, host: true },
});
