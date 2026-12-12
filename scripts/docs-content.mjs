import { readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';

const examples = fileURLToPath(new URL('../examples/', import.meta.url));
const legacy = JSON.parse(readFileSync(new URL('./legacy-docs.json', import.meta.url), 'utf8'));

function walk(node, visit) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

function textOf(node) {
  if (node.type === 'image') return node.alt;
  return node.value ?? (node.children ?? []).map(textOf).join('');
}

function exportMetadata(metadata) {
  const value = JSON.stringify(metadata);
  return {
    type: 'mdxjsEsm',
    value: '',
    data: {
      estree: {
        type: 'Program',
        sourceType: 'module',
        body: [{
          type: 'ExportNamedDeclaration',
          declaration: {
            type: 'VariableDeclaration',
            kind: 'const',
            declarations: [{
              type: 'VariableDeclarator',
              id: { type: 'Identifier', name: 'metadata' },
              init: {
                type: 'CallExpression',
                callee: {
                  type: 'MemberExpression',
                  object: { type: 'Identifier', name: 'JSON' },
                  property: { type: 'Identifier', name: 'parse' },
                  computed: false,
                  optional: false,
                },
                arguments: [{ type: 'Literal', value }],
                optional: false,
              },
            }],
          },
          specifiers: [],
          source: null,
        }],
      },
    },
  };
}

function inspectPage(tree, file, watch) {
  const frontmatter = tree.children.shift();
  if (frontmatter?.type !== 'yaml') file.fail('Expected JSON metadata in a frontmatter block');
  const page = JSON.parse(frontmatter.value);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(page.id) ||
      !page.title || !page.slug || !page.category || !page.categoryLabel || !page.summary ||
      !Number.isFinite(page.order)) file.fail('Missing or invalid page metadata');
  page.path ??= page.id === 'overview' ? '/' : `/docs/${page.id}`;
  page.aliases ??= [];
  page.relatedPages ??= [];
  page.headings = [];
  const links = [];
  let section = { text: '' };
  page.text = '';
  const ids = new Set(['main-content']);

  for (const block of tree.children) {
    if (block.type === 'heading') {
      if (block.depth < 2) file.fail('Use the frontmatter title as the page H1', block);
      const suffix = / \[#([a-z0-9][a-z0-9-]*)\]$/;
      const last = block.children.at(-1);
      const explicit = last?.type === 'text' && last.value.match(suffix)?.[1];
      if (explicit) last.value = last.value.replace(suffix, '');
      const title = textOf(block);
      const id = explicit || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!id || ids.has(id)) file.fail(`Invalid or duplicate heading ID "${id}"`, block);
      ids.add(id);
      section = { id, title, depth: block.depth, text: '' };
      page.headings.push(section);
      block.data = { ...block.data, hProperties: { id } };
    }
    walk(block, (node) => {
      if (['link', 'definition'].includes(node.type)) links.push(node.url);
      if (node.type === 'code' && node.meta) {
        const { label, filename, source } = JSON.parse(node.meta);
        if (source) {
          const path = realpathSync(resolve(examples, source));
          const localPath = relative(examples, path);
          if (isAbsolute(localPath) || localPath.startsWith('..') || node.value) {
            file.fail('Use an empty code fence and a source inside examples/', node);
          }
          watch(path);
          node.value = readFileSync(path, 'utf8');
        }
        node.data = { ...node.data, hProperties: { dataLabel: label ?? filename ?? source ?? node.lang } };
      }
    });
    if (block.type !== 'heading' && !block.type.startsWith('mdx')) {
      const blockText = textOf(block).trim();
      if (section.id) section.text += `${blockText} `;
      else page.text += `${blockText} `;
    }
  }
  tree.children.unshift(exportMetadata(page));
  return { page, links };
}

export function docsContent() {
  const documents = new Map();
  const files = new Set();
  function remarkDocs() {
    return (tree, file) => {
      documents.set(file.path, inspectPage(tree, file, (path) => files.add(path)));
    };
  }
  return {
    remarkPlugins: [remarkFrontmatter, remarkGfm, remarkDocs],
    plugin: {
      name: 'verify-docs-content',
      buildStart() {
        documents.clear();
        files.clear();
      },
      handleHotUpdate({ file, server }) {
        if (files.has(file)) {
          for (const path of documents.keys()) {
            for (const module of server.moduleGraph.getModulesByFile(path) ?? []) {
              server.moduleGraph.invalidateModule(module);
            }
          }
          server.ws.send({ type: 'full-reload' });
          return [];
        }
      },
      generateBundle() {
        for (const file of files) this.addWatchFile(file);
        validateDocuments([...documents.values()]);
      },
    },
  };
}

function validateDocuments(documents) {
  const pages = new Map();
  const routes = new Map();
  const base = 'https://docs.resplix.com';
  for (const { page } of documents) {
    if (pages.has(page.id)) throw new Error(`Duplicate page ID ${page.id}`);
    pages.set(page.id, page);
    for (const path of new Set([page.path, ...page.aliases])) {
      if (!path.startsWith('/') || /[?#]/.test(path) || routes.has(path)) {
        throw new Error(`Invalid or duplicate docs route ${path}`);
      }
      routes.set(path, page);
    }
  }
  for (const [id, { paths, anchors }] of Object.entries(legacy)) {
    const page = pages.get(id);
    if (!page || paths.some((path) => routes.get(path) !== page)) throw new Error(`Legacy route missing for ${id}`);
    for (const anchor of anchors) {
      if (!page.headings.some((heading) => heading.id === anchor)) throw new Error(`Legacy anchor missing for ${id}#${anchor}`);
    }
  }
  for (const { page, links } of documents) {
    for (const related of page.relatedPages) {
      if (!pages.has(related)) throw new Error(`${page.id}: missing related page ${related}`);
    }
    for (const link of links) {
      const url = new URL(link, base + page.path);
      if (url.origin !== base) continue;
      const target = routes.get(url.pathname.replace(/\/$/, '') || '/');
      const hash = decodeURIComponent(url.hash.slice(1));
      if (!target || (hash && !target.headings.some((heading) => heading.id === hash))) {
        throw new Error(`${page.id}: invalid docs link ${link}`);
      }
    }
  }
  console.log(`Validated ${pages.size} MDX pages and ${routes.size} routes`);
}
