import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import {
  createCategorySchema,
  formatZodIssues,
  slugifyCategoryName,
} from '../shared/validation.js';
import { ApiClientError } from '../lib/api.js';
import { DeleteConfirmModal } from './DeleteConfirmModal.jsx';

export function CategoriesView({
  categories,
  loading,
  isSignedIn,
  onSignIn,
  onSelectCategory,
  onCreateCategory,
  onDeleteCategory,
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const slugPreview = name.trim() ? slugifyCategoryName(name.trim()) : '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const raw = { name: name.trim(), description: description.trim() };
    const parsed = createCategorySchema.safeParse(raw);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of formatZodIssues(parsed.error)) {
        if (!nextErrors[issue.field]) nextErrors[issue.field] = issue.message;
      }
      setFieldErrors(nextErrors);
      setFormError('Fix the highlighted fields before creating the category.');
      return;
    }

    if (!isSignedIn) {
      setFormError('Sign in to create categories.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateCategory(parsed.data);
      setName('');
      setDescription('');
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.issues.length > 0) {
          const nextErrors = {};
          for (const issue of error.issues) nextErrors[issue.field] = issue.message;
          setFieldErrors(nextErrors);
        }
        setFormError(error.message);
      } else {
        setFormError(error instanceof Error ? error.message : 'Unable to create category.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await onDeleteCategory(deletingCategory.id);
      setDeletingCategory(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to delete category.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Categories</h1>
        <p className="mt-1 text-sm text-slate-600">
          Relational grouping records joined to catalog items with live stock totals.
        </p>
      </div>

      {!isSignedIn && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-900">
          <span>
            Sign in to create or delete categories. Browsing stays open to everyone.
          </span>
          <button
            type="button"
            onClick={onSignIn}
            className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign in
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-1">
          <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900">
            New category
          </h2>
          <form onSubmit={handleSubmit} noValidate className="space-y-4 px-5 py-5">
            {formError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              >
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="category-name" className="block text-xs font-medium text-slate-700">
                Name <span className="text-red-600">*</span>
              </label>
              <input
                id="category-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Industrial Sensors"
                className={`mt-1 w-full rounded-md border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  fieldErrors.name ? 'border-red-400 bg-red-50/40' : 'border-slate-200 bg-white'
                }`}
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
              )}
              {slugPreview && (
                <p className="mt-1 font-mono text-xs text-slate-500">
                  slug: {slugPreview || '—'}
                </p>
              )}
              {fieldErrors.slug && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.slug}</p>
              )}
            </div>

            <div>
              <label htmlFor="category-description" className="block text-xs font-medium text-slate-700">
                Description
              </label>
              <textarea
                id="category-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short summary shown next to the category."
                className={`mt-1 w-full rounded-md border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                  fieldErrors.description ? 'border-red-400 bg-red-50/40' : 'border-slate-200 bg-white'
                }`}
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.description}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Creating…' : 'Create Category'}
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-2">
          <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900">
            All categories ({categories.length})
          </h2>

          {loading ? (
            <div className="space-y-3 px-5 py-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-10 animate-pulse rounded bg-slate-100" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-semibold text-slate-900">No categories yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Create the first category to group catalog items.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <li key={cat.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.slug)}
                      className="group flex items-center gap-1.5 text-left text-sm font-medium text-slate-900 hover:text-blue-700 focus-visible:outline-none focus-visible:underline cursor-pointer"
                    >
                      {cat.name}
                      <ArrowRight
                        className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-blue-700"
                        aria-hidden="true"
                      />
                    </button>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-mono">{cat.slug}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{cat.itemCount} items</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{cat.totalUnits} units</span>
                    </div>
                    {cat.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{cat.description}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setDeletingCategory(cat);
                    }}
                    disabled={!isSignedIn}
                    aria-label={`Delete category "${cat.name}"`}
                    title={isSignedIn ? 'Delete category' : 'Sign in to delete'}
                    className="rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="inline-flex items-center gap-1">
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <DeleteConfirmModal
        open={deletingCategory !== null}
        title={deletingCategory ? `Delete "${deletingCategory.name}"?` : 'Delete category?'}
        description="Items keep their rows but lose this grouping. This cannot be undone."
        busy={deleteBusy}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingCategory(null)}
      />
    </div>
  );
}
