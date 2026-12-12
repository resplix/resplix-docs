import type { ComponentType, ReactNode } from 'react';

export type DocCategory = 'storefront' | 'radixip' | 'database-connectors' | 'overview' | 'deployment' | 'reliability';

export interface CodeSnippet {
  language: string;
  label: string;
  code: string;
  highlightedCode?: ReactNode;
}

export interface DocHeading {
  id: string;
  title: string;
  depth: number;
  text: string;
}

export interface DocPage {
  id: string;
  title: string;
  slug: string;
  path: string;
  aliases: string[];
  category: DocCategory;
  categoryLabel: string;
  summary: string;
  order: number;
  readTime?: string;
  badge?: string;
  githubRepo?: string;
  license?: string;
  headings: DocHeading[];
  text: string;
  relatedPages: string[];
  Body: ComponentType<{ components?: Record<string, ComponentType<any>> }>;
}

export interface SearchResult {
  pageId: string;
  pageTitle: string;
  category: DocCategory;
  categoryLabel: string;
  sectionId?: string;
  sectionTitle?: string;
  snippet: string;
}
