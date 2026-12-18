import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: { port: 4102, strictPort: true, host: true },
  preview: { port: 4102, strictPort: true, host: true },
});
