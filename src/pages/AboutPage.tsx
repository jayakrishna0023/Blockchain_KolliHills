import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import FooterWave from '../components/FooterWave';
import {
  Shield, Leaf, MapPin, Package, TrendingUp, Users, 
  CheckCircle, Lock, Network, Database, Zap, Award,
  Eye, ArrowRight, ChevronRight, Sparkles
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-emerald-50/30 to-white">
      <SiteHeader />

      {/* Hero Section */}
      <section className="relative px-6 pt-16 pb-20 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full blur-3xl opacity-40 -z-10" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-100 to-cyan-100 rounded-full blur-3xl opacity-40 -z-10" />

        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 border border-emerald-200 mb-6">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-bold text-emerald-900">Blockchain-Powered Transparency</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-gray-900 mb-6 leading-tight">
              From Farm to Table<br />
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                With Complete Trust
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-4xl mx-auto leading-relaxed">
              Discover how blockchain technology revolutionizes food traceability, 
              empowers tribal farmers, and ensures every product you buy is authentic, 
              organic, and ethically sourced.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/verify"
                className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center gap-3"
              >
                <Shield className="w-6 h-6" />
                Verify a Product
                <ChevronRight className="w-5 h-5" />
              </Link>

              <Link
                to="/dashboard"
                className="px-8 py-4 bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-900 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-3"
              >
                Browse Products
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How Blockchain Works - Animated Flow */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
              How Our Blockchain System Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Every product journey is recorded on an immutable blockchain ledger, 
              ensuring complete transparency from farm to your table
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-4 gap-8 relative">
            {/* Connection Lines */}
            <div className="hidden lg:block absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-emerald-200 via-teal-200 to-blue-200 -translate-y-1/2 -z-10" />

            {/* Step 1: Farm Registration */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative"
            >
              <div className="bg-white rounded-3xl p-8 shadow-xl border-2 border-emerald-200 hover:shadow-2xl hover:scale-105 transition-all duration-300">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg">
                  1
                </div>
                
                <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6 mt-4">
                  <Leaf className="w-8 h-8 text-emerald-600" />
                </div>

                <h3 className="text-2xl font-black text-gray-900 mb-4 text-center">
                  Farm Registration
                </h3>
                
                <p className="text-gray-600 leading-relaxed text-center mb-6">
                  Farmer registers land details, GPS coordinates, soil type, and cultivation practices on blockchain
                </p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>GPS Location Verified</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>Land Details Recorded</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>Organic Certification</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Step 2: Cultivation Tracking */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-white rounded-3xl p-8 shadow-xl border-2 border-teal-200 hover:shadow-2xl hover:scale-105 transition-all duration-300">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg">
                  2
                </div>
                
                <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-6 mt-4">
                  <TrendingUp className="w-8 h-8 text-teal-600" />
                </div>

                <h3 className="text-2xl font-black text-gray-900 mb-4 text-center">
                  Cultivation Tracking
                </h3>
                
                <p className="text-gray-600 leading-relaxed text-center mb-6">
                  Every farming activity logged with dates: planting, irrigation, fertilizers, pest control
                </p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    <span>Planting Date Recorded</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    <span>Chemical Usage Logged</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    <span>Weather Data Captured</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Step 3: Harvest & Processing */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="relative"
            >
              <div className="bg-white rounded-3xl p-8 shadow-xl border-2 border-blue-200 hover:shadow-2xl hover:scale-105 transition-all duration-300">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg">
                  3
                </div>
                
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 mt-4">
                  <Package className="w-8 h-8 text-blue-600" />
                </div>

                <h3 className="text-2xl font-black text-gray-900 mb-4 text-center">
                  Harvest & Processing
                </h3>
                
                <p className="text-gray-600 leading-relaxed text-center mb-6">
                  Harvest details, processing methods, quality testing results stored on blockchain
                </p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>Harvest Date Verified</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>Quality Tests Done</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>Processing Documented</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Step 4: Consumer Verification */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="relative"
            >
              <div className="bg-white rounded-3xl p-8 shadow-xl border-2 border-purple-200 hover:shadow-2xl hover:scale-105 transition-all duration-300">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg">
                  4
                </div>
                
                <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6 mt-4">
                  <Shield className="w-8 h-8 text-purple-600" />
                </div>

                <h3 className="text-2xl font-black text-gray-900 mb-4 text-center">
                  Consumer Verification
                </h3>
                
                <p className="text-gray-600 leading-relaxed text-center mb-6">
                  Scan QR code to access complete journey, download land details and farming data
                </p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span>Instant Verification</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span>Complete Transparency</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-purple-600 flex-shrink-0" />
                    <span>Downloadable Reports</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Blockchain Benefits */}
      <section className="px-6 py-20 bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
              Why Blockchain Technology?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Blockchain provides unmatched transparency, security, and trust in the food supply chain
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Lock,
                title: 'Immutable Records',
                description: 'Once data is recorded on blockchain, it cannot be altered or deleted. Every transaction is permanent and tamper-proof.',
                color: 'emerald'
              },
              {
                icon: Eye,
                title: 'Complete Transparency',
                description: 'See every step of the product journey from planting to packaging. Access real GPS coordinates and farming practices.',
                color: 'blue'
              },
              {
                icon: Zap,
                title: 'Instant Verification',
                description: 'Verify product authenticity in seconds. No waiting, no middlemen. Scan QR code for immediate blockchain verification.',
                color: 'purple'
              },
              {
                icon: Network,
                title: 'Decentralized Trust',
                description: 'No single authority controls the data. Distributed network ensures reliability and prevents fraud.',
                color: 'teal'
              },
              {
                icon: Database,
                title: 'Complete History',
                description: 'Access full cultivation history: land details, chemicals used, watering schedules, weather data with exact dates.',
                color: 'amber'
              },
              {
                icon: Award,
                title: 'Fair Trade Certified',
                description: 'Blockchain ensures farmers get fair prices. Direct connection eliminates middlemen, empowering tribal communities.',
                color: 'green'
              }
            ].map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100"
              >
                <div className={`w-16 h-16 bg-${benefit.color}-100 rounded-2xl flex items-center justify-center mb-6`}>
                  <benefit.icon className={`w-8 h-8 text-${benefit.color}-600`} />
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-4">{benefit.title}</h3>
                <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Mapping Visualization */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
              From Kolli Hills to Your Home
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Track products from tribal farms in Kolli Hills with GPS precision and real-time mapping
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-3xl p-12 text-white shadow-2xl">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <MapPin className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black">GPS Tracking</h3>
                    <p className="text-emerald-100 font-semibold">Precise Location Data</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="text-xl font-black">1</span>
                      </div>
                      <h4 className="text-xl font-black">Farm Location</h4>
                    </div>
                    <p className="text-emerald-50 leading-relaxed">
                      Exact GPS coordinates of farm land recorded: latitude, longitude, elevation above sea level
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="text-xl font-black">2</span>
                      </div>
                      <h4 className="text-xl font-black">Interactive Maps</h4>
                    </div>
                    <p className="text-emerald-50 leading-relaxed">
                      View farm location on interactive maps, see terrain, nearby landmarks, and elevation data
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="text-xl font-black">3</span>
                      </div>
                      <h4 className="text-xl font-black">Land Details</h4>
                    </div>
                    <p className="text-emerald-50 leading-relaxed">
                      Download complete land parcel info: soil type, microclimate, water sources, land size
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900">450+ Verified Farmers</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Tribal farmers from Malasar, Irular, Kurumba, and other indigenous communities in Kolli Hills
                </p>
              </div>

              <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900">GPS Precision</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Accurate within 5 meters. See exact farm locations, elevation (950m-1450m), and terrain type
                </p>
              </div>

              <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <Database className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900">Complete Data Access</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  Download Excel/CSV with full cultivation history: chemicals, dates, watering, weather logs
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-6 py-20 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
              Experience True Transparency
            </h2>

            <p className="text-xl md:text-2xl text-emerald-50 mb-10 max-w-3xl mx-auto leading-relaxed">
              Join thousands of conscious consumers who trust blockchain-verified organic products 
              from Kolli Hills tribal farmers
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
              <Link
                to="/verify"
                className="px-10 py-5 bg-white text-emerald-700 rounded-2xl font-black text-lg shadow-2xl hover:shadow-emerald-900/30 hover:scale-105 transition-all duration-300 inline-flex items-center gap-3"
              >
                <Shield className="w-6 h-6" />
                Verify Your Product
                <ArrowRight className="w-6 h-6" />
              </Link>

              <Link
                to="/dashboard"
                className="px-10 py-5 bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white rounded-2xl font-bold text-lg hover:bg-white/20 transition-all duration-300 inline-flex items-center gap-3"
              >
                Browse All Products
                <ChevronRight className="w-6 h-6" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
              <div>
                <div className="text-5xl font-black text-white mb-2">25K+</div>
                <div className="text-emerald-100 font-semibold">Products Verified</div>
              </div>
              <div>
                <div className="text-5xl font-black text-white mb-2">100%</div>
                <div className="text-emerald-100 font-semibold">Blockchain Secured</div>
              </div>
              <div>
                <div className="text-5xl font-black text-white mb-2">450+</div>
                <div className="text-emerald-100 font-semibold">Tribal Farmers</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <FooterWave />
    </div>
  );
}
