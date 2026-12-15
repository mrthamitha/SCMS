
import { useState, type FormEvent } from 'react';
import { CAMPUS_BG_IMAGE } from '../data/mockData';
import cinecCampus from "../assets/images/CINEC Campus.png";
import type { AppRoute, UserRole } from '../types';
import { CampusImage } from './Badges';

const FACULTY_LABELS: Record<string, string> = {
  computing: 'Faculty of Computing',
  engineering: 'Faculty of Engineering & Technology',
  maritime: 'Faculty of Maritime Sciences',
  management: 'Faculty of Management & Social Sciences',
  facilities: 'Administration & Facilities',
};

export function RegisterPage({
  onNavigate,
  onRegister,
}: {
  onNavigate: (route: AppRoute) => void;
  onRegister: (data: {
    name: string;
    regId: string;
    email: string;
    password: string;
    role: UserRole;
    faculty: string;
  }) => Promise<void>;
}) {
  const [role, setRole] = useState<'student' | 'staff'>('student');
  const [name, setName] = useState('');
  const [regId, setRegId] = useState('');
  const [email, setEmail] = useState('');
  const [faculty, setFaculty] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'info';
    text: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    if (!name.trim() || !regId.trim() || !email.trim() || !faculty || !password) {
      setFeedback({
        type: 'error',
        text: 'Please complete all required CINEC registration fields.',
      });
      return;
    }

    if (password.length < 8) {
      setFeedback({
        type: 'error',
        text: 'Password must be at least 8 characters long.',
      });
      return;
    }

    if (password !== confirmPassword) {
      setFeedback({
        type: 'error',
        text: 'Passwords do not match. Please re-enter them.',
      });
      return;
    }

    if (!acceptedTerms) {
      setFeedback({
        type: 'error',
        text: 'Please confirm your CINEC Campus identity details and accept the guidelines.',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setFeedback(null);

      await onRegister({
        name: name.trim(),
        regId: regId.trim(),
        email: email.trim(),
        password,
        role,
        faculty: FACULTY_LABELS[faculty] ?? 'Faculty of Computing',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Registration failed. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex-1 flex items-center justify-center px-gutter-lg py-gutter-xl overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <CampusImage
          src={CAMPUS_BG_IMAGE}
          alt=""
          className="w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-surface/75" />
      </div>

      <div className="relative z-10 w-full max-w-5xl rounded-md bg-surface-container-lowest border border-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12">

        {/* Left Column: Registration Form */}
        <section className="lg:col-span-7 p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              Create SCMS account
            </h1>
            <p className="text-body-md text-on-surface-variant text-pretty">
              Register with your CINEC Campus details so complaints route directly to the right faculty or department.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Account type"
            className="grid grid-cols-2 gap-gutter-xs p-1 rounded-[8px] bg-surface-container-low border border-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              aria-controls="register-form"
              onClick={() => setRole('student')}
              className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-sm font-label transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer ${
                role === 'student'
                  ? 'bg-surface-container-lowest text-primary border border-outline-variant'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                school
              </span>
              <span className="text-label-lg">Student</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={role === 'staff'}
              aria-controls="register-form"
              onClick={() => setRole('staff')}
              className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-sm font-label transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer ${
                role === 'staff'
                  ? 'bg-surface-container-lowest text-primary border border-outline-variant'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                badge
              </span>
              <span className="text-label-lg">Staff / Lecturer</span>
            </button>
          </div>

          <form
            id="register-form"
            onSubmit={handleSubmit}
            className="flex flex-col gap-gutter-md"
            noValidate
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Full name</span>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. N. P. Chandrarathna"
                  className="w-full px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change disabled:opacity-60"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  {role === 'staff' ? 'Staff Employee ID' : 'CINEC Registration No.'}
                </span>
                <input
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={regId}
                  onChange={(e) => setRegId(e.target.value)}
                  placeholder={role === 'staff' ? 'EMP/IT/0241' : 'OTH/IT/IT_IFLS_001/B004/0015'}
                  className="w-full px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change disabled:opacity-60"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">CINEC Email</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-outline text-body-lg absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    disabled={isSubmitting}
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={role === 'staff' ? 'lecturer@cinec.edu' : 'student@cinec.edu'}
                    className="w-full pl-10 pr-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change disabled:opacity-60"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  Faculty / Department
                </span>
                <select
                  required
                  disabled={isSubmitting}
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  className="w-full px-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change disabled:opacity-60"
                >
                  <option value="" disabled>
                    Select faculty or unit
                  </option>
                  <option value="computing">Faculty of Computing</option>
                  <option value="engineering">Faculty of Engineering &amp; Technology</option>
                  <option value="maritime">Faculty of Maritime Sciences</option>
                  <option value="management">Faculty of Management &amp; Social Sciences</option>
                  <option value="facilities">Administration &amp; Facilities</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Password</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-outline text-body-lg absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    disabled={isSubmitting}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute right-1.5 inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      {showPw ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Confirm password</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-outline text-body-lg absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock_reset
                  </span>
                  <input
                    type={showConfirmPw ? 'text' : 'password'}
                    required
                    disabled={isSubmitting}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((prev) => !prev)}
                    aria-label="Toggle confirm password visibility"
                    className="absolute right-1.5 inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      {showConfirmPw ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>
            </div>

            <label className="inline-flex items-start gap-gutter-sm cursor-pointer pt-gutter-xs">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary accent-primary"
              />
              <span className="text-body-sm text-on-surface-variant">
                I confirm my CINEC Campus identity details are accurate and agree to the SCMS acceptable use guidelines.
              </span>
            </label>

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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-[8px] bg-primary text-on-primary font-label hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span
                className={`material-symbols-outlined text-body-lg ${isSubmitting ? 'animate-spin' : ''}`}
                aria-hidden="true"
              >
                {isSubmitting ? 'progress_activity' : 'person_add'}
              </span>
              <span className="text-label-lg">
                {isSubmitting ? 'Creating SCMS account...' : 'Create SCMS account'}
              </span>
            </button>

            <p className="text-body-md text-on-surface-variant text-center pt-gutter-xs">
              Already have an SCMS account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-label text-primary hover:underline cursor-pointer"
              >
                Sign in here
              </button>
            </p>
          </form>
        </section>

        {/* Right Column: Campus Onboarding & Verification Info */}
        <aside className="lg:col-span-5 bg-surface-container-low border-t lg:border-t-0 lg:border-l border-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <img
              src={cinecCampus}
              alt="CINEC Campus Malabe"
              className="w-full h-44 object-cover rounded-[8px] border border-outline-variant"
            />

            <div className="flex flex-col gap-gutter-xs">
              <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-1 rounded-full bg-accent-container text-on-accent-container">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  verified_user
                </span>
                <span className="text-label-sm">Verified Campus Access</span>
              </div>

              <h2 className="font-headline text-headline-md text-on-surface">
                Why your faculty &amp; ID matter
              </h2>

              <p className="text-body-md text-on-surface-variant text-pretty">
                Your registration profile lets SCMS route complaints to the right department without manual delays.
              </p>
            </div>

            <ul className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0" aria-hidden="true">
                  route
                </span>
                <span className="text-body-md text-on-surface">
                  Direct assignment to academic or facility units
                </span>
              </li>

              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0" aria-hidden="true">
                  notifications_active
                </span>
                <span className="text-body-md text-on-surface">
                  Email alerts on status and priority updates
                </span>
              </li>

              <li className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0" aria-hidden="true">
                  task_alt
                </span>
                <span className="text-body-md text-on-surface">
                  Confirm and verify when an issue is resolved
                </span>
              </li>
            </ul>
          </div>

          <article className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-body-lg" aria-hidden="true">
                support_agent
              </span>
              <h3 className="font-headline text-title-md text-on-surface">
                Need Registration Help?
              </h3>
            </div>

            <p className="text-body-sm text-on-surface-variant">
              New intake students whose IDs are not yet active can email{' '}
              <span className="font-mono text-mono-sm text-primary">scms-support@cinec.edu</span>
            </p>
          </article>
        </aside>
      </div>
    </main>
  );
}
