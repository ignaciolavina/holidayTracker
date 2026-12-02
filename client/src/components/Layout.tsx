import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, CalendarDays, Home, Inbox, Info, LogOut, Menu, Moon, Settings2, ShieldCheck, Sun, User, Users, X, Plane } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useInbox } from '@/lib/queries';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown';
import { NotificationBell } from './NotificationBell';
import { TooltipProvider } from '@/components/ui/tooltip';

const NAV: Array<{ to: string; label: string; icon: typeof Home; end?: boolean; id: string }> = [
  { to: '/', label: 'Inicio', icon: Home, end: true, id: 'home' },
  { to: '/requests/new', label: 'Solicitar', icon: Plane, id: 'request' },
  { to: '/calendar', label: 'Mi calendario', icon: CalendarDays, id: 'calendar' },
  { to: '/team', label: 'Equipo', icon: Users, id: 'team' },
  { to: '/notifications', label: 'Notificaciones', icon: Bell, id: 'notifications' },
  { to: '/informacion', label: 'Información', icon: Info, id: 'info' },
  { to: '/profile', label: 'Perfil', icon: Settings2, id: 'profile' },
];

export function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const inbox = useInbox(user?.role === 'admin');
  if (!user) return null;
  const showInbox = !!inbox.data?.hasTeam;
  const inboxCount = inbox.data?.pending.length ?? 0;
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn('flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white', isActive && 'bg-white/15 text-white shadow-[inset_3px_0_0_0_#fff]');

  const inboxLink = showInbox && (
    <NavLink to="/peticiones" data-testid="nav-inbox" onClick={() => setOpen(false)} className={linkClass}>
      <Inbox className="h-4 w-4" aria-hidden /> Peticiones
      {inboxCount > 0 && (
        <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[11px] font-bold leading-none text-brand" aria-label={`${inboxCount} pendientes`}>
          {inboxCount}
        </span>
      )}
    </NavLink>
  );

  const links = (
    <nav aria-label="Principal" className="flex flex-col gap-1 p-3">
      {NAV.map(({ to, label, icon: Icon, end, id }) => (
        <span key={to} className="contents">
          <NavLink to={to} end={end} data-testid={`nav-${id}`} onClick={() => setOpen(false)} className={linkClass}>
            <Icon className="h-4 w-4" aria-hidden /> {label}
          </NavLink>
          {id === 'home' && inboxLink}
        </span>
      ))}
      {user.role === 'admin' && (
        <NavLink
          to="/admin"
          data-testid="nav-admin"
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            cn('flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white', isActive && 'bg-white/15 text-white shadow-[inset_3px_0_0_0_#fff]')
          }
        >
          <ShieldCheck className="h-4 w-4" aria-hidden /> Administración
        </NavLink>
      )}
    </nav>
  );

  return (
    <TooltipProvider delayDuration={150}>
      <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr]">
        <aside className="bg-brand-gradient sticky top-0 hidden h-screen flex-col text-white md:flex">
          <Link to="/" className="flex h-16 items-center gap-3 px-5">
            <span className="brand-mark"><CalendarDays className="h-5 w-5" aria-hidden /></span>
            <span className="leading-tight">
              <span className="block text-base font-semibold">b-HolidayTracker</span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-white/60">Bemycar</span>
            </span>
          </Link>
          <div className="mx-4 border-t border-white/15" />
          <div className="flex-1">{links}</div>
          <p className="px-5 py-4 text-[11px] text-white/50">© Bemycar · Gestión de vacaciones</p>
        </aside>
        {open && (
          <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menú">
            <button aria-label="Cerrar menú" className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="bg-brand-gradient relative h-full w-64 text-white shadow-lg">
              <div className="flex h-16 items-center justify-between px-4">
                <span className="flex items-center gap-3">
                  <span className="brand-mark"><CalendarDays className="h-5 w-5" aria-hidden /></span>
                  <span className="font-semibold">b-HolidayTracker</span>
                </span>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" aria-label="Cerrar" onClick={() => setOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              {links}
            </div>
          </div>
        )}
        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-card/95 px-3 shadow-[0_1px_0_0_hsl(var(--border))] backdrop-blur sm:px-6">
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menú" data-testid="menu-toggle" onClick={() => setOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <span className="flex items-center gap-2 font-semibold text-brand md:hidden">
              <CalendarDays className="h-5 w-5" aria-hidden /> b-HolidayTracker
            </span>
            <div className="flex-1" />
            <NotificationBell />
            <Button variant="ghost" size="icon" onClick={toggle} aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} data-testid="theme-toggle">
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 px-2" data-testid="user-menu" aria-label="Menú de usuario">
                  <Avatar name={user.name} url={user.avatarUrl} />
                  <span className="hidden max-w-[10rem] truncate text-sm sm:inline">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate('/profile')}>
                  <User className="h-4 w-4" /> Mi perfil
                </DropdownMenuItem>
                <DropdownMenuItem
                  data-testid="logout"
                  onSelect={async () => {
                    await logout();
                    navigate('/login');
                  }}
                >
                  <LogOut className="h-4 w-4" /> Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 p-3 sm:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
