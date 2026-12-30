import { useEffect } from 'react';
import { X } from 'lucide-react';
import { buildCurlSnippet, formatCurrencyCents } from '../shared/pagination.js';
import { CopyButton } from './CopyButton.jsx';

const STATUS_LABELS = {
  active: 'Active',
  draft: 'Draft',
  archived: 'Archived',
};

export function ItemDetailModal({ item, onClose, onEdit, onDelete }) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const baseUrl =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const curlSnippet = buildCurlSnippet({
    baseUrl,
    method: 'GET',
    path: `/api/items/${item.id}`,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="item-detail-title" className="text-base font-semibold text-slate-900">
              {item.name}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-slate-500">
              SKU {item.sku} · GET /api/items/{item.id}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close item details"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">Category</dt>
              <dd className="mt-1 text-sm text-slate-900">{item.categoryName}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Status</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {STATUS_LABELS[item.status] ?? item.status}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Unit Price</dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-slate-900">
                {formatCurrencyCents(item.priceCents)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Stock Quantity</dt>
              <dd className="mt-1 font-mono text-sm tabular-nums text-slate-900">
                {item.quantity}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">Description</dt>
              <dd className="mt-1 text-sm text-slate-700">
                {item.description || 'No description provided.'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">Tags</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {item.tags.length === 0 && (
                  <span className="text-sm text-slate-500">No tags.</span>
                )}
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">Record</dt>
              <dd className="mt-1 text-xs text-slate-500">
                {item.isSeeded
                  ? 'Seeded sample record — read-only.'
                  : item.isOwner
                    ? 'Created by you — you can edit or delete this record.'
                    : 'Created by another signed-in user — read-only.'}
              </dd>
            </div>
          </dl>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Fetch this record
              </h3>
              <CopyButton value={curlSnippet} label="Copy curl" />
            </div>
            <pre className="overflow-x-auto rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800">
              {curlSnippet}
            </pre>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onDelete}
            disabled={!item.isOwner}
            title={item.isOwner ? 'Delete this item' : 'Only the creator can delete'}
            className="rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={onEdit}
            disabled={!item.isOwner}
            title={item.isOwner ? 'Edit this item' : 'Only the creator can edit'}
            className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}
