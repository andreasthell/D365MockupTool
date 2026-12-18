import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base måste matcha repo-namnet för GitHub Pages (https://<user>.github.io/D365MockupTool/)
export default defineConfig({
  plugins: [react()],
  base: '/D365MockupTool/',
});
