import { DOC_PAGES } from '../src/data/docsData';

const validPages = new Set(DOC_PAGES.map((page) => page.id));
if (validPages.size !== DOC_PAGES.length) throw new Error('Duplicate page ID');

for (const page of DOC_PAGES) {
  for (const related of page.relatedPages ?? []) {
    if (!validPages.has(related)) throw new Error(`${page.id}: unknown related page ${related}`);
  }
  const ids = page.sections.flatMap((section) => [
    section.id, ...(section.subsections ?? []).map((subsection) => subsection.id),
  ]);
  if (new Set(ids).size !== ids.length) throw new Error(`${page.id}: duplicate section anchor`);
}
console.log(`Validated ${validPages.size} documentation pages`);
