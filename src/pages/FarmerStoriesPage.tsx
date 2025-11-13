import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Package,
  Search,
  X,
  Users,
  CheckCircle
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

  const farmerProfiles: Record<string, FarmerProfile> = {
    'farmer1@example.com': {
      farmer_id: 'farmer1@example.com',
      name: 'Ravi Kumar',
      location: 'Kolli Hills, Tamil Nadu',
      experience_years: 25,
      total_land_area: '5 acres',
      organic_certified: true,
      specialization: 'Coffee & Spices',
      tribe_community: 'Malasar Tribe',
      farming_methods: 'Traditional Organic Farming',
      bio: 'Third-generation farmer dedicated to preserving traditional farming methods.',
      avatar: 'https://i.pravatar.cc/150?img=12'
    }
  };

  useEffect(() => {
    loadAllStories();
  }, []);

  useEffect(() => {
    if (!showDetailModal) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [showDetailModal]);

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

  const openStoryDetail = (story: BlogPost) => {
    setSelectedStory(story);
    setShowDetailModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <SiteHeader />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-black mx-auto mb-4"></div>
            <p className="text-xl font-bold text-gray-900">Loading farmer stories...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-black hover:bg-gray-800 text-white transition-all font-semibold text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Link>
          </div>

          <div className="bg-white rounded-xl p-8 md:p-12 border-2 border-black">
            <div className="inline-block px-4 py-1.5 bg-black text-white text-xs font-bold tracking-widest mb-4">
              FARMER STORIES
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 mb-3 leading-tight">
              Harvest Stories from Kolli Hills
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-gray-700 leading-relaxed max-w-2xl mb-6 sm:mb-8">
              Authentic stories from tribal farmers. Traditional methods, organic practices, sustainable agriculture.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-300">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                  <div className="text-xl sm:text-2xl font-black">{Object.keys(farmerProfiles).length}</div>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-gray-600">Farmers</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-300">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-5 h-5" />
                  <div className="text-2xl font-black">{stories.length}</div>
                </div>
                <div className="text-sm font-semibold text-gray-600">Stories</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-300">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-5 h-5" />
                  <div className="text-2xl font-black">
                    {stories.reduce((sum, s) => sum + (s.yield_amount_kg || 0), 0).toFixed(0)}
                  </div>
                </div>
                <div className="text-sm font-semibold text-gray-600">Total KG</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-300">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5" />
                  <div className="text-2xl font-black">100%</div>
                </div>
                <div className="text-sm font-semibold text-gray-600">Organic</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 sm:mb-8 bg-white rounded-xl p-4 sm:p-5 border border-gray-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search stories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transition-all font-medium"
              />
            </div>
            <select
              value={filterCrop}
              onChange={(e) => setFilterCrop(e.target.value)}
              className="px-4 py-3 rounded-lg border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transition-all font-medium bg-white"
            >
              <option value="all">All Crops</option>
              {uniqueCrops.map(crop => (
                <option key={crop} value={crop}>{crop}</option>
              ))}
            </select>
            <select
              value={filterQuality}
              onChange={(e) => setFilterQuality(e.target.value)}
              className="px-4 py-3 rounded-lg border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transition-all font-medium bg-white"
            >
              <option value="all">All Grades</option>
              <option value="Premium">Premium</option>
              <option value="Grade A">Grade A</option>
              <option value="Grade B">Grade B</option>
            </select>
          </div>
        </div>

        {/* Stories Grid */}
        {filteredStories.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-300">
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-2xl font-black text-gray-900 mb-2">No Stories Found</h3>
            <p className="text-gray-600">Check back soon for more harvest stories!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredStories.map((story) => {
              const farmer = getFarmerProfile(story.farmer_id);
              return (
                <div
                  key={story.id}
                  className="group bg-white rounded-xl border-2 border-gray-300 hover:border-black overflow-hidden transition-all cursor-pointer"
                  onClick={() => openStoryDetail(story)}
                >
                  {story.cover_image_url && (
                    <div className="h-48 w-full overflow-hidden bg-gray-100">
                      <img 
                        src={story.cover_image_url} 
                        alt={story.crop_name || 'cover'} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                    </div>
                  )}
                  
                  <div className="p-6">
                    {/* Farmer */}
                    <div className="flex items-center gap-3 mb-4">
                      <img
                        src={farmer.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(farmer.name)}&background=000&color=fff`}
                        alt={farmer.name}
                        className="w-12 h-12 rounded-full border-2 border-gray-300"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 truncate">{farmer.name}</h4>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{farmer.location}</span>
                        </div>
                      </div>
                      {farmer.organic_certified && (
                        <CheckCircle className="w-5 h-5 flex-shrink-0" />
                      )}
                    </div>

                    {/* Crop */}
                    <div className="mb-4">
                      <h3 className="text-xl font-black text-black mb-1">{story.crop_name}</h3>
                      {story.quality_grade && (
                        <span className="inline-block px-2 py-0.5 bg-black text-white text-xs font-bold rounded">
                          {story.quality_grade}
                        </span>
                      )}
                    </div>

                    {/* Yield */}
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="text-center">
                        <div className="text-3xl font-black text-black">{story.yield_amount_kg}</div>
                        <div className="text-sm font-semibold text-gray-600">kg harvested</div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                      {story.harvest_date && (
                        <div className="flex items-center gap-1.5 text-gray-700">
                          <Calendar className="w-4 h-4" />
                          <span className="font-medium truncate">{new Date(story.harvest_date).toLocaleDateString()}</span>
                        </div>
                      )}
                      {story.yield_month && (
                        <div className="font-medium text-gray-700 truncate">{story.yield_month}</div>
                      )}
                    </div>

                    {/* Story Preview */}
                    {story.content && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-4">{story.content}</p>
                    )}

                    {/* View Button */}
                    <button
                      onClick={(e) => { e.stopPropagation(); openStoryDetail(story); }}
                      className="w-full py-3 bg-black hover:bg-gray-800 text-white rounded-lg font-bold text-sm transition-all"
                    >
                      VIEW FULL STORY
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Modal */}
      {showDetailModal && selectedStory && (
        <div
          onClick={() => setShowDetailModal(false)}
          className="fixed inset-0 bg-black/80 z-[10000] flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl w-full max-w-3xl my-4 sm:my-8 max-h-[90vh] sm:max-h-[85vh] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex-shrink-0 border-b-2 border-gray-200 p-4 sm:p-6 relative">
              <button
                onClick={() => setShowDetailModal(false)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 sm:w-10 sm:h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors z-10"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              
              {(() => {
                const farmer = getFarmerProfile(selectedStory.farmer_id);
                return (
                  <div className="flex items-start gap-4 pr-12">
                    <img
                      src={farmer.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(farmer.name)}&background=000&color=fff`}
                      alt={farmer.name}
                      className="w-16 h-16 rounded-full border-2 border-gray-300 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-2xl font-black text-black">{farmer.name}</h2>
                        {farmer.organic_certified && (
                          <span className="inline-flex items-center px-2 py-0.5 bg-black text-white text-xs font-bold rounded">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            ORGANIC
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-600 text-sm mb-2">
                        <MapPin className="w-4 h-4" />
                        <span>{farmer.location}</span>
                      </div>
                      {farmer.bio && (
                        <p className="text-sm text-gray-600">{farmer.bio}</p>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6">
                <h3 className="text-3xl font-black text-black mb-2">{selectedStory.crop_name}</h3>
                {selectedStory.quality_grade && (
                  <span className="inline-block px-3 py-1 bg-black text-white text-sm font-bold rounded">
                    {selectedStory.quality_grade}
                  </span>
                )}
              </div>

              {/* Yield */}
              <div className="mb-6 p-6 bg-gray-50 rounded-lg border-2 border-gray-200 text-center">
                <div className="text-5xl font-black text-black mb-1">{selectedStory.yield_amount_kg}</div>
                <div className="text-base font-bold text-gray-600">KG HARVESTED</div>
              </div>

              {/* Details */}
              <div className="space-y-4">
                {selectedStory.harvest_date && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm font-bold text-gray-600 mb-1">Harvest Date</div>
                    <div className="font-semibold text-black">{new Date(selectedStory.harvest_date).toLocaleDateString()}</div>
                  </div>
                )}
                
                {selectedStory.content && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm font-bold text-gray-600 mb-2">Story</div>
                    <p className="text-gray-700 leading-relaxed">{selectedStory.content}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex-shrink-0 border-t-2 border-gray-200 p-6">
              <button
                onClick={() => setShowDetailModal(false)}
                className="w-full py-3 bg-black hover:bg-gray-800 text-white rounded-lg font-bold transition-colors"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerStoriesPage;
