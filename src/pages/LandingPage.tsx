import { Link } from 'react-router-dom';
import { Leaf, Shield, TrendingUp, Users, ArrowRight, Sparkles, CheckCircle } from 'lucide-react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { useRef } from 'react';
import BrandLogo from '../components/BrandLogo';

function FeatureCard({ feature, index }: { feature: any, index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ 
        y: -10, 
        rotateX: 5, 
        rotateY: 5,
        scale: 1.02,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
      }}
      className="glass-premium p-8 rounded-2xl transition-all group cursor-pointer relative overflow-hidden perspective-1000"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.bgGradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
      
      <div className={`w-14 h-14 bg-gradient-to-br ${feature.iconGradient} rounded-xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 relative z-10`}>
        <feature.icon className="w-7 h-7 text-white" />
      </div>
      
      <h3 className="text-xl font-black text-slate-900 mb-3 relative z-10">{feature.title}</h3>
      <p className="text-slate-600 leading-relaxed relative z-10">{feature.desc}</p>
    </motion.div>
  );
}

export default function LandingPage() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);
  const rotate = useTransform(scrollY, [0, 500], [0, 45]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50">
      {/* Premium Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 fixed">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgxNiwgMTg1LCAxMjksIDAuMSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-40"></div>
      </div>

      {/* Floating Parallax Elements */}
      <motion.div style={{ y: y1, rotate }} className="absolute top-20 left-10 w-64 h-64 bg-emerald-400/20 rounded-full blur-3xl" />
      <motion.div style={{ y: y2 }} className="absolute top-40 right-20 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl" />
      <motion.div style={{ y: y1 }} className="absolute bottom-20 left-1/3 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl" />

      {/* Navigation */}
      <nav className="relative z-50 px-6 py-6">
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
              className="btn-glow-green px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-transform"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-24"
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-6 py-3 glass-premium rounded-full mb-8 hover:scale-105 transition-transform cursor-default"
          >
            <Sparkles className="w-5 h-5 text-emerald-600 animate-pulse" />
            <span className="text-sm font-bold text-slate-900">Blockchain-Powered Traceability</span>
          </motion.div>

          <h1 className="text-7xl md:text-8xl font-black text-slate-900 mb-8 leading-tight tracking-tight">
            Authentic Tribal Products<br />
            from <span className="gradient-text relative inline-block">
              Kolli Hills
              <svg className="absolute w-full h-3 -bottom-1 left-0 text-emerald-400 opacity-50" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
              </svg>
            </span>
          </h1>

          <p className="text-2xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
            Experience 100% transparency in organic product sourcing. Every product tracked from farm to your table using VeChain blockchain technology.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link
              to="/signup"
              className="btn-glow-green px-10 py-5 rounded-2xl font-black text-lg flex items-center gap-3 group shadow-2xl hover:scale-105 transition-all duration-300"
            >
              Start Your Journey
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/verify"
              className="px-10 py-5 rounded-2xl font-bold text-lg bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-900 hover:bg-white hover:border-emerald-400 hover:shadow-lg hover:scale-105 transition-all duration-300"
            >
              Verify Product
            </Link>
          </div>
        </motion.div>

        {/* Features Grid - 3D Parallax Cards */}
        <div className="grid md:grid-cols-4 gap-8 mb-32 perspective-1000">
          {[
            {
              icon: Shield,
              title: 'Blockchain Verified',
              desc: 'Every transaction recorded on VeChain TestNet',
              iconGradient: 'from-emerald-500 to-emerald-600',
              bgGradient: 'from-emerald-500/10 to-emerald-500/5'
            },
            {    
              icon: Leaf,
              title: '100% Organic',
              desc: 'Certified organic farming practices',
              iconGradient: 'from-emerald-500 to-emerald-600',
              bgGradient: 'from-emerald-500/10 to-emerald-500/5'
            },
          
            {
              icon: Users,
              title: 'Tribal Heritage',
              desc: 'Supporting indigenous farming communities',
              iconGradient: 'from-teal-500 to-teal-600',
              bgGradient: 'from-teal-500/10 to-teal-500/5'
            },
            {
              icon: TrendingUp,
              title: 'Full Transparency',
              desc: 'Track your product journey in real-time',
              iconGradient: 'from-teal-500 to-teal-600',
              bgGradient: 'from-teal-500/10 to-teal-500/5'
            },
          ].map((feature, index) => (
            <FeatureCard key={index} feature={feature} index={index} />
          ))}
        </div>

        {/* Stats Section with 3D Tilt */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-premium p-12 rounded-3xl mb-32 transform hover:scale-[1.01] transition-transform duration-500"
        >
          <div className="grid md:grid-cols-3 gap-12 text-center divide-y md:divide-y-0 md:divide-x divide-slate-200">
            <div className="p-4">
              <div className="text-6xl font-black gradient-text mb-3">10+</div>
              <p className="text-slate-600 font-bold text-lg uppercase tracking-wide">Products Registered</p>
            </div>
            <div className="p-4">
              <div className="text-6xl font-black gradient-text mb-3">100%</div>
              <p className="text-slate-600 font-bold text-lg uppercase tracking-wide">Blockchain Verified</p>
            </div>
            <div className="p-4">
              <div className="text-6xl font-black gradient-text mb-3">24/7</div>
              <p className="text-slate-600 font-bold text-lg uppercase tracking-wide">Real-time Tracking</p>
            </div>
          </div>
        </motion.div>

        {/* Benefits Section */}
        <div className="text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-5xl font-black text-slate-900 mb-16"
          >
            Why Choose KOLLIHILLS?
          </motion.h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {[
              'Immutable blockchain records',
              'QR code verification',
              'Farm-to-table transparency',
              'Support tribal farmers',
              'Organic certification tracking',
              'Real-time supply chain updates',
            ].map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.03, x: 10 }}
                className="flex items-center gap-6 glass-card p-8 rounded-2xl cursor-default hover:bg-white/80 transition-colors"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                </div>
                <p className="text-slate-900 font-bold text-xl text-left">{benefit}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="text-center glass-premium p-20 rounded-[3rem] relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-teal-500/10" />
          <div className="relative z-10">
            <h2 className="text-5xl font-black text-slate-900 mb-8">
              Ready to Experience True Transparency?
            </h2>
            <p className="text-2xl text-slate-600 mb-12 max-w-3xl mx-auto">
              Join our blockchain-powered ecosystem and discover authentic tribal products with complete traceability.
            </p>
            <Link
              to="/signup"
              className="btn-glow-green px-16 py-6 rounded-2xl font-black text-2xl inline-flex items-center gap-4 group shadow-2xl hover:scale-105 transition-transform"
            >
              Create Free Account
              <ArrowRight className="w-8 h-8 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 bg-white/50 backdrop-blur-xl mt-32">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <div className="flex items-center justify-center mb-8">
            <BrandLogo className="scale-90" />
          </div>
          <p className="text-slate-600 mb-6 font-medium">
            Powered by VeChain Blockchain Technology
          </p>
          <div className="flex items-center justify-center gap-8 text-sm mb-8">
            <Link to="/verify" className="text-slate-600 hover:text-emerald-600 font-bold transition-colors">
              Verify Product
            </Link>
            <Link to="/login" className="text-slate-600 hover:text-emerald-600 font-bold transition-colors">
              Sign In
            </Link>
            <Link to="/signup" className="text-slate-600 hover:text-emerald-600 font-bold transition-colors">
              Register
            </Link>
          </div>
          <p className="text-sm text-slate-400">
            © 2025 KOLLIHILLS. All rights reserved. 🌿
          </p>
        </div>
      </footer>
    </div>
  );
}
