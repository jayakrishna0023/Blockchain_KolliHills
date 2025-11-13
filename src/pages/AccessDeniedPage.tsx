import { Link, useLocation } from 'react-router-dom';
import { Lock, Shield, ArrowLeft, ArrowRight, UserCog } from 'lucide-react';
import { authService } from '../services/auth';

export default function AccessDeniedPage() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const required = params.get('required') || '';
  const from = params.get('from') || '/';
  const user = authService.getCurrentUser();

  const requiredLabel = required.split(',').map((r) => r.trim()).filter(Boolean).join(' or ');

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to={from} className="inline-flex items-center gap-2 text-gray-900 hover:underline">
            <ArrowLeft className="w-5 h-5" />
            Back
          </Link>
          <div className="flex items-center gap-2 text-gray-900 font-bold">
            <Shield className="w-5 h-5" />
            Kolli Farmers
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16">
        <div className="border border-gray-200 rounded-2xl p-10 text-center">
          <div className="w-16 h-16 rounded-2xl border border-gray-300 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-gray-900" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-3">Access denied</h1>
          <p className="text-gray-700 mb-6">
            This page requires {requiredLabel || 'additional permissions'}.<br />
            {user ? (
              <span className="inline-block mt-1">You're signed in as <strong className="text-gray-900">{user.full_name}</strong> ({user.role}).</span>
            ) : (
              <span className="inline-block mt-1">You are not signed in.</span>
            )}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {!user && (
              <Link to={`/login?redirect=${encodeURIComponent(from)}`} className="inline-flex items-center gap-2 border border-gray-300 rounded-xl px-5 py-3 font-semibold text-gray-900 hover:bg-gray-50">
                <Shield className="w-5 h-5" />
                Sign in
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link to="/dashboard" className="inline-flex items-center gap-2 border border-gray-300 rounded-xl px-5 py-3 font-semibold text-gray-900 hover:bg-gray-50">
              Go to Dashboard
            </Link>
            <Link to="/signup" className="inline-flex items-center gap-2 border border-gray-300 rounded-xl px-5 py-3 font-semibold text-gray-900 hover:bg-gray-50">
              <UserCog className="w-5 h-5" />
              Create/upgrade account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
