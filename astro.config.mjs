import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Server-rendered so the API key stays on the server and carts work without client JS.
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  server: { port: 4321 },
});
