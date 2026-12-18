import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 4119, strictPort: true, host: true },
  preview: { port: 4119, strictPort: true, host: true },
});
