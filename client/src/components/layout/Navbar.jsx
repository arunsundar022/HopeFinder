import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import Button from '../common/Button';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications({ enabled: !!user });
  const location = useLocation();

  const navLink = (to, label) => {
    const active = location.pathname === to;
    return (
      <Link
        to={to}
        className={`text-sm font-semibold transition-colors duration-150 ${
          active ? 'text-brand-600' : 'text-slate-500 hover:text-brand-700'
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
      <div className="container mx-auto px-4 max-w-6xl flex items-center justify-between h-14">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-brand-700 flex items-center justify-center shadow-sm group-hover:bg-brand-800 transition-colors">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="font-display font-bold text-brand-900 text-lg leading-none">HopeFinder</span>
        </Link>

        {/* Nav links */}
        {user ? (
          <div className="flex items-center gap-6">
            {navLink('/dashboard', 'Dashboard')}
            {navLink('/wizard', 'Profile')}
            <Link
              to="/watchlist"
              className={`relative text-sm font-semibold transition-colors duration-150 ${
                location.pathname === '/watchlist' ? 'text-brand-600' : 'text-slate-500 hover:text-brand-700'
              }`}
            >
              Watchlist
              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
            <div className="h-5 w-px bg-slate-200" />
            <span className="text-xs text-slate-400 font-medium max-w-[130px] truncate">{user.email}</span>
            <Button variant="secondary" onClick={logout} className="text-xs py-1.5 px-3">
              Log out
            </Button>
          </div>
        ) : (
          <Link to="/auth">
            <Button>Sign in</Button>
          </Link>
        )}
      </div>
    </nav>
  );
}

