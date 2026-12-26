import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: 'apps/leader',
  publicDir: path.resolve('public'),
  base: '/leader/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: path.resolve('dist/leader'),
    emptyOutDir: true,
    rollupOptions: {
      input: 'index.html'
    }
  }
});
