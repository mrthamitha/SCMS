import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { inferSmartRouting } from '../data/mockData';
import type {
  AppRoute,
  CampusLocationKey,
  ComplaintPriority,
  ImpactLevelKey,
} from '../types';
import { PriorityBadge } from './Badges';

export function SubmitComplaintPage({
  onNavigate,
  onCreateComplaint,
}: {
  onNavigate: (route: AppRoute) => void;
  onCreateComplaint: (payload: {
    title: string;
    description: string;
    location: string;
    category: string;
    department: string;
    assignedStaff: string;
    priority: ComplaintPriority;
    evidenceUrl?: string;
    evidenceName?: string;
  }) => string;
}) {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState<CampusLocationKey>('it-lab');
  const [impact, setImpact] = useState<ImpactLevelKey>('disruptive');
  const [desc, setDesc] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<{
    name: string;
    sizeLabel: string;
    dataUrl?: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'info';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const routing = inferSmartRouting(location, impact, title);

  function processFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        text: 'Selected file exceeds the 10 MB limit.',
      });
      return;
    }
    const sizeLabel =
      file.size < 1024 * 1024
        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
        : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setEvidenceFile({
          name: file.name,
          sizeLabel,
          dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setEvidenceFile({
        name: file.name,
        sizeLabel,
      });
    }
    setFeedback(null);
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    processFile(e.target.files?.[0]);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please enter a complaint title and detailed description.',
      });
      return;
    }

    const createdId = onCreateComplaint({
      title: title.trim(),
      description: desc.trim(),
      location: routing.locationLabel,
      category: routing.category,
      department: routing.department,
      assignedStaff: routing.assignedStaff,
      priority: routing.priority,
      evidenceUrl: evidenceFile?.dataUrl,
      evidenceName: evidenceFile?.name,
    });

    setFeedback({
      type: 'info',
      text: `Complaint ${createdId} submitted and auto-assigned to ${routing.department}. Opening tracker...`,
    });
  }

  return (
    <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-gutter-xs text-primary font-label self-start hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            arrow_back
          </span>
          <span className="text-label-sm">Back to Dashboard</span>
        </button>
        <h1 className="font-headline text-headline-lg text-on-surface text-balance">
          Submit a Campus Complaint
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Describe the issue clearly. SCMS automatically categorizes, prioritizes, and routes your complaint to the right CINEC department.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: Complaint Form */}
        <section className="lg:col-span-8 rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-xl">
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">Complaint Title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Lab 04 network switch disconnected before lecture"
                className="w-full px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
              />
              <span className="text-body-sm text-on-surface-variant">
                Keep it short and specific so the smart router detects urgency accurately
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Campus Location</span>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value as CampusLocationKey)}
                  className="w-full px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
                >
                  <option value="it-lab">IT Block &amp; Computer Labs</option>
                  <option value="library">Main Library</option>
                  <option value="engineering">Engineering Workshops</option>
                  <option value="auditorium">Auditorium &amp; Lecture Halls</option>
                  <option value="cafeteria">Cafeteria &amp; Common Areas</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Impact Level</span>
                <select
                  value={impact}
                  onChange={(e) => setImpact(e.target.value as ImpactLevelKey)}
                  className="w-full px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
                >
                  <option value="blocking">Blocking classes or exams</option>
                  <option value="disruptive">Disruptive to daily study</option>
                  <option value="minor">Minor facility improvement</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Detailed Description
              </span>
              <textarea
                rows={4}
                required
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Describe what happened, when it started, and any room or equipment IDs..."
                className="w-full px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change"
              />
            </label>

            {/* Evidence Upload Box */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Supporting Photo or Document (Optional)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,application/pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
              {evidenceFile ? (
                <div className="rounded-[8px] bg-surface-container-low border border-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md min-w-0">
                    {evidenceFile.dataUrl ? (
                      <img
                        src={evidenceFile.dataUrl}
                        alt="Uploaded complaint evidence preview"
                        className="w-16 h-12 object-cover rounded-sm border border-outline-variant shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-sm bg-surface-container-lowest border border-outline-variant flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-primary" aria-hidden="true">
                          description
                        </span>
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-lg text-on-surface truncate">
                        {evidenceFile.name}
                      </span>
                      <span className="text-body-sm text-on-surface-variant">
                        {evidenceFile.sizeLabel} · Attached to complaint
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEvidenceFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="px-gutter-sm py-1.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-label-sm text-primary hover:bg-surface-container cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`rounded-[8px] border border-dashed p-gutter-lg flex flex-col items-center justify-center gap-gutter-xs text-center cursor-pointer transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isDragging
                      ? 'bg-secondary-container/50 border-primary'
                      : 'bg-surface-container-low border-outline-variant hover:border-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
                    upload_file
                  </span>
                  <span className="text-body-md text-on-surface">
                    Drop a photo or screenshot here, or browse files
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    PNG, JPG, or PDF up to 10 MB
                  </span>
                </div>
              )}
            </div>

            {feedback && (
              <div
                role={feedback.type === 'error' ? 'alert' : 'status'}
                className={`rounded-[8px] px-gutter-md py-gutter-sm border border-outline-variant flex items-center gap-gutter-sm ${
                  feedback.type === 'error'
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-secondary-container text-on-secondary-container'
                }`}
              >
                <span className="material-symbols-outlined text-body-lg shrink-0" aria-hidden="true">
                  {feedback.type === 'error' ? 'error' : 'check_circle'}
                </span>
                <span className="text-body-md">{feedback.text}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-gutter-md pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant font-label hover:bg-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="text-label-lg">Cancel</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-[8px] bg-primary text-on-primary font-label hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  send
                </span>
                <span className="text-label-lg">Submit Complaint</span>
              </button>
            </div>
          </form>
        </section>

        {/* Right: Live Smart Auto-Routing Preview */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
          <article className="rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-accent text-body-lg" aria-hidden="true">
                auto_awesome
              </span>
              <h2 className="font-headline text-title-md text-on-surface">
                Smart Routing Preview
              </h2>
            </div>
            <p className="text-body-sm text-on-surface-variant">
              SCMS analyzes your title and location to classify and assign your ticket automatically.
            </p>

            <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="text-body-sm text-on-surface-variant">Detected Category</span>
                <span className="text-label-sm text-on-surface bg-surface-container-low px-gutter-sm py-1 rounded-full border border-outline-variant whitespace-nowrap">
                  {routing.category}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="text-body-sm text-on-surface-variant">Priority Level</span>
                <PriorityBadge priority={routing.priority} />
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="text-body-sm text-on-surface-variant">Assigned Dept</span>
                <span className="text-label-sm text-primary text-right">
                  {routing.department}
                </span>
              </div>
            </div>
          </article>

          <article className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-title-md text-on-surface">What happens next?</h3>
            <p className="text-body-sm text-on-surface-variant">
              Once submitted, you receive a tracking ID and real-time updates. Tickets close only after you verify the resolution.
            </p>
          </article>
        </aside>
      </div>
    </main>
  );
}
