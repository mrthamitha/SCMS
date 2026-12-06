import { useEffect, useState, type FormEvent } from 'react';
import { LAB_HDMI_EVIDENCE_IMAGE } from '../data/mockData';
import type { AppRoute, Complaint, ComplaintStatus, UserProfile } from '../types';
import { CampusImage, PriorityBadge, StatusBadge } from './Badges';

export function ComplaintDetailPage({
  complaint,
  allComplaints,
  user,
  isLoading = false,
  error = null,
  isFallback = false,
  onRefresh,
  onNavigate,
  onSelectComplaint,
  onUpdateStatus,
  onAddComment,
}: {
  complaint: Complaint;
  allComplaints: Complaint[];
  user: UserProfile;
  isLoading?: boolean;
  error?: string | null;
  isFallback?: boolean;
  onRefresh?: () => void;
  onNavigate: (route: AppRoute) => void;
  onSelectComplaint: (id: string) => void;
  onUpdateStatus: (
    id: string,
    nextStatus: ComplaintStatus,
    note?: string
  ) => Promise<void> | void;
  onAddComment: (id: string, note: string) => void;
}) {
  const [staffNote, setStaffNote] = useState(complaint.resolutionNote || '');
  const [reopenNote, setReopenNote] = useState('');
  const [followUpNote, setFollowUpNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setStaffNote(complaint.resolutionNote || '');
    setReopenNote('');
    setFeedback(null);
  }, [complaint.id, complaint.resolutionNote]);

  const isStaffOrAdmin = user.role === 'staff' || user.role === 'admin';
  const isResolvedStage =
    complaint.status === 'Verify Fix' ||
    complaint.status === 'Verified & Closed';
  const isClosed = complaint.status === 'Verified & Closed';

  const isPdfEvidence =
    complaint.evidenceName?.toLowerCase().endsWith('.pdf') ||
    complaint.evidenceUrl?.toLowerCase().endsWith('.pdf');

  const stages = [
    {
      label: 'Submitted',
      sub: complaint.submittedAt,
      state: 'done' as const,
      icon: 'check',
    },
    {
      label: 'Categorized',
      sub: `${complaint.priority} Priority`,
      state: 'done' as const,
      icon: 'check',
    },
    {
      label: 'Assigned',
      sub: complaint.department,
      state: 'done' as const,
      icon: 'check',
    },
    {
      label: 'Resolved',
      sub: isResolvedStage
        ? 'Fix applied'
        : complaint.status === 'Reopened'
          ? 'Reopened'
          : complaint.status === 'In Progress'
            ? 'In progress'
            : 'Queued',
      state: isResolvedStage ? ('done' as const) : ('active' as const),
      icon: isResolvedStage ? 'check' : 'engineering',
    },
    {
      label: 'Verify & Close',
      sub: isClosed
        ? 'Confirmed'
        : complaint.status === 'Verify Fix'
          ? 'Awaiting you'
          : 'Pending fix',
      state: isClosed
        ? ('done' as const)
        : complaint.status === 'Verify Fix'
          ? ('active' as const)
          : ('pending' as const),
      icon: isClosed ? 'check' : 'fact_check',
    },
  ];

  async function runStatusAction(
    nextStatus: ComplaintStatus,
    successText: string,
    note?: string,
    feedbackType: 'success' | 'error' = 'success'
  ) {
    if (isUpdating) return;
    try {
      setIsUpdating(true);
      setFeedback(null);
      await onUpdateStatus(complaint.id, nextStatus, note);
      setFeedback({ type: feedbackType, text: successText });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Status update failed.',
      });
    } finally {
      setIsUpdating(false);
    }
  }

  function handleVerifyClose() {
    void runStatusAction(
      'Verified & Closed',
      `Thank you. Resolution verified and ticket ${complaint.id} is now closed.`
    );
  }

  function handleReopen() {
    const note =
      reopenNote.trim() || 'Issue not resolved yet. Reopened by reporter.';
    void runStatusAction(
      'Reopened',
      `Ticket ${complaint.id} reopened and returned to ${complaint.department} for follow-up.`,
      note,
      'error'
    );
  }

  function handleStaffProgress() {
    void runStatusAction(
      'In Progress',
      `Ticket ${complaint.id} marked as In Progress.`
    );
  }

  function handleStaffResolve(e: FormEvent) {
    e.preventDefault();
    const note =
      staffNote.trim() ||
      `Resolved by ${complaint.department} and ready for reporter verification.`;
    void runStatusAction(
      'Verify Fix',
      `Ticket ${complaint.id} marked as resolved and sent for reporter verification.`,
      note
    );
  }

  function handleFollowUpSubmit(e: FormEvent) {
    e.preventDefault();
    if (!followUpNote.trim()) return;
    onAddComment(complaint.id, followUpNote.trim());
    setFollowUpNote('');
    setFeedback({
      type: 'success',
      text: 'Follow-up update posted to the activity log.',
    });
  }

  return (
    <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
      {/* Breadcrumb + Ticket Switcher + Title */}
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate(isStaffOrAdmin ? 'queue' : 'dashboard')}
            className="inline-flex items-center gap-gutter-xs text-primary font-label self-start hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              arrow_back
            </span>
            <span className="text-label-sm">
              {isStaffOrAdmin ? 'Back to Department Queue' : 'Back to Dashboard'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant text-label-sm font-label hover:bg-surface-container-low cursor-pointer disabled:opacity-60"
              >
                <span
                  className={`material-symbols-outlined text-body-md ${isLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                >
                  refresh
                </span>
                <span>Refresh</span>
              </button>
            )}
            <label className="inline-flex items-center gap-gutter-sm">
              <span className="text-body-sm text-on-surface-variant whitespace-nowrap">
                Switch ticket:
              </span>
              <select
                aria-label="Switch complaint ticket"
                value={complaint.id}
                onChange={(e) => {
                  setFeedback(null);
                  onSelectComplaint(e.target.value);
                }}
                className="px-gutter-sm py-1.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                {allComplaints.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id} — {item.status}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-primary bg-secondary-container px-gutter-sm py-1 rounded-[8px] tabular-nums">
              {complaint.id}
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              {complaint.title}
            </h1>
          </div>
          <StatusBadge status={complaint.status} />
        </div>
      </div>

      {/* Loading / Error / Fallback Alert */}
      {(isLoading || error || isFallback) && (
        <div
          role={error ? 'alert' : 'status'}
          className={`rounded-[8px] px-gutter-md py-gutter-sm border border-outline-variant flex items-center gap-gutter-sm ${
            error
              ? 'bg-error-container text-on-error-container'
              : isFallback
                ? 'bg-accent-container text-on-accent-container'
                : 'bg-secondary-container text-on-secondary-container'
          }`}
        >
          <span
            className={`material-symbols-outlined text-body-lg shrink-0 ${isLoading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          >
            {isLoading ? 'progress_activity' : error ? 'error' : 'info'}
          </span>
          <span className="text-body-md">
            {isLoading
              ? 'Fetching latest complaint details & history...'
              : error || 'Showing fallback data while tracking endpoints are being connected.'}
          </span>
        </div>
      )}

      {/* 5-Stage Complaint Lifecycle Stepper */}
      <section
        aria-label="Complaint lifecycle progress"
        className="rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-lg"
      >
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-gutter-md">
          {stages.map((stage) => {
            const circleCls =
              stage.state === 'done'
                ? 'bg-primary text-on-primary'
                : stage.state === 'active'
                  ? 'bg-accent-container text-on-accent-container border border-outline-variant'
                  : 'bg-surface-container text-on-surface-variant border border-outline-variant';

            const subCls =
              stage.state === 'active' && stage.label === 'Verify & Close'
                ? 'text-on-accent-container'
                : stage.state === 'done' && stage.label === 'Verify & Close'
                  ? 'text-primary'
                  : 'text-on-surface-variant';

            return (
              <div key={stage.label} className="flex items-center gap-gutter-sm">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${circleCls}`}
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {stage.icon}
                  </span>
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="text-label-lg text-on-surface whitespace-nowrap">
                    {stage.label}
                  </span>
                  <span className={`text-body-sm truncate ${subCls}`}>{stage.sub}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: Resolution Verification / Department Action + Activity Timeline */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Verification or Staff Update Card */}
          <article className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            {complaint.status === 'Verify Fix' ? (
              <>
                <div className="flex items-start gap-gutter-md">
                  <span className="material-symbols-outlined text-primary text-headline-md shrink-0" aria-hidden="true">
                    verified
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-headline text-headline-md text-on-surface">
                      Confirm Resolution
                    </h2>
                    <p className="text-body-md text-on-surface-variant">
                      {complaint.department} ({complaint.assignedStaff}) reported:{' '}
                      &ldquo;
                      {complaint.resolutionNote ||
                        'Issue has been resolved and verified on-site.'}
                      &rdquo;
                    </p>
                  </div>
                </div>

                {feedback && (
                  <div
                    role="status"
                    className={`rounded-[8px] px-gutter-md py-gutter-sm border border-outline-variant flex items-center gap-gutter-sm ${
                      feedback.type === 'error'
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-lg shrink-0" aria-hidden="true">
                      task_alt
                    </span>
                    <span className="text-body-md">{feedback.text}</span>
                  </div>
                )}

                {!isStaffOrAdmin && (
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Reopen reason (only needed if issue is not fixed)
                    </span>
                    <input
                      type="text"
                      disabled={isUpdating}
                      value={reopenNote}
                      onChange={(e) => setReopenNote(e.target.value)}
                      placeholder="e.g. Wi-Fi still disconnects in Lab 04..."
                      className="w-full px-gutter-md py-2 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                )}

                <footer className="pt-gutter-md border-t border-outline-variant flex flex-wrap items-center justify-end gap-gutter-md">
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={handleReopen}
                    className="inline-flex items-center justify-center px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant font-label hover:bg-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <span className="text-label-lg">Issue Not Fixed</span>
                  </button>
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={handleVerifyClose}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-[8px] bg-primary text-on-primary font-label hover:bg-primary-container transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="text-label-lg">
                      {isUpdating ? 'Updating...' : 'Verify & Close Ticket'}
                    </span>
                  </button>
                </footer>
              </>
            ) : complaint.status === 'Verified & Closed' ? (
              <>
                <div className="flex items-start gap-gutter-md">
                  <span className="material-symbols-outlined text-primary text-headline-md shrink-0" aria-hidden="true">
                    task_alt
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-headline text-headline-md text-on-surface">
                      Resolution Verified &amp; Closed
                    </h2>
                    <p className="text-body-md text-on-surface-variant">
                      {complaint.resolutionNote ||
                        `Resolution confirmed by reporter and closed by ${complaint.department}.`}
                    </p>
                  </div>
                </div>

                {feedback && (
                  <div
                    role="status"
                    className={`rounded-[8px] px-gutter-md py-gutter-sm border border-outline-variant flex items-center gap-gutter-sm ${
                      feedback.type === 'error'
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-lg shrink-0" aria-hidden="true">
                      task_alt
                    </span>
                    <span className="text-body-md">{feedback.text}</span>
                  </div>
                )}

                <footer className="pt-gutter-md border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                  <span className="text-body-sm text-on-surface-variant">
                    Need further assistance on this issue?
                  </span>
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={handleReopen}
                    className="inline-flex items-center justify-center px-gutter-md py-2 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant font-label hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <span className="text-label-lg">
                      {isUpdating ? 'Reopening...' : 'Reopen Ticket'}
                    </span>
                  </button>
                </footer>
              </>
            ) : (
              <>
                <div className="flex items-start gap-gutter-md">
                  <span className="material-symbols-outlined text-primary text-headline-md shrink-0" aria-hidden="true">
                    engineering
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-headline text-headline-md text-on-surface">
                      {isStaffOrAdmin ? 'Department Action & Resolution' : 'Active Investigation'}
                    </h2>
                    <p className="text-body-md text-on-surface-variant">
                      {complaint.description}
                    </p>
                  </div>
                </div>

                {feedback && (
                  <div
                    role="status"
                    className={`rounded-[8px] px-gutter-md py-gutter-sm border border-outline-variant flex items-center gap-gutter-sm ${
                      feedback.type === 'error'
                        ? 'bg-error-container text-on-error-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-lg shrink-0" aria-hidden="true">
                      task_alt
                    </span>
                    <span className="text-body-md">{feedback.text}</span>
                  </div>
                )}

                {isStaffOrAdmin ? (
                  <form onSubmit={handleStaffResolve} className="flex flex-col gap-gutter-md pt-gutter-sm border-t border-outline-variant">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-lg text-on-surface">
                        Resolution Note for Reporter
                      </span>
                      <textarea
                        rows={2}
                        disabled={isUpdating}
                        value={staffNote}
                        onChange={(e) => setStaffNote(e.target.value)}
                        placeholder="Describe the repair or fix completed..."
                        className="w-full px-gutter-md py-2 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-end gap-gutter-md">
                      {complaint.status !== 'In Progress' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={handleStaffProgress}
                          className="inline-flex items-center justify-center px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant font-label hover:bg-surface-container-low cursor-pointer whitespace-nowrap disabled:opacity-60"
                        >
                          <span className="text-label-lg">Mark In Progress</span>
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={isUpdating}
                        className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-[8px] bg-primary text-on-primary font-label hover:bg-primary-container cursor-pointer whitespace-nowrap disabled:opacity-60"
                      >
                        <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                          check_circle
                        </span>
                        <span className="text-label-lg">
                          {isUpdating ? 'Saving...' : 'Mark as Resolved'}
                        </span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleFollowUpSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm pt-gutter-md border-t border-outline-variant">
                    <input
                      type="text"
                      value={followUpNote}
                      onChange={(e) => setFollowUpNote(e.target.value)}
                      placeholder="Add a follow-up update or room detail for the assigned team..."
                      className="flex-1 px-gutter-md py-2 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-[8px] bg-primary text-on-primary font-label hover:bg-primary-container cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span className="text-label-lg">Post Update</span>
                    </button>
                  </form>
                )}
              </>
            )}
          </article>

          {/* Activity Timeline */}
          <section className="rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface">Activity Log</h2>
            <ul className="flex flex-col gap-gutter-md">
              {complaint.timeline.map((item, idx) => (
                <li
                  key={`${item.time}-${idx}`}
                  className="flex items-start gap-gutter-md pb-gutter-md border-b last:border-b-0 last:pb-0 border-outline-variant"
                >
                  <span
                    className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-headline text-title-md text-on-surface">
                      {item.title}
                    </span>
                    <span className="text-body-md text-on-surface-variant">{item.detail}</span>
                    <span className="text-body-sm text-on-surface-variant tabular-nums">
                      {item.time}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right: Ticket Metadata */}
        <aside className="lg:col-span-4 rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-md text-on-surface">Ticket Details</h2>
          <dl className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="text-body-sm text-on-surface-variant">Category</dt>
              <dd className="text-label-sm text-on-surface text-right">{complaint.category}</dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="text-body-sm text-on-surface-variant">Priority</dt>
              <dd>
                <PriorityBadge priority={complaint.priority} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="text-body-sm text-on-surface-variant">Department</dt>
              <dd className="text-label-sm text-primary text-right">{complaint.department}</dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="text-body-sm text-on-surface-variant">Assigned Staff</dt>
              <dd className="text-body-md text-on-surface text-right">
                {complaint.assignedStaff}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="text-body-sm text-on-surface-variant">Location</dt>
              <dd className="text-body-md text-on-surface text-right">{complaint.location}</dd>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <dt className="text-body-sm text-on-surface-variant">Reporter</dt>
              <dd className="text-body-sm text-on-surface text-right">{complaint.reporter}</dd>
            </div>
          </dl>

          {complaint.hasEvidence && (
            <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-on-surface-variant">Attached Evidence</span>
              {!isPdfEvidence && (complaint.evidenceUrl || complaint.id === 'SCMS-2026-0142') ? (
                <CampusImage
                  src={complaint.evidenceUrl || LAB_HDMI_EVIDENCE_IMAGE}
                  alt={`${complaint.title} evidence photo`}
                  fallbackLabel={complaint.evidenceName || 'Evidence Attachment'}
                  className="w-full h-40 object-cover rounded-[8px] border border-outline-variant"
                />
              ) : (
                <div className="rounded-[8px] bg-surface-container-low border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className="material-symbols-outlined text-primary shrink-0" aria-hidden="true">
                      description
                    </span>
                    <span className="text-body-sm text-on-surface truncate">
                      {complaint.evidenceName || 'Attached document'}
                    </span>
                  </div>
                  {complaint.evidenceUrl && (
                    <a
                      href={complaint.evidenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-label-sm font-label text-primary hover:underline shrink-0"
                    >
                      Open
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}