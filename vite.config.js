import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: "/First_grade_literacy_companion/",
  plugins: [react()],
  build: {
    outDir: 'docs',
  },
});
