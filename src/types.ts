export type DocCategory = 'storefront' | 'radixip' | 'database-connectors' | 'overview' | 'deployment' | 'reliability';

export type SupportedLanguage = 'go' | 'rust' | 'node' | 'python' | 'dart' | 'zig' | 'cabi' | 'yaml' | 'bash' | 'sql';

export interface CodeSnippet {
  language: SupportedLanguage;
  label: string;
  code: string;
  filename?: string;
}

export interface DocSection {
  id: string;
  title: string;
  content: string;
  codeSnippets?: CodeSnippet[];
  subsections?: {
    id: string;
    title: string;
    content: string;
    codeSnippets?: CodeSnippet[];
  }[];
}

export interface DocPage {
  id: string;
  title: string;
  slug: string;
  category: DocCategory;
  categoryLabel: string;
  summary: string;
  readTime: string;
  badge?: string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'info' | 'purple';
  githubRepo?: string;
  license?: string;
  sections: DocSection[];
  relatedPages?: string[];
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

export interface BenchmarkData {
  name: string;
  latencyNs: number;
  allocations: number;
  throughputMops: number;
  memoryMb: number;
  description: string;
}
