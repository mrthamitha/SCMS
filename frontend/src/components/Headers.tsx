import type { AppRoute, UserProfile } from '../types';

export function AuthHeader({
  mode,
  onNavigate,
}: {
  mode: 'login' | 'register';
  onNavigate: (route: AppRoute) => void;
}) {
  return (
    <header className="bg-surface-container-lowest border-b border-outline-variant">
      <div className="max-w-6xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="flex items-center gap-gutter-sm text-left rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="w-10 h-10 rounded-[8px] bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              school
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-on-surface leading-tight whitespace-nowrap">
              CINEC Campus
            </span>
            <span className="text-body-sm text-on-surface-variant whitespace-nowrap">
              Smart Complaint Management System
            </span>
          </div>
        </button>

        <nav aria-label="Portal navigation" className="flex items-center gap-gutter-md">
          <span className="text-body-md text-on-surface-variant hidden sm:inline whitespace-nowrap">
            {mode === 'login' ? 'New to SCMS?' : 'Already registered?'}
          </span>
          <button
            type="button"
            onClick={() => onNavigate(mode === 'login' ? 'register' : 'login')}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-[8px] bg-surface-container-lowest text-primary border border-outline-variant font-label hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="text-label-lg">
              {mode === 'login' ? 'Register account' : 'Sign in'}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}

export function AppHeader({
  route,
  user,
  onNavigate,
  onLogout,
}: {
  route: AppRoute;
  user: UserProfile;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
}) {
  const navItems: { id: AppRoute; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'submit', label: 'Submit Complaint' },
    { id: 'detail', label: 'Track Complaint' },
    { id: 'queue', label: 'Department Queue' },
  ];

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .replace(/\./g, '') || 'SC';

  return (
    <header className="bg-surface-container-lowest border-b border-outline-variant sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-gutter-sm text-left rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer shrink-0"
        >
          <div className="w-10 h-10 rounded-[8px] bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              school
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-on-surface leading-tight whitespace-nowrap">
              CINEC Campus
            </span>
            <span className="text-body-sm text-on-surface-variant whitespace-nowrap">
              Smart Complaint Management System
            </span>
          </div>
        </button>

        <nav aria-label="Primary navigation" className="flex items-center gap-gutter-xs overflow-x-auto">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`px-gutter-md py-2 rounded-[8px] font-label transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                }`}
              >
                <span className="text-label-lg">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <div className="flex items-center gap-gutter-sm px-gutter-sm py-1.5 rounded-[8px] bg-surface-container-low border border-outline-variant">
            <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="text-label-sm">{initials}</span>
            </div>
            <div className="hidden md:flex flex-col">
              <span className="text-label-sm text-on-surface leading-tight whitespace-nowrap">
                {user.name}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant leading-tight whitespace-nowrap tabular-nums">
                {user.shortId}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest relative z-10">
      <div className="max-w-6xl mx-auto px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
        <span className="text-body-sm text-on-surface-variant">
          CINEC Campus — Millennium Drive, IT Park, Malabe
        </span>
        <span className="text-body-sm text-on-surface-variant">
          Smart Complaint Management System (SCMS)
        </span>
      </div>
    </footer>
  );
}
