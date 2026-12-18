import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'http://localhost:4101',
  server: { host: true, port: 4101 },
  devToolbar: { enabled: false },
});
