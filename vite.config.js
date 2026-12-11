import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '127.0.0.1',
    watch: { usePolling: true, interval: 500, ignored: ['**/research/**','**/dist/**'] },
    fs: { deny: ['.env', '.env.*', '**/.git/**', '**/research/**'] }
  },
  preview: { host: '127.0.0.1' },
  build: { target: 'es2022' }
});
