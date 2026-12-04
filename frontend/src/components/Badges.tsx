import { useState } from 'react';
import type { ComplaintPriority, ComplaintStatus } from '../types';

export function PriorityBadge({ priority }: { priority: ComplaintPriority }) {
  const cls =
    priority === 'High'
      ? 'bg-error-container text-on-error-container'
      : priority === 'Medium'
        ? 'bg-accent-container text-on-accent-container'
        : 'bg-surface-container text-on-surface-variant';

  const icon =
    priority === 'High'
      ? 'priority_high'
      : priority === 'Medium'
        ? 'remove'
        : 'arrow_downward';

  return (
    <span
      className={`inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full text-label-sm whitespace-nowrap shrink-0 ${cls}`}
    >
      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
        {icon}
      </span>
      <span>{priority}</span>
    </span>
  );
}

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const cls =
    status === 'Verify Fix'
      ? 'bg-accent-container text-on-accent-container'
      : status === 'Reopened'
        ? 'bg-error-container text-on-error-container'
        : status === 'In Progress' || status === 'Verified & Closed'
          ? 'bg-secondary-container text-on-secondary-container'
          : 'bg-surface-container text-on-surface-variant';

  const icon =
    status === 'Verify Fix'
      ? 'fact_check'
      : status === 'Reopened'
        ? 'replay'
        : status === 'Verified & Closed'
          ? 'check_circle'
          : status === 'In Progress'
            ? 'engineering'
            : 'assignment_ind';

  return (
    <span
      className={`inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full text-label-sm whitespace-nowrap shrink-0 ${cls}`}
    >
      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
        {icon}
      </span>
      <span>{status}</span>
    </span>
  );
}

export function CampusImage({
  src,
  alt,
  className,
  fallbackLabel,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-container-low via-surface-container to-secondary-container text-on-secondary-container p-4 text-center ${className ?? ''}`}
      >
        <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">
          apartment
        </span>
        {fallbackLabel && (
          <span className="text-label-sm text-on-surface-variant">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
