import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/i400VibeFa26/aditpate_first-grade-literacy-vibe/',
  plugins: [react()],
  build: {
    outDir: 'docs',
  },
});
