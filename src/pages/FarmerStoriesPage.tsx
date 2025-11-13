import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Leaf,
  Calendar,
  MapPin,
  Package,
  Search,
  Sprout,
  X,
  Shield,
  Users,
  Award,
  Heart,
  Star,
  Mountain,
  Clock,
  TreePine,
  Factory,
  Warehouse,
  Eye,
  MessageCircle,
  BadgeCheck,
  Droplets
} from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { blogAPI, BlogPost } from '../services/api-simple';

interface FarmerProfile {
  farmer_id: string;
  name: string;
  location: string;
  phone?: string;
  email?: string;
  experience_years?: number;
  total_land_area?: string;
  organic_certified?: boolean;
  specialization?: string;
  tribe_community?: string;
  farming_methods?: string;
  certifications?: string[];
  bio?: string;
  avatar?: string;
}

const FarmerStoriesPage: React.FC = () => {
  const [stories, setStories] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCrop, setFilterCrop] = useState('all');
  const [filterQuality, setFilterQuality] = useState('all');
  const [selectedStory, setSelectedStory] = useState<BlogPost | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Mock farmer profiles - In production, this would come from your backend
  const farmerProfiles: Record<string, FarmerProfile> = {
    'farmer1@example.com': {
      farmer_id: 'farmer1@example.com',
      name: 'Ravi Kumar',
      location: 'Kolli Hills, Tamil Nadu',
      phone: '+91 98765 43210',
      email: 'ravi.kumar@example.com',
      experience_years: 25,
      total_land_area: '5 acres',
      organic_certified: true,
      specialization: 'Coffee & Spices',
      tribe_community: 'Malasar Tribe',
      farming_methods: 'Traditional Organic Farming, Permaculture',
      certifications: ['Organic India Certified', 'Fair Trade', 'Rainforest Alliance'],
      bio: 'A third-generation farmer from the Kolli Hills, dedicated to preserving traditional farming methods while adopting sustainable practices. Passionate about growing premium organic coffee and spices.',
      avatar: 'https://i.pravatar.cc/150?img=12'
    },
    'farmer2@example.com': {
      farmer_id: 'farmer2@example.com',
      name: 'Lakshmi Devi',
      location: 'Kolli Hills, Tamil Nadu',
      phone: '+91 98765 43211',
      email: 'lakshmi.devi@example.com',
      experience_years: 18,
      total_land_area: '3.5 acres',
      organic_certified: true,
      specialization: 'Millets & Turmeric',
      tribe_community: 'Kurumba Tribe',
      farming_methods: 'Rain-fed Organic Farming, Companion Planting',
      certifications: ['Organic India Certified', 'Tribal Cooperative Member'],
      bio: 'Pioneer in reviving ancient millet cultivation in Kolli Hills. Actively involved in tribal womens farming collective, promoting sustainable agriculture and fair prices.',
      avatar: 'https://i.pravatar.cc/150?img=47'
    }
  };

  useEffect(() => {
    loadAllStories();
  }, []);

  const loadAllStories = async () => {
    setLoading(true);
    try {
      const allStories = await blogAPI.listPublic(60);
      setStories(allStories.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    } catch (error) {
      console.error('Failed to load farmer stories:', error);
    } finally {
      setLoading(false);
    }
  };

  const uniqueCrops = Array.from(new Set(stories.map(p => p.crop_name).filter(Boolean))).sort();

  const filteredStories = stories.filter(story => {
    const matchesSearch = 
      searchQuery === '' ||
      story.crop_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      story.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getFarmerProfile(story.farmer_id)?.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCrop = filterCrop === 'all' || story.crop_name === filterCrop;
    const matchesQuality = filterQuality === 'all' || story.quality_grade === filterQuality;

    return matchesSearch && matchesCrop && matchesQuality;
  });

  const getFarmerProfile = (farmerId: string): FarmerProfile => {
    return farmerProfiles[farmerId] || {
      farmer_id: farmerId,
      name: 'Anonymous Farmer',
      location: 'Kolli Hills',
      organic_certified: false
    };
  };

  const getQualityColor = (grade?: string) => {
    if (!grade) return 'from-slate-400 to-slate-500';
    if (grade.toLowerCase().includes('premium')) return 'from-amber-500 to-yellow-500';
    if (grade.toLowerCase().includes('a')) return 'from-green-500 to-emerald-500';
    if (grade.toLowerCase().includes('b')) return 'from-blue-500 to-cyan-500';
    return 'from-slate-400 to-slate-500';
  };

  const openStoryDetail = (story: BlogPost) => {
    setSelectedStory(story);
    setShowDetailModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
        <SiteHeader />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-emerald-700 font-semibold">Loading farmer stories...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
      <SiteHeader />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-8 md:p-12 shadow-2xl">
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-yellow-400/20 rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-blue-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            <div className="relative">
              <div className="flex items-start justify-between flex-wrap gap-6">
                <div className="flex-1 min-w-[300px]">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 border-2 border-white/30 mb-4 backdrop-blur-sm">
                    <Heart className="w-5 h-5 text-white" />
                    <span className="text-sm font-black text-white tracking-wide">FARMER STORIES</span>
                  </div>
                  <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight">
                    Meet Our<br />
                    <span className="bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300 bg-clip-text text-transparent">
                      Tribal Farmers
                    </span>
                  </h1>
                  <p className="text-xl md:text-2xl text-white/90 leading-relaxed max-w-2xl">
                    Discover the stories behind every harvest. Learn about traditional farming methods, organic practices, and the people who grow your food 🌾
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid md:grid-cols-4 gap-4 mt-10">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-yellow-400 flex items-center justify-center">
                      <Users className="w-6 h-6 text-yellow-900" />
                    </div>
                    <div>
                      <div className="text-3xl font-black text-white">{Object.keys(farmerProfiles).length}</div>
                      <div className="text-white/80 text-sm font-bold">Active Farmers</div>
                    </div>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-green-400 flex items-center justify-center">
                      <Sprout className="w-6 h-6 text-green-900" />
                    </div>
                    <div>
                      <div className="text-3xl font-black text-white">{stories.length}</div>
                      <div className="text-white/80 text-sm font-bold">Harvest Stories</div>
                    </div>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-orange-400 flex items-center justify-center">
                      <Package className="w-6 h-6 text-orange-900" />
                    </div>
                    <div>
                      <div className="text-3xl font-black text-white">
                        {stories.reduce((sum, s) => sum + (s.yield_amount_kg || 0), 0).toFixed(0)} kg
                      </div>
                      <div className="text-white/80 text-sm font-bold">Total Harvested</div>
                    </div>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-purple-400 flex items-center justify-center">
                      <BadgeCheck className="w-6 h-6 text-purple-900" />
                    </div>
                    <div>
                      <div className="text-3xl font-black text-white">100%</div>
                      <div className="text-white/80 text-sm font-bold">Organic Certified</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 bg-white rounded-2xl p-4 shadow-lg border border-slate-200">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by crop, farmer, or story..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
              />
            </div>
            <select
              value={filterCrop}
              onChange={(e) => setFilterCrop(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
            >
              <option value="all">All Crops</option>
              {uniqueCrops.map(crop => (
                <option key={crop} value={crop}>{crop}</option>
              ))}
            </select>
            <select
              value={filterQuality}
              onChange={(e) => setFilterQuality(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
            >
              <option value="all">All Quality Grades</option>
              <option value="Premium">Premium</option>
              <option value="Grade A">Grade A</option>
              <option value="Grade B">Grade B</option>
              <option value="Standard">Standard</option>
            </select>
          </div>
        </div>

        {/* Stories Grid */}
        {filteredStories.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-emerald-200 shadow-xl">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center shadow-2xl">
              <Leaf className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-3xl font-black text-gray-900 mb-3">No Stories Found</h3>
            <p className="text-lg text-gray-600 max-w-md mx-auto">
              Check back soon for more harvest stories from our amazing farmers!
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStories.map((story) => {
              const farmer = getFarmerProfile(story.farmer_id);
              return (
                <motion.div
                  key={story.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group bg-white rounded-2xl shadow-lg border-2 border-slate-200 overflow-hidden hover:shadow-2xl hover:border-emerald-300 transition-all cursor-pointer"
                  onClick={() => openStoryDetail(story)}
                >
                  {/* Farmer Profile Header (with optional cover) */}
                  <div className="relative bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 p-0">
                    {story.cover_image_url && (
                      <div className="h-40 w-full relative overflow-hidden">
                        <img src={story.cover_image_url} alt={story.crop_name || 'cover'} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60"></div>
                        <div className="absolute top-2 left-2 flex items-center gap-2">
                          <div className="px-2 py-1 bg-white/30 backdrop-blur-sm rounded-full text-xs font-bold text-white">Story</div>
                        </div>
                      </div>
                    )}
                    <div className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={farmer.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(farmer.name)}&background=10b981&color=fff&bold=true`}
                          alt={farmer.name}
                          className="w-14 h-14 rounded-full border-4 border-white shadow-lg"
                        />
                        {farmer.organic_certified && (
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-white">
                            <BadgeCheck className="w-4 h-4 text-yellow-900" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-black text-white truncate">{farmer.name}</h4>
                        <div className="flex items-center gap-1 text-white/90 text-xs">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{farmer.location}</span>
                        </div>
                        {farmer.tribe_community && (
                          <div className="text-xs text-white/80 font-semibold mt-0.5">
                            {farmer.tribe_community}
                          </div>
                        )}
                      </div>
                    </div>
                    </div>
                  </div>

                  {/* Crop Header */}
                  <div className="relative bg-gradient-to-br from-purple-500 to-pink-500 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-white">
                        <Leaf className="w-5 h-5" />
                        <h3 className="text-xl font-black">{story.crop_name}</h3>
                      </div>
                      {story.quality_grade && (
                        <div className={`px-3 py-1 rounded-full text-xs font-black text-white bg-gradient-to-r ${getQualityColor(story.quality_grade)} shadow-lg`}>
                          {story.quality_grade}
                        </div>
                      )}
                    </div>
                    <div className="text-white/80 text-sm font-semibold mt-1">
                      {story.yield_month}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    {/* Yield Amount */}
                    <div className="mb-4 p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border-2 border-yellow-200">
                      <div className="flex items-baseline gap-2 justify-center">
                        <div className="text-4xl font-black bg-gradient-to-br from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                          {story.yield_amount_kg}
                        </div>
                        <div className="text-lg font-bold text-orange-700">kg</div>
                      </div>
                      <div className="text-center text-xs text-yellow-700 font-bold mt-1">Total Harvest</div>
                    </div>

                    {/* Key Details */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {story.harvest_date && (
                        <div className="flex flex-col gap-1 p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center gap-1 text-blue-700">
                            <Calendar className="w-4 h-4" />
                            <span className="text-xs font-bold">Harvested</span>
                          </div>
                          <span className="text-sm font-black text-blue-900">{new Date(story.harvest_date).toLocaleDateString()}</span>
                        </div>
                      )}
                      {story.elevation_m && (
                        <div className="flex flex-col gap-1 p-3 bg-purple-50 rounded-lg">
                          <div className="flex items-center gap-1 text-purple-700">
                            <Mountain className="w-4 h-4" />
                            <span className="text-xs font-bold">Elevation</span>
                          </div>
                          <span className="text-sm font-black text-purple-900">{story.elevation_m}m</span>
                        </div>
                      )}
                      {story.soil_type && (
                        <div className="flex flex-col gap-1 p-3 bg-green-50 rounded-lg">
                          <div className="flex items-center gap-1 text-green-700">
                            <TreePine className="w-4 h-4" />
                            <span className="text-xs font-bold">Soil Type</span>
                          </div>
                          <span className="text-sm font-black text-green-900 truncate">{story.soil_type}</span>
                        </div>
                      )}
                      {story.processing_method && (
                        <div className="flex flex-col gap-1 p-3 bg-orange-50 rounded-lg">
                          <div className="flex items-center gap-1 text-orange-700">
                            <Factory className="w-4 h-4" />
                            <span className="text-xs font-bold">Processing</span>
                          </div>
                          <span className="text-sm font-black text-orange-900 truncate">{story.processing_method}</span>
                        </div>
                      )}
                    </div>

                    {/* Story Preview */}
                    {story.content && (
                      <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-700 line-clamp-2">{story.content}</p>
                      </div>
                    )}

                    {/* View Details Button */}
                    <button className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group">
                      <Eye className="w-5 h-5" />
                      View Full Story
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowDetailModal(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full my-8 max-w-5xl md:max-h-[90vh] overflow-hidden flex flex-col"
            >
              {(() => {
                const farmer = getFarmerProfile(selectedStory.farmer_id);
                return (
                  <>
                    {/* Modal Header - Farmer Profile + Cover */}
                    <div className="relative bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 rounded-t-2xl p-0">
                      {selectedStory.cover_image_url && (
                        <div className="h-56 w-full relative">
                          <img src={selectedStory.cover_image_url} alt={selectedStory.crop_name || 'cover'} className="w-full h-full object-cover rounded-t-2xl" />
                          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-emerald-900/70"></div>
                        </div>
                      )}
                      <div className="p-6">
                      <button
                        onClick={() => setShowDetailModal(false)}
                        className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
                      >
                        <X className="w-6 h-6 text-white" />
                      </button>

                      <div className="flex items-start gap-4 mb-4">
                        <img
                          src={farmer.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(farmer.name)}&background=10b981&color=fff&bold=true&size=128`}
                          alt={farmer.name}
                          className="w-20 h-20 rounded-2xl border-4 border-white shadow-xl"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h2 className="text-3xl font-black text-white">{farmer.name}</h2>
                            {farmer.organic_certified && (
                              <div className="px-3 py-1 bg-yellow-400 rounded-full flex items-center gap-1">
                                <BadgeCheck className="w-4 h-4 text-yellow-900" />
                                <span className="text-xs font-black text-yellow-900">ORGANIC CERTIFIED</span>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-white text-sm">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span className="font-semibold">{farmer.location}</span>
                            </div>
                            {farmer.experience_years && (
                              <div className="flex items-center gap-1">
                                <Award className="w-4 h-4" />
                                <span className="font-semibold">{farmer.experience_years}+ years experience</span>
                              </div>
                            )}
                            {farmer.tribe_community && (
                              <div className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                <span className="font-semibold">{farmer.tribe_community}</span>
                              </div>
                            )}
                          </div>
                          {farmer.bio && (
                            <p className="text-white/90 text-sm mt-3 leading-relaxed">{farmer.bio}</p>
                          )}
                        </div>
                      </div>

                      {/* Farmer Details Grid */}
                      <div className="grid md:grid-cols-3 gap-3 mt-4">
                        {farmer.specialization && (
                          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
                            <div className="text-white/70 text-xs font-bold mb-1">Specialization</div>
                            <div className="text-white font-black">{farmer.specialization}</div>
                          </div>
                        )}
                        {farmer.total_land_area && (
                          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
                            <div className="text-white/70 text-xs font-bold mb-1">Total Land</div>
                            <div className="text-white font-black">{farmer.total_land_area}</div>
                          </div>
                        )}
                        {farmer.farming_methods && (
                          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
                            <div className="text-white/70 text-xs font-bold mb-1">Methods</div>
                            <div className="text-white font-black text-sm">{farmer.farming_methods}</div>
                          </div>
                        )}
                      </div>

                      {/* Certifications */}
                      {farmer.certifications && farmer.certifications.length > 0 && (
                        <div className="mt-4">
                          <div className="text-white/70 text-xs font-bold mb-2">Certifications</div>
                          <div className="flex flex-wrap gap-2">
                            {farmer.certifications.map((cert, idx) => (
                              <div key={idx} className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full border border-white/30">
                                <span className="text-white text-xs font-bold">{cert}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      </div>
                    </div>

                    {/* Modal Content - Harvest Story */}
                    <div className="overflow-y-auto p-6 flex-1">
                      {/* Crop Header */}
                      <div className="mb-6 p-4 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl border-2 border-purple-200">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Leaf className="w-6 h-6 text-purple-700" />
                            <h3 className="text-2xl font-black text-purple-900">{selectedStory.crop_name}</h3>
                          </div>
                          {selectedStory.quality_grade && (
                            <div className={`px-4 py-2 rounded-xl text-sm font-black text-white bg-gradient-to-r ${getQualityColor(selectedStory.quality_grade)} shadow-lg`}>
                              {selectedStory.quality_grade}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-purple-700 text-sm">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span className="font-bold">{selectedStory.yield_month}</span>
                          </div>
                          {selectedStory.harvest_date && (
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span className="font-bold">Harvested: {new Date(selectedStory.harvest_date).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Yield Amount Prominent */}
                      <div className="mb-6 p-6 bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 rounded-2xl border-2 border-yellow-300 shadow-inner">
                        <div className="flex items-baseline gap-3 justify-center mb-2">
                          <div className="text-6xl font-black bg-gradient-to-br from-yellow-600 via-orange-600 to-red-600 bg-clip-text text-transparent">
                            {selectedStory.yield_amount_kg}
                          </div>
                          <div className="text-2xl font-bold text-orange-700">kg</div>
                        </div>
                        <div className="text-center text-sm text-yellow-800 font-bold">Total Harvest Yield</div>
                      </div>

                      {/* Detailed Information Sections */}
                      <div className="space-y-4">
                        {/* Land Details */}
                        {(selectedStory.land_parcel_id || selectedStory.land_coordinates || selectedStory.elevation_m || selectedStory.soil_type || selectedStory.microclimate) && (
                          <div className="p-4 bg-amber-50 rounded-xl border-2 border-amber-200">
                            <div className="flex items-center gap-2 mb-3">
                              <Mountain className="w-5 h-5 text-amber-700" />
                              <h4 className="text-lg font-black text-amber-900">Land & Environment</h4>
                            </div>
                            <div className="grid md:grid-cols-2 gap-3">
                              {selectedStory.land_parcel_id && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Parcel ID:</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.land_parcel_id}</p>
                                </div>
                              )}
                              {selectedStory.land_coordinates && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Coordinates:</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.land_coordinates}</p>
                                </div>
                              )}
                              {selectedStory.elevation_m && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Elevation:</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.elevation_m} meters above sea level</p>
                                </div>
                              )}
                              {selectedStory.soil_type && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Soil Type:</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.soil_type}</p>
                                </div>
                              )}
                              {selectedStory.microclimate && (
                                <div className="md:col-span-2">
                                  <span className="text-xs text-amber-700 font-bold">Microclimate:</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.microclimate}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Advanced Land Details */}
                        {selectedStory.land_details && (
                          <div className="p-4 bg-amber-50 rounded-xl border-2 border-amber-200">
                            <div className="flex items-center gap-2 mb-3">
                              <Mountain className="w-5 h-5 text-amber-700" />
                              <h4 className="text-lg font-black text-amber-900">Soil Analysis</h4>
                            </div>
                            <div className="grid md:grid-cols-5 gap-3">
                              {selectedStory.land_details.soil_depth_cm != null && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Soil Depth</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.land_details.soil_depth_cm} cm</p>
                                </div>
                              )}
                              {selectedStory.land_details.slope && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Slope</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.land_details.slope}</p>
                                </div>
                              )}
                              {selectedStory.land_details.drainage && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Drainage</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.land_details.drainage}</p>
                                </div>
                              )}
                              {selectedStory.land_details.soil_ph != null && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Soil pH</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.land_details.soil_ph}</p>
                                </div>
                              )}
                              {selectedStory.land_details.soil_moisture_pct != null && (
                                <div>
                                  <span className="text-xs text-amber-700 font-bold">Soil Moisture</span>
                                  <p className="text-sm text-amber-900 font-semibold">{selectedStory.land_details.soil_moisture_pct}%</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Processing Details */}
                        {(selectedStory.processing_method || selectedStory.processing_facility || selectedStory.processing_date || selectedStory.processing_duration_days) && (
                          <div className="p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
                            <div className="flex items-center gap-2 mb-3">
                              <Factory className="w-5 h-5 text-blue-700" />
                              <h4 className="text-lg font-black text-blue-900">Processing Details</h4>
                            </div>
                            <div className="grid md:grid-cols-2 gap-3">
                              {selectedStory.processing_method && (
                                <div>
                                  <span className="text-xs text-blue-700 font-bold">Method:</span>
                                  <p className="text-sm text-blue-900 font-semibold">{selectedStory.processing_method}</p>
                                </div>
                              )}
                              {selectedStory.processing_facility && (
                                <div>
                                  <span className="text-xs text-blue-700 font-bold">Facility:</span>
                                  <p className="text-sm text-blue-900 font-semibold">{selectedStory.processing_facility}</p>
                                </div>
                              )}
                              {selectedStory.processing_date && (
                                <div>
                                  <span className="text-xs text-blue-700 font-bold">Processed On:</span>
                                  <p className="text-sm text-blue-900 font-semibold">{new Date(selectedStory.processing_date).toLocaleDateString()}</p>
                                </div>
                              )}
                              {selectedStory.processing_duration_days && (
                                <div>
                                  <span className="text-xs text-blue-700 font-bold">Duration:</span>
                                  <p className="text-sm text-blue-900 font-semibold">{selectedStory.processing_duration_days} days</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Storage Details */
                        }
                        {(selectedStory.storage_location || selectedStory.storage_conditions || selectedStory.storage_temperature || selectedStory.storage_duration_days) && (
                          <div className="p-4 bg-purple-50 rounded-xl border-2 border-purple-200">
                            <div className="flex items-center gap-2 mb-3">
                              <Warehouse className="w-5 h-5 text-purple-700" />
                              <h4 className="text-lg font-black text-purple-900">Storage Information</h4>
                            </div>
                            <div className="grid md:grid-cols-2 gap-3">
                              {selectedStory.storage_location && (
                                <div>
                                  <span className="text-xs text-purple-700 font-bold">Location:</span>
                                  <p className="text-sm text-purple-900 font-semibold">{selectedStory.storage_location}</p>
                                </div>
                              )}
                              {selectedStory.storage_conditions && (
                                <div>
                                  <span className="text-xs text-purple-700 font-bold">Conditions:</span>
                                  <p className="text-sm text-purple-900 font-semibold">{selectedStory.storage_conditions}</p>
                                </div>
                              )}
                              {selectedStory.storage_temperature && (
                                <div>
                                  <span className="text-xs text-purple-700 font-bold">Temperature:</span>
                                  <p className="text-sm text-purple-900 font-semibold">{selectedStory.storage_temperature}</p>
                                </div>
                              )}
                              {selectedStory.storage_duration_days && (
                                <div>
                                  <span className="text-xs text-purple-700 font-bold">Storage Duration:</span>
                                  <p className="text-sm text-purple-900 font-semibold">{selectedStory.storage_duration_days} days</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Irrigation Events */}
                        {selectedStory.irrigation_events && selectedStory.irrigation_events.length > 0 && (
                          <div className="p-4 bg-cyan-50 rounded-xl border-2 border-cyan-200">
                            <div className="flex items-center gap-2 mb-3">
                              <Droplets className="w-5 h-5 text-cyan-700" />
                              <h4 className="text-lg font-black text-cyan-900">Irrigation Events</h4>
                            </div>
                            <div className="space-y-2">
                              {selectedStory.irrigation_events.map((ev, idx) => (
                                <div key={idx} className="grid md:grid-cols-4 gap-2 bg-white rounded-lg p-3 border border-cyan-100 items-center">
                                  <div className="text-sm font-semibold text-cyan-900">{ev.date ? new Date(ev.date).toLocaleDateString() : '-'}</div>
                                  <div className="text-sm text-cyan-900">{ev.method || '-'}</div>
                                  <div className="text-sm text-cyan-900">{ev.volume_liters != null ? `${ev.volume_liters} L` : '-'}</div>
                                  <div className="text-sm text-cyan-900 md:col-span-1">{ev.notes || ''}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Processing Steps */}
                        {selectedStory.processing_steps && selectedStory.processing_steps.length > 0 && (
                          <div className="p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
                            <div className="flex items-center gap-2 mb-3">
                              <Factory className="w-5 h-5 text-blue-700" />
                              <h4 className="text-lg font-black text-blue-900">Processing Steps</h4>
                            </div>
                            <div className="space-y-2">
                              {selectedStory.processing_steps.map((st, idx) => (
                                <div key={idx} className="grid md:grid-cols-4 gap-2 bg-white rounded-lg p-3 border border-blue-100 items-start">
                                  <div className="text-sm font-semibold text-blue-900">{st.step || `Step ${idx+1}`}</div>
                                  <div className="text-sm text-blue-900">{st.date ? new Date(st.date).toLocaleDateString() : '-'}</div>
                                  <div className="text-sm text-blue-900">{st.duration_hours != null ? `${st.duration_hours} hrs` : '-'}</div>
                                  <div className="text-sm text-blue-900 md:col-span-1">{st.details || ''}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Quality Metrics */}
                        {(selectedStory.quality_grade || selectedStory.moisture_content || selectedStory.quality_notes) && (
                          <div className="p-4 bg-green-50 rounded-xl border-2 border-green-200">
                            <div className="flex items-center gap-2 mb-3">
                              <Star className="w-5 h-5 text-green-700" />
                              <h4 className="text-lg font-black text-green-900">Quality Metrics</h4>
                            </div>
                            <div className="grid md:grid-cols-3 gap-3">
                              {selectedStory.quality_grade && (
                                <div>
                                  <span className="text-xs text-green-700 font-bold">Grade:</span>
                                  <p className="text-sm text-green-900 font-semibold">{selectedStory.quality_grade}</p>
                                </div>
                              )}
                              {selectedStory.moisture_content && (
                                <div>
                                  <span className="text-xs text-green-700 font-bold">Moisture Content:</span>
                                  <p className="text-sm text-green-900 font-semibold">{selectedStory.moisture_content}%</p>
                                </div>
                              )}
                              {selectedStory.quality_notes && (
                                <div className="md:col-span-3">
                                  <span className="text-xs text-green-700 font-bold">Quality Notes:</span>
                                  <p className="text-sm text-green-900 font-semibold">{selectedStory.quality_notes}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Farmer's Story */}
                        {selectedStory.content && (
                          <div className="p-4 bg-slate-50 rounded-xl border-2 border-slate-200">
                            <div className="flex items-center gap-2 mb-3">
                              <MessageCircle className="w-5 h-5 text-slate-700" />
                              <h4 className="text-lg font-black text-slate-900">Farmer's Story</h4>
                            </div>
                            <p className="text-slate-700 leading-relaxed">{selectedStory.content}</p>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-6 pt-4 border-t-2 border-slate-200 flex gap-3">
                        <Link
                          to={`/verify?batch=${encodeURIComponent(selectedStory.id)}`}
                          className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-bold text-center transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                        >
                          <Shield className="w-5 h-5" />
                          Verify on Blockchain
                        </Link>
                        <button
                          onClick={() => setShowDetailModal(false)}
                          className="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-xl font-bold transition-all"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FarmerStoriesPage;
