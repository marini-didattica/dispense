import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'http://localhost:4115',
  server: { host: true, port: 4115 },
  devToolbar: { enabled: false },
});
