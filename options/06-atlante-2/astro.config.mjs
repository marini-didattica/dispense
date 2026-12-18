import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'http://localhost:4106',
  server: { host: true, port: 4106 },
  devToolbar: { enabled: false },
});
