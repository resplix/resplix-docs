import { bundledLanguages, codeToHast } from 'shiki';

const aliases = new Map([
  ['.env', 'dotenv'],
  ['env', 'dotenv'],
  ['yam', 'yaml'],
  ['cabi', 'c'],
]);

export function rehypeHighlightCode() {
  return async (tree) => {
    const blocks = [];

    function collect(node) {
      if (node.tagName === 'pre' && node.children[0]?.tagName === 'code') {
        blocks.push(node.children[0]);
      } else {
        for (const child of node.children ?? []) collect(child);
      }
    }

    collect(tree);
    await Promise.all(blocks.map(async (block) => {
      const className = block.properties.className?.find((value) => value.startsWith('language-'));
      const fence = className?.slice('language-'.length).toLowerCase();
      const language = aliases.get(fence) ?? fence;
      const source = block.children[0];
      if (!language || !Object.hasOwn(bundledLanguages, language) || source?.type !== 'text') return;

      // Markdown contributes one trailing newline beyond the original fence content.
      const raw = source.value.replace(/\n$/, '');
      const highlighted = await codeToHast(raw, { lang: language, theme: 'github-dark-default' });
      block.properties.dataRawCode = raw;
      block.children = highlighted.children[0].children[0].children;
    }));
  };
}
