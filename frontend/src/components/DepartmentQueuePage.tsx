import { useMemo, useState } from 'react';
import type { Complaint } from '../types';
import { PriorityBadge, StatusBadge } from './Badges';

type QueueFilter = 'all' | 'High' | 'Verify Fix' | 'Verified & Closed';

export function DepartmentQueuePage({
  complaints,
  isLoading = false,
  error = null,
  isFallback = false,
  onRefresh,
  onSelectComplaint,
}: {
  complaints: Complaint[];
  isLoading?: boolean;
  error?: string | null;
  isFallback?: boolean;
  onRefresh?: () => void;
  onSelectComplaint: (id: string) => void;
}) {
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const departments = useMemo(() => {
    const unique = Array.from(new Set(complaints.map((c) => c.department)));
    return unique.sort();
  }, [complaints]);

  const highCount = complaints.filter((c) => c.priority === 'High').length;
  const verifyCount = complaints.filter((c) => c.status === 'Verify Fix').length;
  const closedCount = complaints.filter((c) => c.status === 'Verified & Closed').length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      const matchesFilter =
        filter === 'all' || c.priority === filter || c.status === filter;
      const matchesDept =
        departmentFilter === 'all' || c.department === departmentFilter;
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.reporter.toLowerCase().includes(q);
      return matchesFilter && matchesDept && matchesSearch;
    });
  }, [complaints, filter, departmentFilter, search]);

  return (
    <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            Department Queue
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Auto-categorized and prioritized complaints routed to CINEC Campus departments.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm w-full sm:w-auto">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant font-label hover:bg-surface-container-low cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <span
                className={`material-symbols-outlined text-body-lg ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              >
                refresh
              </span>
              <span className="text-label-lg">Refresh</span>
            </button>
          )}

          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-gutter-md py-2 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="all">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <label className="w-full sm:w-72">
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined text-outline text-body-lg absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ticket ID or issue..."
                className="w-full pl-10 pr-gutter-md py-2 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
              />
            </div>
          </label>
        </div>
      </div>

      {/* Loading / Error / Fallback Banner */}
      {(error || isFallback) && (
        <div
          role={error && !isFallback ? 'alert' : 'status'}
          className={`rounded-[8px] px-gutter-md py-gutter-sm border border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm ${
            isFallback
              ? 'bg-accent-container text-on-accent-container'
              : 'bg-error-container text-on-error-container'
          }`}
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-body-lg shrink-0" aria-hidden="true">
              {isFallback ? 'warning' : 'error'}
            </span>
            <span className="text-body-md">
              {error || 'Using mockData fallback while staff queue endpoint is unavailable.'}
            </span>
          </div>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="px-gutter-sm py-1 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant text-label-sm font-label hover:bg-surface-container-low cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Queue Filter Tabs */}
      <div>
        <div
          role="tablist"
          aria-label="Queue filters"
          className="inline-flex flex-wrap gap-gutter-xs p-1 rounded-[8px] bg-surface-container-low border border-outline-variant"
        >
          {(
            [
              { id: 'all', label: `All Active (${complaints.length})` },
              { id: 'High', label: `High Priority (${highCount})` },
              { id: 'Verify Fix', label: `Awaiting Verification (${verifyCount})` },
              { id: 'Verified & Closed', label: `Closed (${closedCount})` },
            ] as { id: QueueFilter; label: string }[]
          ).map((t) => {
            const selected = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(t.id)}
                className={`px-gutter-md py-2 rounded-sm font-label transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  selected
                    ? 'bg-surface-container-lowest text-primary border border-outline-variant'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="text-label-lg">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Department Queue Table */}
      <section className="rounded-md bg-surface-container-lowest border border-outline-variant overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="px-gutter-lg py-3 text-label-sm text-on-surface-variant whitespace-nowrap">
                  Ticket ID
                </th>
                <th className="px-gutter-lg py-3 text-label-sm text-on-surface-variant whitespace-nowrap">
                  Summary
                </th>
                <th className="px-gutter-lg py-3 text-label-sm text-on-surface-variant whitespace-nowrap">
                  Assigned Dept
                </th>
                <th className="px-gutter-lg py-3 text-label-sm text-on-surface-variant whitespace-nowrap">
                  Priority
                </th>
                <th className="px-gutter-lg py-3 text-label-sm text-on-surface-variant whitespace-nowrap">
                  Status
                </th>
                <th className="px-gutter-lg py-3 text-right text-label-sm text-on-surface-variant whitespace-nowrap">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-gutter-lg py-10 text-center">
                    <div className="flex flex-col items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-primary text-[32px] animate-spin" aria-hidden="true">
                        progress_activity
                      </span>
                      <p className="text-body-md text-on-surface-variant">
                        Loading department queue...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-lg py-10 text-center">
                    <div className="flex flex-col items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-outline text-[32px]" aria-hidden="true">
                        search_off
                      </span>
                      <p className="text-body-md text-on-surface-variant">
                        No complaints match your current search or filter criteria.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFilter('all');
                          setDepartmentFilter('all');
                          setSearch('');
                        }}
                        className="px-gutter-md py-2 rounded-[8px] bg-surface-container-low text-primary border border-outline-variant font-label text-label-sm hover:bg-surface-container cursor-pointer"
                      >
                        Reset queue filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => onSelectComplaint(c.id)}
                    className="cursor-pointer hover:bg-surface-container-low/60 transition-colors duration-state-change ease-state-change"
                  >
                    <td className="px-gutter-lg py-4 font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="px-gutter-lg py-4">
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-headline text-title-md text-on-surface">
                          {c.title}
                        </span>
                        <span className="text-body-sm text-on-surface-variant">
                          Reporter: {c.reporter}
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-4 text-body-md text-on-surface whitespace-nowrap">
                      {c.department}
                    </td>
                    <td className="px-gutter-lg py-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-gutter-lg py-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-gutter-lg py-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectComplaint(c.id);
                        }}
                        className="font-label text-label-lg text-primary hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}