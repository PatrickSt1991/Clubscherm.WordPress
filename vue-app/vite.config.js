import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'url';

export default defineConfig({
  base: './',
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: '../assets/dist',
    emptyOutDir: true,
    // One stylesheet next to the script (enqueued by SCV_Assets), not CSS injected from JS.
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // WordPress loads the bundle as a classic <script>: keep every top-level
        // name inside a function scope so nothing leaks onto window (e.g. `wp`).
        format: 'iife',
        entryFileNames: 'sportlink-viewer.js',
        chunkFileNames: 'sportlink-viewer-[name].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'sportlink-viewer.css';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
  test: {
    // Pins the time zone so date/time assertions match on CI (UTC) and locally.
    setupFiles: ['tests/setup.js'],
  },
});
