import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const harnessDir = fileURLToPath(new URL('.', import.meta.url));
const projectDir = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig({
  root: harnessDir,
  plugins: [react()],
  logLevel: 'warn',
  clearScreen: false,
  server: {
    port: 5199,
    strictPort: true,
    fs: { allow: [projectDir] },
  },
});
