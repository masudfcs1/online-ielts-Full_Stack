import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shield,
  X,
} from 'lucide-react';
import type { NavGroup } from '@/constants/navigation';
import { ROLE_LABELS } from '@/constants/app';
import { useAppDispatch, useAppSelector } from '@/app/hooks/redux';
import { setMobileNavOpen, toggleSidebar } from '@/app/store/uiSlice';
import { useLogoutMutation } from '@/services/api/authApi';
import { canAccessAdminPanel, canAccessSuperadminPanel } from '@/utils/rbac';
import { cn, resolveAssetUrl } from '@/utils/format';
import { Badge, BrandLogo, BrandMark, DashboardSkeleton } from '@/components/common';
import { prefetchPortalChunks, prefetchRouteByPath } from '@/routes/routeLoaders';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface DashboardShellProps {
  panelTitle: string;
  panelTone: 'brand' | 'mint' | 'slate';
  navGroups: NavGroup[];
  profilePath: string;
  notificationsPath?: string;
}

export function DashboardShell({
  panelTitle,
  panelTone,
  navGroups,
  profilePath,
  notificationsPath,
}: DashboardShellProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const mobileOpen = useAppSelector((state) => state.ui.mobileNavOpen);
  const [navFilter, setNavFilter] = useState('');
  const [logout, { isLoading: loggingOut }] = useLogoutMutation();

  const portalRoot: '/app' | '/admin' | '/superadmin' = location.pathname.startsWith('/superadmin')
    ? '/superadmin'
    : location.pathname.startsWith('/admin')
      ? '/admin'
      : '/app';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => prefetchPortalChunks(portalRoot));
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => prefetchPortalChunks(portalRoot), 200);
    return () => window.clearTimeout(timer);
  }, [portalRoot]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const filteredGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.toLowerCase().includes(navFilter.trim().toLowerCase())
      ),
    }))
    .filter((group) => group.items.length > 0);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
        <Link to="/" className="min-w-0">
          {collapsed ? <BrandMark className="h-9 w-9 shrink-0 shadow-sm" /> : <BrandLogo />}
        </Link>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle sidebar width"
          className="hidden lg:inline-flex h-8 w-8 text-muted-foreground hover:text-foreground"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => dispatch(setMobileNavOpen(false))}
          aria-label="Close mobile menu"
          className="lg:hidden h-8 w-8 text-muted-foreground"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {!collapsed && (
        <div className="px-3 pt-3 pb-2 space-y-2 border-b border-slate-100">
          <Badge tone={panelTone} className="w-full justify-center py-1">
            {panelTitle}
          </Badge>
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 z-10" />
            <Input
              type="search"
              value={navFilter}
              onChange={(e) => setNavFilter(e.target.value)}
              placeholder="Jump to module..."
              aria-label="Filter navigation menu"
              className="h-8 pl-8 pr-2.5 bg-muted/50 text-xs"
            />
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto exam-scroll px-2.5 py-3 space-y-4" aria-label={panelTitle}>
        {filteredGroups.map((group) => (
          <div key={group.heading} className="space-y-1">
            {!collapsed && (
              <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.heading}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onMouseEnter={() => prefetchRouteByPath(item.to)}
                  onFocus={() => prefetchRouteByPath(item.to)}
                  onPointerDown={() => prefetchRouteByPath(item.to)}
                  onClick={() => dispatch(setMobileNavOpen(false))}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors',
                      isActive
                        ? 'bg-brand-50 text-brand-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                      collapsed && 'justify-center px-2'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-2 shrink-0">
        {!collapsed && (canAccessAdminPanel(user?.role) || canAccessSuperadminPanel(user?.role)) && (
          <div className="flex flex-wrap gap-1.5">
            <Link
              to="/app"
              className="flex-1 text-center py-1 rounded bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700"
            >
              Student
            </Link>
            {canAccessAdminPanel(user?.role) && (
              <Link
                to="/admin"
                className="flex-1 text-center py-1 rounded bg-slate-100 hover:bg-slate-200 text-[11px] font-medium text-slate-700"
              >
                Admin
              </Link>
            )}
            {canAccessSuperadminPanel(user?.role) && (
              <Link
                to="/superadmin"
                className="flex-1 text-center py-1 rounded bg-slate-900 text-white text-[11px] font-medium"
              >
                Superadmin
              </Link>
            )}
          </div>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={loggingOut}
          onClick={() => void handleLogout()}
          className={cn(
            'w-full justify-start gap-2 px-2.5 text-xs font-medium text-destructive hover:bg-destructive/10 hover:text-destructive',
            collapsed && 'justify-center'
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>}
        </Button>
      </div>
    </div>
  );

  const avatarSrc = resolveAssetUrl(user?.avatar);

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => dispatch(setMobileNavOpen(false))}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => dispatch(setMobileNavOpen(true))}
              aria-label="Open navigation menu"
              className="lg:hidden text-muted-foreground shrink-0"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium uppercase tracking-wider truncate">
                {panelTitle}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                Welcome back, {user?.name || user?.username || user?.email || 'Member'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              to="/demo"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Public Demos
            </Link>

            {notificationsPath && (
              <Link
                to={notificationsPath}
                onMouseEnter={() => prefetchRouteByPath(notificationsPath)}
                aria-label="Notifications"
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
              </Link>
            )}

            <Link
              to={profilePath}
              onMouseEnter={() => prefetchRouteByPath(profilePath)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-border hover:bg-muted/50 transition-colors"
            >
              <Avatar className="h-7 w-7 border border-border">
                {avatarSrc && <AvatarImage src={avatarSrc} alt={user?.name || 'Profile'} />}
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                  {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-left leading-tight">
                <span className="block text-xs font-semibold text-slate-900 max-w-[120px] truncate">
                  {user?.name || user?.email}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500">
                  <Shield className="h-2.5 w-2.5 text-brand-600" />
                  {user?.role ? ROLE_LABELS[user.role] || user.role : 'Member'}
                </span>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
            </Link>

            <Button
              type="button"
              size="icon"
              variant="ghost"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              aria-label="Sign out"
              title="Sign Out"
              className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Suspense key={location.pathname} fallback={<DashboardSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
