import type { DocPage } from '../types';

export const DEPLOYMENT_PAGES: DocPage[] = [
  // ==================== DEPLOYMENT ====================
  {
    id: 'deployment-guide',
    title: 'Deployment & Subdomain Setup',
    slug: 'deployment',
    category: 'deployment',
    categoryLabel: 'Deployment',
    summary: 'Deploy resplix-docs to Cloudflare Pages, configure docs.resplix.com custom domains, and set up CI/CD.',
    readTime: '4 min read',
    badge: 'Ops Guide',
    badgeVariant: 'info',
    githubRepo: 'https://github.com/resplix/resplix-docs',
    license: 'Apache-2.0',
    sections: [
      {
        id: 'cloudflare-deployment',
        title: 'Deploy to Cloudflare Pages',
        content: `Deploy your static docs build to Cloudflare Pages in 3 quick steps:`,
        codeSnippets: [
          {
            language: 'bash',
            label: 'Cloudflare Wrangler Deployment',
            code: `# 1. Build the documentation app
npm run build

# 2. Deploy dist folder to Cloudflare Pages
wrangler pages deploy dist --project-name=resplix-docs

# 3. Add custom domain docs.resplix.com
wrangler pages domain add --project-name=resplix-docs docs.resplix.com`
          },
          {
            language: 'yaml',
            label: 'GitHub Actions Workflow (.github/workflows/deploy.yml)',
            code: `name: Deploy Docs to Cloudflare Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build docs
        run: npm run build

      - name: Publish to Cloudflare Pages
        uses: cloudflare/pages-action@v1
        with:
          apiToken: \${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: \${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          projectName: resplix-docs
          directory: dist
          gitHubToken: \${{ secrets.GITHUB_TOKEN }}`
          }
        ]
      }
    ],
    relatedPages: ['overview', 'storefront-overview', 'radixip-overview']
  }
];
