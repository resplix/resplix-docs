import type { ComponentType } from 'react';
import type { DocPage } from './types';

type DocModule = {
  metadata: Omit<DocPage, 'Body'>;
  default: ComponentType<{ components?: Record<string, ComponentType<any>> }>;
};

export const DOC_PAGES: DocPage[] = Object.values(
  import.meta.glob<DocModule>('./content/*.mdx', { eager: true }),
).map(({ metadata, default: Body }) => ({ ...metadata, Body }))
  .sort((left, right) => left.order - right.order);

const byId = new Map(DOC_PAGES.map((page) => [page.id, page]));
const byPath = new Map(DOC_PAGES.flatMap((page) =>
  [page.path, ...page.aliases].map((path) => [path, page] as const),
));

export const getPageById = (id: string) => byId.get(id);
export const getPageByPath = (path: string) => byPath.get(path.replace(/\/$/, '') || '/');
