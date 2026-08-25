import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    pool: 'threads',
    globals: true,
    environment: 'happy-dom',
    setupFiles: './src/tests/setup.ts',
    coverage: {
      provider: 'v8', 
      reporter: ['text', 'html'],
      exclude: ['node_modules/', 'src/tests/'],
    },
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});