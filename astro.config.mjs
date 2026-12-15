// @ts-check
import mdx from '@astrojs/mdx';
import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import expressiveCode from 'astro-expressive-code';
import { defineConfig } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import rehypeDocSections from './src/utils/rehype-doc-sections.mjs';

export default defineConfig({
  // Deployed as a Cloudflare Pages project at
  // https://dispense.didattica.mattia-marini.com/
  site: 'https://dispense.didattica.mattia-marini.com',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [
    expressiveCode({
      themes: ['catppuccin-latte', 'catppuccin-mocha'],
      useDarkModeMediaQuery: false,
      themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
      styleOverrides: {
        borderRadius: '0.65rem',
        borderColor: 'var(--color-border)',
        codeFontFamily: 'var(--font-mono)',
        codeFontSize: '0.95rem',
        codeLineHeight: '1.7',
        uiFontFamily: 'var(--font-sans)',
      },
    }),
    mdx(),
    svelte(),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      // rehypeHeadingIds populates the H2 ids before the section wrapper runs;
      // Astro's built-in heading plugin still exports the headings list.
      rehypePlugins: [rehypeKatex, rehypeHeadingIds, rehypeDocSections],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
