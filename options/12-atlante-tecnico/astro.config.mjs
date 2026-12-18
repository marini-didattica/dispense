import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'http://localhost:4112',
  server: { host: true, port: 4112 },
  devToolbar: { enabled: false },
});
