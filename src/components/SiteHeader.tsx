import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authService, User as AuthUser } from '../services/auth';
import { Shield, ScanLine, Home, LayoutGrid, User as UserIcon, Mail, BadgeCheck, LogOut, MapPin, Phone, BookOpen } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

export default function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUser(authService.getCurrentUser());
    setMenuOpen(false);
  }, [location.pathname]);

  // Close menu on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isFarmer = user?.role === 'farmer';
  const isAdmin = user?.role === 'admin';
  const isConsumerOrDistributor = user?.role === 'consumer' || user?.role === 'distributor';
  const canRegister = isFarmer || isAdmin;
  const canViewAdmin = isFarmer || isAdmin;

  const NavLink = ({ to, label, icon: Icon }: { to: string; label: string; icon: any }) => {
    const active = location.pathname === to;
    return (
      <Link
        to={to}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
          active
            ? 'bg-emerald-600 text-white'
            : 'text-gray-800 hover:bg-emerald-50 hover:text-emerald-700'
        }`}
      >
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </Link>
    );
  };

  const homeHref = user ? '/dashboard' : '/';

  const handleLogout = async () => {
    try {
      await authService.logout();
      setUser(null);
      setMenuOpen(false);
      toast.success('Signed out');
      navigate('/');
    } catch (err) {
      console.error(err);
      toast.error('Failed to sign out');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="h-1 bg-emerald-600" />
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to={homeHref} className="flex items-center cursor-pointer group">
          <div className="bg-emerald-600 rounded-2xl px-4 py-3 shadow-lg transition-all duration-300 group-hover:shadow-xl group-hover:scale-[1.02]">
            {/* Logo matching the reference image exactly */}
            <div className="flex items-center gap-3 min-w-0">
              {/* Mountain Icon with Glow */}
              <div className="relative flex-shrink-0">
                <svg className="w-8 h-8 text-white relative z-10" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z"/>
                </svg>
                <div className="absolute inset-0 w-8 h-8 bg-emerald-300 rounded-full blur-md opacity-40"></div>
              </div>

              {/* Brand Text - exact sizes from image */}
              <div className="text-left min-w-0">
                <h3 className="text-xl font-black text-white tracking-tight leading-none">
                  KOLLI HILLS
                </h3>
                <p className="text-[10px] text-white/90 font-semibold tracking-[0.3em] uppercase leading-none mt-1">
                  PRODUCE
                </p>
              </div>

              {/* Vertical Divider */}
              <div className="h-10 w-px bg-white/30 mx-2"></div>

              {/* Organic Badge */}
              <div className="flex items-center gap-1.5">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-[11px] text-white font-bold uppercase tracking-wide leading-none">ORGANIC</span>
              </div>
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          {/* Consumer/Distributor: Dashboard, Farmer Stories, and Verify */}
          {isConsumerOrDistributor ? (
            <>
              <NavLink to={homeHref} label="Dashboard" icon={Home} />
              <NavLink to="/farmer-stories" label="Farmer Stories" icon={BookOpen} />
              <NavLink to="/verify" label="Verify" icon={ScanLine} />
            </>
          ) : (
            <>
              <NavLink to={homeHref} label="Dashboard" icon={Home} />
              {canRegister && <NavLink to="/data-entry" label="Register" icon={Shield} />}
              {canViewAdmin && <NavLink to="/admin" label="Admin Panel" icon={LayoutGrid} />}
              {/* Farmer Data - only for farmers to write/edit */}
              {isFarmer && <NavLink to="/farmer-data" label="My Data" icon={BookOpen} />}            
              {/* Farmer Stories - for everyone to read */}
              <NavLink to="/farmer-stories" label="Farmer Stories" icon={BookOpen} />
              <NavLink to="/verify" label="Verify" icon={ScanLine} />
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="hidden sm:flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-emerald-50"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <div className="text-right">
                  <div className="text-xs font-bold text-gray-700 leading-tight">{user.full_name || 'User'}</div>
                </div>
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">
                  {user.full_name?.[0]?.toUpperCase() || 'U'}
                </div>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-2xl p-4 z-50 animate-fade-in">
                  <div className="text-sm font-bold text-gray-900 mb-2">Welcome, {user.full_name || 'User'}</div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm font-bold">
                      {user.full_name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 truncate flex items-center gap-2">
                        {user.full_name || 'User'}
                        {user.is_verified && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-bold">
                            <BadgeCheck className="w-4 h-4" /> Verified
                          </span>
                        )}
                      </div>
                      <div className="text-gray-500 text-xs truncate flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {user.email}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-gray-700">
                    <div className="flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-gray-500" />
                      <span className="font-semibold capitalize">Role:</span>
                      <span className="uppercase text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">{user.role}</span>
                    </div>
                    {user.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span className="truncate">{user.phone}</span>
                      </div>
                    )}
                    {user.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="truncate">{user.location}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 mt-3 border-t border-gray-200 flex items-center justify-between">
                    <Link
                      to={homeHref}
                      onClick={() => setMenuOpen(false)}
                      className="px-3 py-2 text-sm font-semibold rounded-lg text-emerald-700 hover:bg-emerald-50"
                    >
                      View Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="px-3 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
