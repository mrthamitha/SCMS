
import { useState, type FormEvent } from 'react';
import type { AppRoute, UserRole } from '../types';
import cinecCampus from "../assets/images/CINEC Campus.png";

const ROLE_META: Record<
  UserRole,
  { label: string; placeholder: string; hint: string; demoId: string }
> = {
  student: {
    label: 'CINEC Registration No. or Email',
    placeholder: 'student@scms.com or OTH/IT/IT_IFLS_001/B004/0015',
    hint: 'Use your registered CINEC email or registration number',
    demoId: 'student@scms.com',
  },
  staff: {
    label: 'Staff ID or CINEC Email',
    placeholder: 'staff@scms.com or EMP/IT/0241',
    hint: 'Use your CINEC staff email or employee ID',
    demoId: 'staff@scms.com',
  },
  admin: {
    label: 'Department Admin Email',
    placeholder: 'admin@scms.com',
    hint: 'Authorized department coordinators and SCMS administrators',
    demoId: 'admin@scms.com',
  },
};

export function LoginPage({
  onNavigate,
  onLogin,
}: {
  onNavigate: (route: AppRoute) => void;
  onLogin: (
    role: UserRole,
    identifier: string,
    password: string,
    rememberDevice: boolean
  ) => Promise<void>;
}) {
  const [role, setRole] = useState<UserRole>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'info';
    text: string;
  } | null>(null);

  const meta = ROLE_META[role];

  function handleRoleChange(nextRole: UserRole) {
    setRole(nextRole);
    setFeedback(null);
  }

  function handleQuickFill() {
    setIdentifier(ROLE_META[role].demoId);
    setFeedback({
      type: 'info',
      text: `Filled seeded email (${ROLE_META[role].demoId}). Enter your account password to sign in.`,
    });
  }

  function handleForgotPassword() {
    setFeedback({
      type: 'info',
      text: 'Password reset link sent to your @cinec.edu email, or contact scms-support@cinec.edu.',
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    if (!identifier.trim() || !password.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please enter your email or registration number and password.',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      setFeedback(null);

      await onLogin(role, identifier.trim(), password, rememberDevice);
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Login failed. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex-1 flex items-center justify-center px-gutter-lg py-gutter-xl overflow-hidden bg-surface">

      <div className="relative z-10 w-full max-w-5xl rounded-md bg-surface-container-lowest border border-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12">

        {/* Left Column: Login Form */}
        <section className="lg:col-span-7 p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              Sign in to SCMS
            </h1>
            <p className="text-body-md text-on-surface-variant text-pretty">
              Access your CINEC complaint portal to submit issues, view department routing, and track resolutions.
            </p>
          </div>

          {/* Role-Tabbed Switcher */}
          <div className="flex flex-col gap-gutter-md">
            <div
              role="tablist"
              aria-label="User role"
              className="grid grid-cols-3 gap-gutter-xs p-1 rounded-[8px] bg-surface-container-low border border-outline-variant"
            >
              {(['student', 'staff', 'admin'] as UserRole[]).map((r) => {
                const selected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    role="tab"
                    id={`tab-${r}`}
                    aria-selected={selected}
                    aria-controls="login-form"
                    onClick={() => handleRoleChange(r)}
                    className={`px-gutter-md py-2 rounded-sm font-label capitalize transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-surface-container-lowest text-primary border border-outline-variant'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="text-label-lg">{r}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form
            id="login-form"
            onSubmit={handleSubmit}
            className="flex flex-col gap-gutter-md"
            noValidate
          >
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <label
                  htmlFor="identifier-input"
                  className="font-label text-label-lg text-on-surface"
                >
                  {meta.label}
                </label>
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="text-label-sm font-label text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  Fill seeded email
                </button>
              </div>

              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-outline text-body-lg absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  badge
                </span>
                <input
                  id="identifier-input"
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={meta.placeholder}
                  aria-describedby="identifier-hint"
                  className="w-full pl-10 pr-gutter-md py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change disabled:opacity-60"
                />
              </div>

              <span
                id="identifier-hint"
                className="text-body-sm text-on-surface-variant"
              >
                {meta.hint}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <label
                  htmlFor="password-input"
                  className="font-label text-label-lg text-on-surface"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-label-sm font-label text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer whitespace-nowrap shrink-0"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-outline text-body-lg absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  id="password-input"
                  type={showPw ? 'text' : 'password'}
                  required
                  disabled={isSubmitting}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-[8px] bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors duration-state-change ease-state-change disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPw((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-1.5 inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    {showPw ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-gutter-md pt-gutter-xs">
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary accent-primary"
                />
                <span className="text-body-md text-on-surface-variant">
                  Keep me signed in on this campus device
                </span>
              </label>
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
                <span
                  className="material-symbols-outlined text-body-lg shrink-0"
                  aria-hidden="true"
                >
                  {feedback.type === 'error' ? 'error' : 'info'}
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
                {isSubmitting ? 'progress_activity' : 'login'}
              </span>
              <span className="text-label-lg">
                {isSubmitting ? 'Signing in...' : 'Sign in to SCMS'}
              </span>
            </button>

            <p className="text-body-md text-on-surface-variant text-center pt-gutter-xs">
              First time using the complaint portal?{' '}
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="font-label text-primary hover:underline cursor-pointer"
              >
                Create an SCMS account
              </button>
            </p>
          </form>
        </section>

        {/* Right Column: Smart Lifecycle Overview */}
        <aside className="lg:col-span-5 bg-surface-container-low border-t lg:border-t-0 lg:border-l border-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <img
  src={cinecCampus}
  alt="CINEC Campus"
  className="w-full h-44 object-cover rounded-[8px] border border-outline-variant"
/>

            <div className="flex flex-col gap-gutter-xs">
              <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-1 rounded-full bg-accent-container text-on-accent-container">
                <span
                  className="material-symbols-outlined text-body-sm"
                  aria-hidden="true"
                >
                  auto_awesome
                </span>
                <span className="text-label-sm">
                  Automated Campus Routing
                </span>
              </div>

              <h2 className="font-headline text-headline-md text-on-surface">
                Faster, transparent resolution at CINEC
              </h2>

              <p className="text-body-md text-on-surface-variant text-pretty">
                Every complaint is automatically categorized, prioritized, and tracked until verified.
              </p>
            </div>

            <ul className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <li className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  category
                </span>
                <span className="text-body-md text-on-surface">
                  Smart categorization &amp; priority assignment
                </span>
              </li>

              <li className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  track_changes
                </span>
                <span className="text-body-md text-on-surface">
                  Real-time status tracking by department
                </span>
              </li>

              <li className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-primary text-body-lg mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  verified
                </span>
                <span className="text-body-md text-on-surface">
                  Resolution verification before ticket closure
                </span>
              </li>
            </ul>
          </div>

          <article className="rounded-[8px] bg-surface-container-lowest border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-primary text-body-lg"
                aria-hidden="true"
              >
                support_agent
              </span>
              <h3 className="font-headline text-title-md text-on-surface">
                Malabe IT Helpdesk
              </h3>
            </div>

            <p className="text-body-sm text-on-surface-variant">
              Having trouble accessing your student or staff account? Reach us at{' '}
              <span className="font-mono text-mono-sm text-primary">
                scms-support@cinec.edu
              </span>
            </p>
          </article>
        </aside>
      </div>
    </main>
  );
}
