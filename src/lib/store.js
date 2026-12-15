// Reads the website's texts, which live as files in src/data.
// The admin (Sveltia CMS) writes those files; see src/admin-config.js.
const files = import.meta.glob('../data/**/*.json', { eager: true, import: 'default' });

export const getPage = (name) => files[`../data/${name}.json`];

export const getArticles = () => Object.entries(files)
  .filter(([path]) => path.startsWith('../data/articles/'))
  .map(([path, article]) => ({ ...article, slug: path.split('/').pop().replace('.json', '') }))
  .sort((a, b) => a.order - b.order);
