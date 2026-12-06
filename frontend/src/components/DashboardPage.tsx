import { useMemo, useState } from 'react';
import type { AppRoute, Complaint } from '../types';
import { PriorityBadge, StatusBadge } from './Badges';

type DashboardFilter = 'all' | 'active' | 'verify' | 'closed';

export function DashboardPage({
  complaints,
  isLoading = false,
  error = null,
  isFallback = false,
  onRefresh,
  onNavigate,
  onSelectComplaint,
}: {
  complaints: Complaint[];
  isLoading?: boolean;
  error?: string | null;
  isFallback?: boolean;
  onRefresh?: () => void;
  onNavigate: (route: AppRoute) => void;
  onSelectComplaint: (id: string) => void;
}) {
  const [filter, setFilter] = useState<DashboardFilter>('all');

  const verifyTarget = complaints.find((c) => c.status === 'Verify Fix');
  const activeCount = complaints.filter((c) => c.status !== 'Verified & Closed').length;
  const verifyCount = complaints.filter((c) => c.status === 'Verify Fix').length;
  const closedCount = complaints.filter((c) => c.status === 'Verified & Closed').length;

  const filteredComplaints = useMemo(() => {
    if (filter === 'active') {
      return complaints.filter((c) => c.status !== 'Verified & Closed');
    }
    if (filter === 'verify') {
      return complaints.filter((c) => c.status === 'Verify Fix');
    }
    if (filter === 'closed') {
      return complaints.filter((c) => c.status === 'Verified & Closed');
    }
    return complaints;
  }, [complaints, filter]);

  return (
    <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
      {/* Page Header & Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            Complaint Overview
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Track your submitted campus complaints, automatic department routing, and pending verifications.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm self-start sm:self-auto">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-3 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant font-label hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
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
          <button
            type="button"
            onClick={() => onNavigate('submit')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-[8px] bg-primary text-on-primary font-label hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              add_circle
            </span>
            <span className="text-label-lg">Submit New Complaint</span>
          </button>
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
              {error || 'Using mockData fallback while backend endpoint is unavailable.'}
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

      {/* Glanceable Metrics Grid */}
      <section aria-label="Complaint statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="text-label-sm text-on-surface-variant">Active Complaints</span>
            <span className="material-symbols-outlined text-primary text-body-lg" aria-hidden="true">
              assignment
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-display-lg text-on-surface tabular-nums">
              {activeCount}
            </span>
            <span className="text-body-sm text-on-surface-variant">in progress</span>
          </div>
        </article>

        <article className="h-full rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="text-label-sm text-on-surface-variant">Pending Verification</span>
            <span className="material-symbols-outlined text-accent text-body-lg" aria-hidden="true">
              verified
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-display-lg text-on-surface tabular-nums">
              {verifyCount}
            </span>
            <span className="text-body-sm text-on-accent-container bg-accent-container px-gutter-sm py-0.5 rounded-full whitespace-nowrap">
              {verifyCount > 0 ? 'Action needed' : 'All verified'}
            </span>
          </div>
        </article>

        <article className="h-full rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="text-label-sm text-on-surface-variant">Resolved &amp; Closed</span>
            <span className="material-symbols-outlined text-primary text-body-lg" aria-hidden="true">
              task_alt
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-display-lg text-on-surface tabular-nums">
              {closedCount}
            </span>
            <span className="text-body-sm text-on-surface-variant">verified</span>
          </div>
        </article>

        <article className="h-full rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="text-label-sm text-on-surface-variant">Total Submitted</span>
            <span className="material-symbols-outlined text-primary text-body-lg" aria-hidden="true">
              folder_open
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-display-lg text-on-surface tabular-nums">
              {complaints.length}
            </span>
            <span className="text-body-sm text-on-surface-variant">tickets</span>
          </div>
        </article>
      </section>

      {/* Action Required Verification Banner */}
      {verifyTarget && (
        <section
          aria-label="Pending verification alert"
          className="rounded-md bg-accent-container border border-outline-variant p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start gap-gutter-md">
            <span className="material-symbols-outlined text-on-accent-container text-headline-md mt-0.5 shrink-0" aria-hidden="true">
              fact_check
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-md text-on-accent-container">
                Resolution ready for your verification: {verifyTarget.id}
              </h2>
              <p className="text-body-md text-on-accent-container">
                {verifyTarget.department} marked &ldquo;{verifyTarget.title}&rdquo; as resolved. Confirm the fix to close the ticket.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectComplaint(verifyTarget.id)}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded-[8px] bg-primary text-on-primary font-label hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change shrink-0 self-start sm:self-center whitespace-nowrap cursor-pointer"
          >
            <span className="text-label-lg">Verify Resolution</span>
          </button>
        </section>
      )}

      {/* Recent Complaints Table */}
      <section
        aria-label="My submitted complaints"
        className="rounded-md bg-surface-container-lowest border border-outline-variant overflow-hidden"
      >
        <div className="p-gutter-lg border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">Recent Complaints</h2>
            <p className="text-body-sm text-on-surface-variant">
              Showing {filteredComplaints.length} of {complaints.length} submissions with automatic categorization and department assignment
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Filter recent complaints"
            className="inline-flex flex-wrap items-center gap-gutter-xs p-1 rounded-[8px] bg-surface-container-low border border-outline-variant self-start sm:self-auto"
          >
            {(
              [
                { id: 'all', label: `All (${complaints.length})` },
                { id: 'active', label: `Active (${activeCount})` },
                { id: 'verify', label: `Verify Fix (${verifyCount})` },
                { id: 'closed', label: `Closed (${closedCount})` },
              ] as { id: DashboardFilter; label: string }[]
            ).map((tab) => {
              const selected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(tab.id)}
                  className={`px-gutter-sm py-1.5 rounded-sm text-label-sm font-label transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    selected
                      ? 'bg-surface-container-lowest text-primary border border-outline-variant'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="px-gutter-lg py-3 text-label-sm text-on-surface-variant whitespace-nowrap">
                  Ticket ID
                </th>
                <th className="px-gutter-lg py-3 text-label-sm text-on-surface-variant whitespace-nowrap">
                  Complaint
                </th>
                <th className="px-gutter-lg py-3 text-label-sm text-on-surface-variant whitespace-nowrap">
                  Category &amp; Dept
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
                        Loading your complaints...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-lg py-10 text-center">
                    <div className="flex flex-col items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-outline text-[32px]" aria-hidden="true">
                        inbox
                      </span>
                      <p className="text-body-md text-on-surface-variant">
                        {complaints.length === 0
                          ? 'No complaints submitted yet. Click "Submit New Complaint" to create one.'
                          : 'No complaints match the selected filter.'}
                      </p>
                      {complaints.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setFilter('all')}
                          className="px-gutter-md py-2 rounded-[8px] bg-surface-container-low text-primary border border-outline-variant font-label text-label-sm hover:bg-surface-container cursor-pointer"
                        >
                          Show all complaints
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c) => {
                  const actionLabel =
                    c.status === 'Verify Fix'
                      ? 'Inspect'
                      : c.status === 'Verified & Closed'
                        ? 'View'
                        : 'Track';
                  return (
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
                            Submitted {c.submittedAt}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-lg py-4">
                        <div className="flex flex-col gap-gutter-xs">
                          <span className="text-body-md text-on-surface">{c.category}</span>
                          <span className="text-body-sm text-on-surface-variant">
                            {c.department}
                          </span>
                        </div>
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
                          {actionLabel}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}