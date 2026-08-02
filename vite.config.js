import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Tailwind v4 is wired via its Vite plugin (not the legacy PostCSS route).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Doctors/lab owners use modern evergreen browsers — skip legacy polyfill bloat.
    target: 'es2022',
  },
});
