import mdx from '@mdx-js/rollup';
import { docsContent } from './scripts/docs-content.mjs';
import { rehypeHighlightCode } from './scripts/highlight-code.mjs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type UserConfig } from 'vite';

export default defineConfig((): UserConfig => {
  const content = docsContent();
  return {
    plugins: [
      { ...mdx({ remarkPlugins: content.remarkPlugins, rehypePlugins: [rehypeHighlightCode] }), enforce: 'pre' },
      content.plugin,
      react({ include: /\.[jt]sx?$|\.mdx$/ }),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
