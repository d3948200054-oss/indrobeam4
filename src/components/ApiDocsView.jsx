import { useState } from 'react';
import { Play } from 'lucide-react';
import { buildItemsQueryString } from '../shared/pagination.js';
import { ITEM_SORT_FIELDS, ITEM_STATUSES, SORT_ORDERS } from '../shared/validation.js';
import { CopyButton } from './CopyButton.jsx';

function buildEndpointGroups(categories) {
  const categoryNames = categories.map((cat) => cat.name).join(', ');

  return [
    {
      title: 'Items',
      description: 'Full CRUD over the catalog items table with Zod-validated payloads.',
      endpoints: [
        {
          method: 'GET',
          path: '/api/items',
          summary: 'Paginated listing with search, category/status/ownership filters, and sorting.',
          query: {
            page: '1-based page index (1–500)',
            limit: `rows per page (1–100)`,
            search: 'case-insensitive LIKE match on name, SKU, or description',
            category: `category slug (${categoryNames || 'sensors'})`,
            status: `one of ${ITEM_STATUSES.join(' | ')}`,
            owner: "'all' or 'mine' (requires a signed-in token)",
            sortBy: `one of ${ITEM_SORT_FIELDS.join(' | ')}`,
            sortOrder: `one of ${SORT_ORDERS.join(' | ')}`,
          },
        },
        {
          method: 'GET',
          path: '/api/items/:id',
          summary: 'Single record with joined category fields; 404 when the id is unknown.',
        },
        {
          method: 'POST',
          path: '/api/items',
          summary: 'Create an item. Requires a Bearer token; payload validated by createItemSchema.',
        },
        {
          method: 'PATCH',
          path: '/api/items/:id',
          summary: 'Partial update of an item you own. Unknown ids return 404.',
        },
        {
          method: 'DELETE',
          path: '/api/items/:id',
          summary: 'Remove an item you own. Seeded sample records cannot be deleted.',
        },
      ],
    },
    {
      title: 'Categories',
      description: 'Relational grouping endpoints with slug generation and referential cleanup.',
      endpoints: [
        {
          method: 'GET',
          path: '/api/categories',
          summary: 'List categories with live item counts and stock totals.',
        },
        {
          method: 'POST',
          path: '/api/categories',
          summary: 'Create a category; slug is derived from the name when omitted.',
        },
        {
          method: 'DELETE',
          path: '/api/categories/:id',
          summary: 'Delete a category. Items referencing it are released, not removed.',
        },
      ],
    },
    {
      title: 'Auth & profile',
      description: 'Session-token endpoints used by the explorer UI.',
      endpoints: [
        {
          method: 'POST',
          path: '/api/auth/login',
          summary: 'Exchange { uid, email, displayName } for a signed Bearer token.',
        },
        {
          method: 'GET',
          path: '/api/me',
          summary: 'Return the profile attached to the presented Bearer token.',
        },
      ],
    },
  ];
}

const METHOD_COLORS = {
  GET: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  POST: 'bg-blue-50 text-blue-800 border-blue-200',
  PATCH: 'bg-amber-50 text-amber-800 border-amber-200',
  DELETE: 'bg-red-50 text-red-800 border-red-200',
};

export function ApiDocsView({ categories }) {
  const [openPath, setOpenPath] = useState(null);
  const [response, setResponse] = useState(null);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState(null);

  const groups = buildEndpointGroups(categories);

  const exampleQuery = buildItemsQueryString({
    page: 1,
    limit: 5,
    search: '',
    category: 'all',
    status: 'all',
    owner: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const handleTry = async (path) => {
    const target = path === '/api/items' ? `/api/items${exampleQuery}` : path;
    setRunning(true);
    setRunError(null);
    setResponse(null);
    setOpenPath(path);
    try {
      const res = await fetch(target);
      const body = await res.json();
      setResponse({ status: res.status, ok: res.ok, body });
    } catch (error) {
      setRunError(error instanceof Error ? error.message : 'Request failed.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">API Documentation</h1>
        <p className="mt-1 text-sm text-slate-600">
          Every endpoint below is served by the Express layer with Zod request validation and
          PostgreSQL-backed pagination.
        </p>
      </div>

      {groups.map((group) => (
        <section key={group.title} className="rounded-lg border border-slate-200 bg-white">
          <header className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">{group.title}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{group.description}</p>
          </header>
          <ul className="divide-y divide-slate-100">
            {group.endpoints.map((endpoint) => {
              const isOpen = openPath === endpoint.path;
              return (
                <li key={`${endpoint.method}-${endpoint.path}`} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex w-16 justify-center rounded border px-2 py-0.5 font-mono text-xs font-semibold ${
                        METHOD_COLORS[endpoint.method] ?? 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {endpoint.method}
                    </span>
                    <code className="font-mono text-sm text-slate-900">{endpoint.path}</code>
                    <span className="hidden text-sm text-slate-600 sm:inline">
                      {endpoint.summary}
                    </span>
                    <span className="ml-auto flex items-center gap-2">
                      {endpoint.method === 'GET' && (
                        <button
                          type="button"
                          onClick={() => void handleTry(endpoint.path)}
                          disabled={running}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          <Play className="h-3 w-3" aria-hidden="true" />
                          Try it
                        </button>
                      )}
                      <CopyButton
                        value={`curl "${(typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')}${endpoint.path}"`}
                        label="Copy URL"
                      />
                    </span>
                  </div>

                  {endpoint.query && (
                    <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 rounded-md border border-slate-100 bg-slate-50/70 px-4 py-3 sm:grid-cols-2">
                      {Object.entries(endpoint.query).map(([param, meaning]) => (
                        <div key={param} className="flex flex-wrap items-baseline gap-2">
                          <dt className="font-mono text-xs font-medium text-slate-700">{param}</dt>
                          <dd className="text-xs text-slate-500">{meaning}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {isOpen && (running || response || runError) && (
                    <div className="mt-3">
                      {runError && (
                        <p role="alert" className="text-xs text-red-700">
                          {runError}
                        </p>
                      )}
                      {response && (
                        <>
                          <p className="mb-1 text-xs font-medium text-slate-600">
                            HTTP {response.status} · {response.ok ? 'success' : 'error'}
                          </p>
                          <pre className="max-h-72 overflow-auto rounded-md border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800">
                            {JSON.stringify(response.body, null, 2)}
                          </pre>
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
