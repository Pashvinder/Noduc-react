/*
 * Vite and Vitest configuration for React application, local /api/groq proxy, and jsdom tests.
 * Course concept: Build tooling, dev/preview server proxy, unit/UI testing setup.
 */
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { handleGroqRequest } from './server/groqProxy.js';

function groqProxyPlugin() {
  function attachProxy(middlewares, mode) {
    middlewares.use((req, res, next) => {
      const pathname = (req.url || '').split('?')[0];
      if (pathname !== '/api/groq') {
        next();
        return;
      }
      const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
      Promise.resolve(handleGroqRequest(req, res, env)).catch(() => {
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Unexpected error calling Groq proxy.' }));
        }
      });
    });
  }

  return {
    name: 'groq-proxy-middleware',
    configureServer(server) {
      attachProxy(server.middlewares, server.config.mode);
    },
    configurePreviewServer(server) {
      attachProxy(server.middlewares, server.config?.mode || 'production');
    },
  };
}

export default defineConfig({
  plugins: [react(), groqProxyPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
    env: {
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: '',
      GROQ_API_KEY: '',
    },
  },
});
