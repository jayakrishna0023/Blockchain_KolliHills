import { Link } from 'react-router-dom';
import { Leaf, Shield, TrendingUp, Users, ArrowRight, Sparkles, CheckCircle } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Premium Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgxNiwgMTg1LCAxMjksIDAuMSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-40"></div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-emerald-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float"></div>
      <div className="absolute top-40 right-20 w-40 h-40 bg-teal-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float" style={{ animationDelay: '2s' }}></div>
      <div className="absolute bottom-20 left-1/3 w-36 h-36 bg-cyan-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float" style={{ animationDelay: '4s' }}></div>

      {/* Navigation */}
      <nav className="relative z-10 px-6 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center group" aria-label="Kolli Hills Home">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="px-6 py-3 font-bold text-slate-900 hover:text-emerald-600 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="btn-glow-green px-6 py-3 rounded-xl font-bold flex items-center gap-2"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-6 py-3 glass-premium rounded-full mb-8">
            <Sparkles className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-bold text-slate-900">Blockchain-Powered Traceability</span>
          </div>

          <h1 className="text-7xl font-black text-slate-900 mb-8 leading-tight">
            Authentic Tribal Products<br />
            from <span className="gradient-text">Kolli Hills</span>
          </h1>

          <p className="text-2xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed">
            Experience 100% transparency in organic product sourcing. Every product tracked from farm to your table using VeChain blockchain technology.
          </p>

          <div className="flex items-center justify-center gap-6">
            <Link
              to="/signup"
              className="btn-glow-green px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3 group shadow-2xl"
            >
              Start Your Journey
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/verify"
              className="px-10 py-5 rounded-2xl font-bold text-lg bg-white/50 border-2 border-slate-200 text-slate-900 hover:bg-white hover:border-emerald-300 transition-all"
            >
              Verify Product
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-4 gap-8 mb-20">
          {[
            {
              icon: Shield,
              title: 'Blockchain Verified',
              desc: 'Every transaction recorded on VeChain TestNet',
              color: 'emerald',
            },
            {
              icon: Leaf,
              title: '100% Organic',
              desc: 'Certified organic farming practices',
              color: 'green',
            },
            {
              icon: Users,
              title: 'Tribal Heritage',
              desc: 'Supporting indigenous farming communities',
              color: 'teal',
            },
            {
              icon: TrendingUp,
              title: 'Full Transparency',
              desc: 'Track your product journey in real-time',
              color: 'cyan',
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="glass-premium p-8 rounded-2xl hover:shadow-2xl transition-all group cursor-pointer animate-fade-in-scale"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`w-14 h-14 bg-gradient-to-br from-${feature.color}-500 to-${feature.color}-600 rounded-xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="glass-premium p-12 rounded-3xl">
          <div className="grid md:grid-cols-3 gap-12 text-center">
            <div>
              <div className="text-5xl font-black gradient-text mb-3">10+</div>
              <p className="text-slate-600 font-semibold">Products Registered</p>
            </div>
            <div>
              <div className="text-5xl font-black gradient-text mb-3">100%</div>
              <p className="text-slate-600 font-semibold">Blockchain Verified</p>
            </div>
            <div>
              <div className="text-5xl font-black gradient-text mb-3">24/7</div>
              <p className="text-slate-600 font-semibold">Real-time Tracking</p>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-20 text-center">
          <h2 className="text-4xl font-black text-slate-900 mb-12">Why Choose KOLLIHILLS?</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              'Immutable blockchain records',
              'QR code verification',
              'Farm-to-table transparency',
              'Support tribal farmers',
              'Organic certification tracking',
              'Real-time supply chain updates',
            ].map((benefit, index) => (
              <div
                key={index}
                className="flex items-center gap-4 glass-card p-6 rounded-xl"
              >
                <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                <p className="text-slate-900 font-semibold text-left">{benefit}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-20 text-center glass-premium p-16 rounded-3xl">
          <h2 className="text-4xl font-black text-slate-900 mb-6">
            Ready to Experience True Transparency?
          </h2>
          <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
            Join our blockchain-powered ecosystem and discover authentic tribal products with complete traceability.
          </p>
          <Link
            to="/signup"
            className="btn-glow-green px-12 py-6 rounded-2xl font-black text-xl inline-flex items-center gap-3 group shadow-2xl"
          >
            Create Free Account
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 bg-white/50 backdrop-blur-xl mt-20">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <div className="flex items-center justify-center mb-6">
            <BrandLogo className="scale-75" />
          </div>
          <p className="text-slate-600 mb-4">
            Powered by VeChain Blockchain Technology
          </p>
          <div className="flex items-center justify-center gap-8 text-sm">
            <Link to="/verify" className="text-slate-600 hover:text-emerald-600 font-semibold transition-colors">
              Verify Product
            </Link>
            <Link to="/login" className="text-slate-600 hover:text-emerald-600 font-semibold transition-colors">
              Sign In
            </Link>
            <Link to="/signup" className="text-slate-600 hover:text-emerald-600 font-semibold transition-colors">
              Register
            </Link>
          </div>
          <p className="text-sm text-slate-500 mt-8">
            © 2025 KOLLIHILLS. All rights reserved. 🌿
          </p>
        </div>
      </footer>
    </div>
  );
}
