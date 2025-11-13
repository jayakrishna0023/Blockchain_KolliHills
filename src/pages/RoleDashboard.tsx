import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, User } from '../services/auth';
import ConsumerDashboard from './ConsumerDashboard';
import HomePage from './HomePage';

export default function RoleDashboard() {
  // Get user immediately on mount for faster rendering
  const [user] = useState<User | null>(() => authService.getCurrentUser());
  const navigate = useNavigate();

  // Memoize role check to prevent re-computation
  const role = useMemo(() => user?.role, [user]);

  useEffect(() => {
    if (!user) {
      // No user, redirect to login immediately
      navigate('/login', { replace: true });
      return;
    }

    // PRODUCTION OPTIMIZED: Immediate redirect for admin and farmer to unified dashboard
    if (role === 'admin' || role === 'farmer') {
      navigate('/admin', { replace: true });
    }
  }, [user, role, navigate]);

  // Show loading while redirecting admin/farmer to unified dashboard
  if (role === 'admin' || role === 'farmer') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-semibold">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  // Consumer and Distributor see consumer dashboard
  if (role === 'consumer' || role === 'distributor') {
    return <ConsumerDashboard />;
  }

  // Unknown roles fallback to consumer dashboard
  return <ConsumerDashboard />;
}
