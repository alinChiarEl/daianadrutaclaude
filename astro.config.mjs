import { defineConfig } from 'astro/config';

// On GitHub Pages the website lives in a folder named after the repository.
// Remove "base" and change "site" when it gets its own domain.
const online = process.env.GITHUB_ACTIONS === 'true';

export default defineConfig({
  site: 'https://alinchiarel.github.io',
  base: online ? '/daianadrutaclaude' : '/',
  devToolbar: { enabled: false },
});
