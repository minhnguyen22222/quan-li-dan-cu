import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: 'apps/public',
  publicDir: path.resolve('public'),
  base: '/public/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: path.resolve('dist/public'),
    emptyOutDir: true,
    rollupOptions: {
      input: 'index.html'
    }
  }
});
