import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  Database, 
  Settings,
  Search,
  QrCode,
  Package,
  Users,
  Award,
  CheckCircle,
  ArrowRight,
  MapPin,
  Leaf,
  Globe,
  Zap,
  Lock,
  BarChart3,
  Network,
  Star,
  TrendingUp,
  Clock
} from 'lucide-react';

export default function HomePage() {
  const mainServices = [
    {
      title: 'Product Verification',
      description: 'Instantly verify product authenticity with blockchain-powered QR codes and complete supply chain traceability',
      icon: Shield,
      to: '/verify',
      gradient: 'bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600',
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      features: ['QR Code Scanner', 'Blockchain Verification', 'Real-time Results', 'Supply Chain Tracking'],
      accent: 'border-emerald-200'
    },
    {
      title: 'Product Registration',
      description: 'Register your products on the VeChain blockchain with comprehensive metadata and quality certifications',
      icon: Database,
      to: '/data-entry',
      gradient: 'bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      features: ['Blockchain Registry', 'Digital Certificates', 'Farmer Profiles', 'Quality Assurance'],
      accent: 'border-blue-200'
    },
    {
      title: 'Admin Dashboard',
      description: 'Monitor and manage your supply chain operations with comprehensive analytics and reporting tools',
      icon: BarChart3,
      to: '/admin',
      gradient: 'bg-gradient-to-br from-orange-500 via-red-500 to-pink-600',
      iconBg: 'bg-orange-100',
      iconColor: 'text-orange-600',
      features: ['System Analytics', 'Performance Metrics', 'User Management', 'Compliance Reports'],
      accent: 'border-orange-200'
    },
    {
      title: 'Blockchain Explorer',
      description: 'Explore VeChain transactions, blocks, and smart contract interactions in real-time',
      icon: Search,
      to: '/vechain/block/latest',
      gradient: 'bg-gradient-to-br from-purple-500 via-violet-500 to-indigo-600',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      features: ['Block Explorer', 'Transaction History', 'Smart Contracts', 'Network Analytics'],
      accent: 'border-purple-200'
    }
  ];

  const stats = [
    { 
      number: '25,847', 
      label: 'Products Verified', 
      icon: Package,
      subtext: '+12% this month',
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200'
    },
    { 
      number: '1,340', 
      label: 'Verified Farmers', 
      icon: Users,
      subtext: 'Across 8 regions',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    { 
      number: '156', 
      label: 'Product Varieties', 
      icon: Leaf,
      subtext: 'Certified organic',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    { 
      number: '99.97%', 
      label: 'Accuracy Rate', 
      icon: Award,
      subtext: 'Blockchain verified',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    }
  ];

  const features = [
    {
      icon: Lock,
      title: 'Blockchain Security',
      description: 'Immutable records on VeChain TestNet ensure data integrity and tamper-proof verification'
    },
    {
      icon: Zap,
      title: 'Instant Verification',
      description: 'Real-time product authentication with sub-second response times'
    },
    {
      icon: Globe,
      title: 'Global Traceability',
      description: 'Complete supply chain visibility from farm to consumer across international markets'
    },
    {
      icon: Network,
      title: 'Smart Contracts',
      description: 'Automated compliance checking and quality assurance through programmable contracts'
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      description: 'Comprehensive insights into supply chain performance and market trends'
    },
    {
      icon: CheckCircle,
      title: 'Compliance Ready',
      description: 'Meet international food safety and traceability standards with blockchain documentation'
    }
  ];

  const metrics = [
    { label: 'Average Response Time', value: '0.3s', icon: Clock },
    { label: 'Network Uptime', value: '99.99%', icon: Network },
    { label: 'Data Accuracy', value: '100%', icon: Shield },
    { label: 'Customer Satisfaction', value: '4.9/5', icon: Star }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Enhanced Professional Header */}
      <header className="bg-white border-b-2 border-gray-200 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative group">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-all duration-300 group-hover:scale-110">
                  <Leaf className="w-8 h-8 text-white group-hover:animate-pulse" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-900">
                  KOLLIHILLS
                </h1>
                <p className="text-sm text-gray-700 font-bold">Blockchain Supply Chain Platform</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <div className="flex items-center space-x-3 bg-green-50 px-4 py-2 rounded-full">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                <span className="text-sm font-bold text-green-800">VeChain TestNet</span>
              </div>
              <div className="h-8 w-px bg-gray-200"></div>
              <div className="flex items-center space-x-2 text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-full">
                <Network className="w-4 h-4 text-blue-500" />
                <span className="font-semibold">Connected</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-6 overflow-hidden bg-gray-50">
        {/* Enhanced Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-white opacity-90"></div>
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%2306b6d4' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='3'/%3E%3Ccircle cx='10' cy='10' r='2'/%3E%3Ccircle cx='50' cy='50' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
          {/* Floating geometric shapes */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-30"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-emerald-200 rounded-full opacity-30"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-purple-200 rounded-full opacity-30"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-5xl mx-auto mb-16">
            <div className="inline-flex items-center px-6 py-3 rounded-full bg-blue-100 border-2 border-blue-300 text-blue-800 text-sm font-bold mb-8 shadow-lg">
              <Zap className="w-5 h-5 mr-2 text-blue-600" />
              Powered by VeChain Blockchain Technology
              <div className="ml-2 w-2 h-2 bg-green-500 rounded-full"></div>
            </div>
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-black mb-8 leading-tight">
              <span className="text-gray-900 drop-shadow-sm">
                Transparent
              </span>
              <br />
              <span className="text-blue-600">
                Supply Chain
              </span>
              <br />
              <span className="text-gray-900 drop-shadow-sm">
                Revolution
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-800 leading-relaxed max-w-4xl mx-auto mb-10 font-semibold">
              Connecting authentic hill products from Western Ghats to global markets through 
              <span className="font-black text-blue-600"> blockchain-verified traceability</span>, 
              empowering farmers and ensuring consumer trust.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link
                to="/verify"
                className="group inline-flex items-center justify-center space-x-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:-translate-y-1"
              >
                <Shield className="w-6 h-6 group-hover:animate-pulse" />
                <span>Verify Product</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
              </Link>
              <Link
                to="/admin"
                className="group inline-flex items-center justify-center space-x-3 bg-white text-gray-800 px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:-translate-y-1 border-2 border-gray-200 hover:border-gray-300"
              >
                <BarChart3 className="w-6 h-6 group-hover:animate-pulse" />
                <span>View Dashboard</span>
              </Link>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {stats.map((stat, index) => (
              <div key={index} className={`group ${stat.bgColor} rounded-2xl p-6 border-2 ${stat.borderColor} shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 hover:scale-105 relative overflow-hidden`}>
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-white/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 bg-white rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-md border border-gray-100`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <TrendingUp className="w-5 h-5 text-green-500 group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <div className="text-2xl md:text-3xl font-black text-gray-900 mb-2 group-hover:text-gray-700 transition-colors">{stat.number}</div>
                  <div className="text-sm font-bold text-gray-800 mb-1">{stat.label}</div>
                  <div className="text-xs text-gray-600 font-semibold">{stat.subtext}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Enhanced Performance Metrics */}
          <div className="bg-white rounded-3xl p-8 border-2 border-gray-100 shadow-2xl relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute top-4 right-4 w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full blur-xl opacity-50"></div>
            <div className="absolute bottom-4 left-4 w-24 h-24 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full blur-xl opacity-50"></div>
            
            <div className="relative z-10">
              <div className="text-center mb-8">
                <div className="inline-flex items-center space-x-2 bg-blue-50 px-6 py-3 rounded-full mb-4 border border-blue-200">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  <span className="font-bold text-blue-800">Real-Time Analytics</span>
                </div>
                <h3 className="text-3xl font-black text-gray-900 mb-2">System Performance</h3>
                <p className="text-gray-700 font-semibold">Live metrics from our blockchain infrastructure</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {metrics.map((metric, index) => (
                  <div key={index} className="group text-center bg-gray-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 hover:scale-105 border-2 border-gray-100 hover:border-blue-200">
                    <div className="relative">
                      <metric.icon className="w-10 h-10 text-blue-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-300 group-hover:animate-pulse" />
                      <div className="absolute -inset-2 bg-blue-100 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">{metric.value}</div>
                    <div className="text-sm text-gray-700 font-bold">{metric.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Services */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-6 py-3 rounded-full bg-blue-50 border-2 border-blue-200 text-blue-700 text-sm font-bold mb-6 shadow-lg">
              <Package className="w-4 h-4 mr-2" />
              Comprehensive Supply Chain Solutions
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">
              Professional <span className="text-blue-600">Blockchain Platform</span>
            </h2>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto font-semibold">
              Industry-leading tools for supply chain transparency, product authentication, and regulatory compliance
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {mainServices.map((service, index) => (
              <Link
                key={index}
                to={service.to}
                className={`group relative bg-white rounded-3xl border-2 ${service.accent} hover:border-opacity-60 shadow-xl hover:shadow-2xl transition-all duration-500 p-8 overflow-hidden transform hover:-translate-y-2 hover:scale-105`}
              >
                {/* Background Gradient */}
                <div className={`absolute inset-0 ${service.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-3xl`}></div>
                
                <div className="relative z-10">
                  <div className="flex items-start space-x-6">
                    <div className={`w-20 h-20 ${service.iconBg} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xl border-2 border-white`}>
                      <service.icon className={`w-10 h-10 ${service.iconColor}`} />
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-2xl font-black text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                        {service.title}
                      </h3>
                      <p className="text-gray-700 mb-6 leading-relaxed font-medium">
                        {service.description}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 mb-6">
                        {service.features.map((feature, i) => (
                          <div key={i} className="flex items-center space-x-2">
                            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            <span className="text-sm text-gray-800 font-semibold">{feature}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className={`inline-flex items-center space-x-2 ${service.gradient} text-white px-6 py-3 rounded-xl font-semibold group-hover:shadow-lg transition-all duration-300 group-hover:scale-105`}>
                        <span>Access Platform</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Features Section */}
      <section className="py-20 px-6 bg-gray-100 relative">
        {/* Background decorations */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-40 h-40 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-20 right-10 w-32 h-32 bg-emerald-100 rounded-full blur-3xl opacity-50"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-6 py-3 rounded-full bg-gray-100 border-2 border-gray-300 text-gray-800 text-sm font-bold mb-6 shadow-lg">
              <Lock className="w-5 h-5 mr-2 text-blue-600" />
              Enterprise-Grade Features
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-gray-900 mb-6">
              Why Choose <span className="text-blue-600">KOLLIHILLS</span>
            </h2>
            <p className="text-xl text-gray-700 max-w-4xl mx-auto font-semibold">
              Advanced blockchain technology meets supply chain expertise to deliver unparalleled transparency and trust
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl border-2 border-gray-100 hover:border-blue-200 transition-all duration-500 hover:-translate-y-3 hover:scale-105 relative overflow-hidden">
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all duration-300 shadow-xl group-hover:shadow-2xl">
                    <feature.icon className="w-8 h-8 text-white group-hover:animate-pulse" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-gray-700 leading-relaxed font-semibold">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Call to Action */}
      <section className="py-20 px-6 bg-gray-900 relative">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-64 h-64 bg-blue-800 rounded-full blur-3xl opacity-20"></div>
          <div className="absolute bottom-10 right-10 w-48 h-48 bg-emerald-800 rounded-full blur-3xl opacity-20"></div>
        </div>

        {/* Enhanced Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3z' fill='%23ffffff' fill-opacity='0.1' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          }}></div>
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="mb-8">
            <div className="inline-flex items-center space-x-2 bg-white bg-opacity-20 px-6 py-3 rounded-full border border-white border-opacity-30 mb-6">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span className="text-white font-bold">Ready to Get Started?</span>
            </div>
          </div>
          
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6 leading-tight">
            Ready to Transform Your 
            <span className="text-cyan-400 block mt-2"> Supply Chain?</span>
          </h2>
          <p className="text-xl text-blue-100 mb-10 leading-relaxed max-w-3xl mx-auto font-medium">
            Join thousands of farmers, manufacturers, and retailers who trust KOLLIHILLS 
            for blockchain-verified supply chain transparency and authenticity
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              to="/verify"
              className="group inline-flex items-center justify-center space-x-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white px-10 py-5 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-emerald-500/25 transition-all duration-300 hover:scale-105 hover:-translate-y-1"
            >
              <QrCode className="w-6 h-6 group-hover:animate-pulse" />
              <span>Start Verification</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-300" />
            </Link>
            <Link
              to="/data-entry"
              className="group inline-flex items-center justify-center space-x-3 bg-white text-gray-900 border-2 border-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all duration-300 hover:scale-105 hover:-translate-y-1 shadow-xl"
            >
              <Database className="w-6 h-6 group-hover:animate-pulse" />
              <span>Register Products</span>
            </Link>
          </div>
          
          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap justify-center items-center gap-8 text-blue-200">
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              <span className="font-semibold">Blockchain Secured</span>
            </div>
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-yellow-400" />
              <span className="font-semibold">Industry Leading</span>
            </div>
            <div className="flex items-center space-x-2">
              <Globe className="w-5 h-5 text-blue-400" />
              <span className="font-semibold">Globally Trusted</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}