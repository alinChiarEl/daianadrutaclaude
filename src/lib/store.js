// Reads the website's texts, which live as files in src/data.
// The admin (Sveltia CMS) writes those files; see src/admin-config.js.
import fs from 'node:fs';
import path from 'node:path';

const data = path.resolve(process.env.DATA_DIR ?? 'src/data');
const articlesDir = path.join(data, 'articles');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

export const getPage = (name) => read(path.join(data, name + '.json'));

export const getArticles = () => fs.readdirSync(articlesDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ ...read(path.join(articlesDir, f)), slug: f.slice(0, -5) }))
  .sort((a, b) => a.order - b.order);
