import { DocPage } from '../types';
import { RECOVERY_PAGES } from './recoveryDocs';
import { STOREFRONT_PAGES } from './storefrontDocs';
import { RADIXIP_PAGES } from './radixipDocs';
import { DEPLOYMENT_PAGES } from './deploymentDocs';

export const DOC_PAGES: DocPage[] = [
  {
    id: 'overview', title: 'Resplix developer documentation', slug: 'overview',
    category: 'overview', categoryLabel: 'Documentation',
    summary: 'Build, operate, and recover data infrastructure with Resplix open-source tools.',
    readTime: '', sections: [],
  },
  ...STOREFRONT_PAGES,
  ...RADIXIP_PAGES,
  ...RECOVERY_PAGES,
  ...DEPLOYMENT_PAGES,
];
