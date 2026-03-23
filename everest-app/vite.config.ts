import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // DŮLEŽITÉ: Zajistí, že cesty k souborům budou relativní (funguje i v podsložkách)
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});