import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'http://localhost:4114',
  server: { host: true, port: 4114 },
  devToolbar: { enabled: false },
});
