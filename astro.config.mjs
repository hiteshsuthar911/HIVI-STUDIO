// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Set this to your production domain on Render / custom domain
  site: 'https://hivistudio.onrender.com',
  base: '/',
  output: 'server',
  adapter: node({
    mode: 'standalone',
  }),
  build: {
    // Emit clean directory URLs (/services/, /work/ai-wave/, etc.)
    format: 'directory',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
