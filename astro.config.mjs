import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import remarkEditMap from './src/lib/remark-edit-map.mjs';

export default defineConfig({
  site: 'https://ant.cat',
  integrations: [mdx()],
  markdown: {
    remarkPlugins: [remarkEditMap],
  },
});
