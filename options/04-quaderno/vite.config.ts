import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [vue()],
  server: { port: 4104, strictPort: true, host: true },
  preview: { port: 4104, strictPort: true, host: true },
});
