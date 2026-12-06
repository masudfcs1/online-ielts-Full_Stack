import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, LogOut } from 'lucide-react';
import { BrandLogo, Button, PageLoader } from '@/components/common';
import { Separator } from '@/components/ui/separator';
import { useAppSelector } from '@/app/hooks/redux';
import { useLogoutMutation } from '@/services/api/authApi';
import { getHomeRouteForRole } from '@/utils/format';

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinks = [
    { label: 'Features', to: '/#features' },
    { label: 'IELTS Modules', to: '/#modules' },
    { label: 'Demo Tests', to: '/demo' },
    { label: 'Pricing', to: '/pricing' },
    { label: 'FAQ', to: '/#faq' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-[0_1px_8px_rgba(15,23,42,0.025)] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="ScholarBand IELTS Home" className="shrink-0">
            <BrandLogo showSubtext />
          </Link>

          <nav
            className="hidden lg:flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50/80 px-2 py-1"
            aria-label="Main navigation"
          >
            {navLinks.map((item) =>
              item.to.startsWith('/#') ? (
                <a
                  key={item.label}
                  href={item.to}
                  className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                      isActive
                        ? 'bg-white text-brand-700 font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-950 hover:bg-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            {user ? (
              <>
                <Link to={getHomeRouteForRole(user.role)}>
                  <Button variant="primary" className="rounded-xl px-4" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Go to Dashboard
                  </Button>
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl px-3.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                  isLoading={loggingOut}
                  onClick={() => void handleLogout()}
                  leftIcon={<LogOut className="h-4 w-4" />}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="text-slate-700 hover:text-slate-950 rounded-xl">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" className="rounded-xl px-4 shadow-sm">
                    Get Started Free
                  </Button>
                </Link>
              </>
            )}
          </div>

          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-navigation"
            className="lg:hidden text-muted-foreground"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        <div
          id="public-mobile-navigation"
          hidden={!mobileOpen}
          className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 shadow-[0_16px_24px_-18px_rgba(15,23,42,0.35)]"
        >
          <nav aria-label="Mobile navigation" className="space-y-1">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.to}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3">
            {user ? (
              <>
                <Link to={getHomeRouteForRole(user.role)} onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Open Dashboard</Button>
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                  isLoading={loggingOut}
                  onClick={() => void handleLogout()}
                  leftIcon={<LogOut className="h-4 w-4" />}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Start Free Practice</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Suspense key={location.pathname} fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="bg-[#0B1324] text-slate-300 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo dark showSubtext />
            <p className="text-xs text-slate-400 leading-relaxed">
              Enterprise IELTS preparation platform for Academic &amp; General Training candidates,
              instructors, and academic institutions.
            </p>
            <p className="text-[11px] text-slate-500">
              Disclaimer: Independent IELTS preparation tool. Not affiliated with IDP, British Council, or Cambridge Assessment English.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Public Demos
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/demo/reading" className="hover:text-white">Reading Sample Workspace</Link></li>
              <li><Link to="/demo/listening" className="hover:text-white">Listening Sample Player</Link></li>
              <li><Link to="/demo/writing" className="hover:text-white">Writing &amp; AI Feedback Demo</Link></li>
              <li><Link to="/demo/speaking" className="hover:text-white">Speaking Studio Demo</Link></li>
              <li><Link to="/demo/mock-test" className="hover:text-white">Mock Exam Preview</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Platform Access
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-white">Student &amp; Admin Sign In</Link></li>
              <li><Link to="/register" className="hover:text-white">Create Student Account</Link></li>
              <li><Link to="/verify-email" className="hover:text-white">Verify Email Token</Link></li>
              <li><Link to="/pricing" className="hover:text-white">Subscription Plans (BDT / USD)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Support &amp; Policies
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/terms" className="hover:text-white">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-white">Privacy &amp; Data Security</Link></li>
              <li className="text-slate-400 text-xs pt-2">
                Support: support@scholarband.example
                <br />
                Dhaka &amp; Global Remote Support
              </li>
            </ul>
          </div>
        </div>
        <Separator className="bg-slate-800/80" />
        <div className="py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} ScholarBand IELTS Platform. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
