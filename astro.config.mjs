import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
  output: 'server', // pages are made at each visit, so saved changes show at once
  adapter: node({ mode: 'standalone' }),
  devToolbar: { enabled: false },
});
