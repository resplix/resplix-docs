import { useState } from 'react';
import { Database, Link2, Sparkles, Copy, Check, ShieldCheck, ArrowRight } from 'lucide-react';

export function StorefrontPlayground() {
  const [provider, setProvider] = useState<'r2' | 's3' | 'gcs' | 'azure'>('r2');
  const [tenantId, setTenantId] = useState('user-8492');
  const [category, setCategory] = useState('avatars');
  const [filename, setFilename] = useState('profile.png');
  const [ttlMinutes, setTtlMinutes] = useState(60);
  const [copied, setCopied] = useState<string | null>(null);

  // Generate deterministic path
  const currentMonth = '2026-08';
  const mockUuid = '7f3a8b21-c45e-49b9-8e12-d9c0e4f1a238';
  const ext = filename.split('.').pop() || 'bin';
  const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, '');
  const deterministicPath = `${tenantId}/${category}/${currentMonth}/${mockUuid}.${cleanExt}`;

  // Mock presigned URL based on provider
  const providerHosts: Record<string, string> = {
    r2: 'https://media-prod.098492842.r2.cloudflarestorage.com',
    s3: 'https://media-production.s3.us-west-2.amazonaws.com',
    gcs: 'https://storage.googleapis.com/media-production',
    azure: 'https://resplixprod.blob.core.windows.net/media'
  };

  const presignedUrl = `${providerHosts[provider]}/${deterministicPath}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=${ttlMinutes * 60}&X-Amz-Signature=d847192837482...`;

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="my-8 p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121824] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              Interactive Storefront Simulator
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                Live Schema Engine
              </span>
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Simulate deterministic path generation & presigned client upload credentials in real-time.
            </p>
          </div>
        </div>
      </div>

      {/* Inputs grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-5">
        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Target Cloud Provider
          </label>
          <select
            id="playground-provider-select"
            value={provider}
            onChange={(e) => setProvider(e.target.value as any)}
            className="w-full text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="r2">Cloudflare R2 (Zero Egress)</option>
            <option value="s3">AWS S3 (Standard/Glacier)</option>
            <option value="gcs">Google Cloud Storage</option>
            <option value="azure">Azure Blob Storage</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Tenant / User ID
          </label>
          <input
            id="playground-tenant-input"
            type="text"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            className="w-full text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            placeholder="e.g. org-corp-42"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Storage Category
          </label>
          <select
            id="playground-category-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
          >
            <option value="avatars">avatars</option>
            <option value="uploads">uploads</option>
            <option value="models">models (safetensors)</option>
            <option value="exports">exports (csv/parquet)</option>
            <option value="temporary">temporary</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Filename / Extension
          </label>
          <input
            id="playground-filename-input"
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className="w-full text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            placeholder="e.g. banner.png"
          />
        </div>
      </div>

      {/* Output preview cards */}
      <div className="space-y-3">
        {/* Deterministic Path Output */}
        <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
              Generated Deterministic Multi-Tenant Path
            </span>
            <button
              onClick={() => copyText(deterministicPath, 'path')}
              className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
            >
              {copied === 'path' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
              {copied === 'path' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="font-mono text-xs text-neutral-900 dark:text-emerald-400 break-all bg-white dark:bg-[#0c1017] p-2 rounded border border-neutral-200 dark:border-neutral-800">
            {deterministicPath}
          </div>
        </div>

        {/* Presigned Direct Upload URL */}
        <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-purple-500" />
              Client Presigned Direct Upload URL (Expires in {ttlMinutes}m)
            </span>
            <button
              onClick={() => copyText(presignedUrl, 'url')}
              className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1"
            >
              {copied === 'url' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
              {copied === 'url' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="font-mono text-xs text-neutral-600 dark:text-neutral-300 break-all bg-white dark:bg-[#0c1017] p-2 rounded border border-neutral-200 dark:border-neutral-800">
            {presignedUrl}
          </div>
        </div>
      </div>
    </div>
  );
}
