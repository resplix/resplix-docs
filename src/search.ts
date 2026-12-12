import type { DocPage, SearchResult } from './types';

export function searchDocs(pages: DocPage[], query: string): SearchResult[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = (value: string) => terms.every((term) => value.toLowerCase().includes(term));
  const excerpt = (value: string) => value.length > 120 ? `${value.slice(0, 120)}…` : value;
  return pages.flatMap((page) => {
    const result = {
      pageId: page.id,
      pageTitle: page.title,
      category: page.category,
      categoryLabel: page.categoryLabel,
    };
    if (!terms.length) return [{ ...result, snippet: page.summary }];
    const hits: SearchResult[] = [];
    if (matches(`${page.title} ${page.summary} ${page.text}`)) {
      hits.push({ ...result, snippet: excerpt(page.text.trim() || page.summary) });
    }
    for (const heading of page.headings) {
      if (matches(`${heading.title} ${heading.text}`)) {
        hits.push({
          ...result,
          sectionId: heading.id,
          sectionTitle: heading.title,
          snippet: excerpt(heading.text.trim()),
        });
      }
    }
    return hits;
  }).slice(0, terms.length ? 8 : 5);
}
