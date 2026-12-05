/*
 * Vite and Vitest configuration for React application and jsdom test environment.
 * Course concept: Build tooling, unit/UI testing setup.
 */
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
