import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import FooterWave from '../components/FooterWave';
import { 
  Leaf, Calendar, MapPin, Package, Thermometer, User, 
  TrendingUp, Award, Sprout, Search, Filter, ArrowRight,
  Star, CheckCircle, Sparkles, Shield
} from 'lucide-react';
import { motion } from 'framer-motion';

interface YieldEntry {
  id: string;
  farmer_id: string;
  farmer_name: string;
  crop_name: string;
  yield_amount_kg: number;
  yield_month: string;
  harvest_date: string;
  location: string;
  elevation_m: number;
  soil_type: string;
  processing_method: string;
  quality_grade: string;
  moisture_content: number;
  notes: string;
  imageUrl: string;
  rating: number;
  years_experience: number;
}

export default function FarmerYieldsGalleryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGrade, setFilterGrade] = useState<string>('all');
  const [filterCrop, setFilterCrop] = useState<string>('all');

  const allYields = useMemo<YieldEntry[]>(() => [
    {
      id: '1',
      farmer_id: 'F001',
      farmer_name: 'Rajesh Kumar',
      crop_name: 'Black Pepper',
      yield_amount_kg: 450,
      yield_month: 'June 2024',
      harvest_date: 'June 15, 2024',
      location: 'Semmedu, Kollihills',
      elevation_m: 1200,
      soil_type: 'Red Laterite',
      processing_method: 'Sun-Dried Traditional',
      quality_grade: 'Premium',
      moisture_content: 12,
      notes: 'Exceptional harvest this year. The monsoon rains were perfect, and we used only organic manure.',
      imageUrl: 'https://images.unsplash.com/photo-1599909533925-b1d0e4e00c69?w=800&h=600&fit=crop',
      rating: 4.9,
      years_experience: 25
    },
    {
      id: '2',
      farmer_id: 'F002',
      farmer_name: 'Lakshmi Devi',
      crop_name: 'Wild Forest Honey',
      yield_amount_kg: 280,
      yield_month: 'May 2024',
      harvest_date: 'May 10, 2024',
      location: 'Solakkadu Forest',
      elevation_m: 1400,
      soil_type: 'Forest Soil',
      processing_method: 'Cold Extraction',
      quality_grade: 'Premium',
      moisture_content: 18,
      notes: 'Pure wild honey from indigenous bees. Rich in enzymes and pollen.',
      imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784422?w=800&h=600&fit=crop',
      rating: 5.0,
      years_experience: 18
    },
    {
      id: '3',
      farmer_id: 'F003',
      farmer_name: 'Murugan S',
      crop_name: 'Turmeric',
      yield_amount_kg: 850,
      yield_month: 'July 2024',
      harvest_date: 'July 20, 2024',
      location: 'Valavanthi Nadu',
      elevation_m: 1100,
      soil_type: 'Loamy Soil',
      processing_method: 'Stone Ground',
      quality_grade: 'Grade A',
      moisture_content: 10,
      notes: 'High curcumin variety (8%). Traditional stone grinding preserves all natural oils.',
      imageUrl: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=800&h=600&fit=crop',
      rating: 4.8,
      years_experience: 30
    },
    {
      id: '4',
      farmer_id: 'F004',
      farmer_name: 'Selvam R',
      crop_name: 'Foxtail Millet',
      yield_amount_kg: 620,
      yield_month: 'August 2024',
      harvest_date: 'August 5, 2024',
      location: 'Ariyur Nadu',
      elevation_m: 950,
      soil_type: 'Black Cotton Soil',
      processing_method: 'Traditional Threshing',
      quality_grade: 'Grade A',
      moisture_content: 11,
      notes: 'Ancient grain cultivated using traditional methods passed down through generations.',
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&h=600&fit=crop',
      rating: 4.7,
      years_experience: 22
    },
    {
      id: '5',
      farmer_id: 'F005',
      farmer_name: 'Kumar P',
      crop_name: 'Arabica Coffee',
      yield_amount_kg: 420,
      yield_month: 'September 2024',
      harvest_date: 'September 12, 2024',
      location: 'Kundrakadu Estate',
      elevation_m: 1350,
      soil_type: 'Volcanic Soil',
      processing_method: 'Washed Process',
      quality_grade: 'Premium',
      moisture_content: 12,
      notes: 'Shade-grown single-estate coffee with citrus and chocolate notes.',
      imageUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&h=600&fit=crop',
      rating: 4.9,
      years_experience: 15
    },
    {
      id: '6',
      farmer_id: 'F006',
      farmer_name: 'Priya M',
      crop_name: 'Jackfruit',
      yield_amount_kg: 980,
      yield_month: 'June 2024',
      harvest_date: 'June 25, 2024',
      location: 'Pudur Nadu',
      elevation_m: 1050,
      soil_type: 'Red Soil',
      processing_method: 'Natural Ripening',
      quality_grade: 'Grade B',
      moisture_content: 15,
      notes: 'Tree-ripened organic jackfruit. Sweet and aromatic.',
      imageUrl: 'https://images.unsplash.com/photo-1523667864248-fc55f5bad7e2?w=800&h=600&fit=crop',
      rating: 4.6,
      years_experience: 12
    },
    {
      id: '7',
      farmer_id: 'F007',
      farmer_name: 'Venkatesh K',
      crop_name: 'Green Cardamom',
      yield_amount_kg: 185,
      yield_month: 'July 2024',
      harvest_date: 'July 18, 2024',
      location: 'Karavalli Hills',
      elevation_m: 1450,
      soil_type: 'Forest Loam',
      processing_method: 'Smoke Drying',
      quality_grade: 'Premium',
      moisture_content: 10,
      notes: 'Premium grade cardamom with intense aroma. Traditional smoke-drying method.',
      imageUrl: 'https://images.unsplash.com/photo-1596040033229-a0b3b2f7d55c?w=800&h=600&fit=crop',
      rating: 4.8,
      years_experience: 20
    },
    {
      id: '8',
      farmer_id: 'F008',
      farmer_name: 'Anitha S',
      crop_name: 'Tamarind',
      yield_amount_kg: 720,
      yield_month: 'August 2024',
      harvest_date: 'August 22, 2024',
      location: 'Kuzhipannai',
      elevation_m: 980,
      soil_type: 'Sandy Loam',
      processing_method: 'Sun Drying',
      quality_grade: 'Grade A',
      moisture_content: 14,
      notes: 'Rich in antioxidants. Harvested from 50-year-old trees.',
      imageUrl: 'https://images.unsplash.com/photo-1615485291412-5f3d0c35c993?w=800&h=600&fit=crop',
      rating: 4.6,
      years_experience: 16
    },
    {
      id: '9',
      farmer_id: 'F009',
      farmer_name: 'Suresh B',
      crop_name: 'Little Millet',
      yield_amount_kg: 540,
      yield_month: 'September 2024',
      harvest_date: 'September 8, 2024',
      location: 'Valvil Nadu',
      elevation_m: 1020,
      soil_type: 'Red Loamy',
      processing_method: 'Traditional Processing',
      quality_grade: 'Grade A',
      moisture_content: 11,
      notes: 'Gluten-free ancient grain. High in iron and dietary fiber.',
      imageUrl: 'https://images.unsplash.com/photo-1596040033229-a0b3b2f7d55c?w=800&h=600&fit=crop',
      rating: 4.7,
      years_experience: 19
    },
    {
      id: '10',
      farmer_id: 'F010',
      farmer_name: 'Kamala R',
      crop_name: 'Ginger',
      yield_amount_kg: 675,
      yield_month: 'October 2024',
      harvest_date: 'October 5, 2024',
      location: 'Belukurichi',
      elevation_m: 1150,
      soil_type: 'Sandy Loam',
      processing_method: 'Fresh Harvest',
      quality_grade: 'Premium',
      moisture_content: 16,
      notes: 'High-quality ginger with strong aroma and pungency.',
      imageUrl: 'https://images.unsplash.com/photo-1599909533925-b1d0e4e00c69?w=800&h=600&fit=crop',
      rating: 4.9,
      years_experience: 14
    },
    {
      id: '11',
      farmer_id: 'F011',
      farmer_name: 'Ravi Kumar',
      crop_name: 'Coriander',
      yield_amount_kg: 320,
      yield_month: 'July 2024',
      harvest_date: 'July 28, 2024',
      location: 'Ariyur Solai',
      elevation_m: 1080,
      soil_type: 'Loamy Soil',
      processing_method: 'Air Dried',
      quality_grade: 'Grade B',
      moisture_content: 9,
      notes: 'Aromatic coriander seeds with citrus undertones.',
      imageUrl: 'https://images.unsplash.com/photo-1599909533925-b1d0e4e00c69?w=800&h=600&fit=crop',
      rating: 4.5,
      years_experience: 11
    },
    {
      id: '12',
      farmer_id: 'F012',
      farmer_name: 'Meena Devi',
      crop_name: 'Sesame Seeds',
      yield_amount_kg: 280,
      yield_month: 'August 2024',
      harvest_date: 'August 16, 2024',
      location: 'Nallur Nadu',
      elevation_m: 920,
      soil_type: 'Black Soil',
      processing_method: 'Sun Dried',
      quality_grade: 'Grade A',
      moisture_content: 8,
      notes: 'Premium white sesame with high oil content (50%).',
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&h=600&fit=crop',
      rating: 4.7,
      years_experience: 17
    }
  ], []);

  const uniqueCrops = useMemo(() => 
    Array.from(new Set(allYields.map(y => y.crop_name))).sort(),
    [allYields]
  );

  const filteredYields = useMemo(() => {
    return allYields.filter(y => {
      const matchesSearch = y.crop_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            y.farmer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            y.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGrade = filterGrade === 'all' || y.quality_grade === filterGrade;
      const matchesCrop = filterCrop === 'all' || y.crop_name === filterCrop;
      return matchesSearch && matchesGrade && matchesCrop;
    });
  }, [allYields, searchTerm, filterGrade, filterCrop]);

  const getGradeColor = (grade: string) => {
    switch (grade.toLowerCase()) {
      case 'premium': return 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white';
      case 'grade a': return 'bg-gradient-to-r from-green-500 to-emerald-500 text-white';
      case 'grade b': return 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white';
      default: return 'bg-gradient-to-r from-gray-400 to-gray-500 text-white';
    }
  };

  const totalYield = useMemo(() => 
    filteredYields.reduce((sum, y) => sum + y.yield_amount_kg, 0),
    [filteredYields]
  );

  const premiumCount = useMemo(() =>
    filteredYields.filter(y => y.quality_grade === 'Premium').length,
    [filteredYields]
  );

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      
      <section className="relative overflow-hidden bg-gradient-to-r from-emerald-100 via-teal-50 to-cyan-50 py-20">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-emerald-600 mr-3 animate-pulse" />
              <span className="text-black font-bold uppercase tracking-widest text-sm">Farmer Stories</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-center mb-4 text-black">
              Harvest Chronicles
            </h1>
            <p className="text-xl text-black text-center max-w-3xl mx-auto leading-relaxed mb-10">
              Explore authentic yield stories from Kolli Hills farmers. Every harvest tells a story of dedication, tradition, and sustainable farming.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl p-6 border-2 border-emerald-200 shadow-lg text-center"
              >
                <Package className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <div className="text-3xl font-black text-black">{filteredYields.length}</div>
                <div className="text-black text-sm font-semibold">Yield Records</div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl p-6 border-2 border-emerald-200 shadow-lg text-center"
              >
                <TrendingUp className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <div className="text-3xl font-black text-black">{totalYield.toLocaleString()} kg</div>
                <div className="text-black text-sm font-semibold">Total Harvested</div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-2xl p-6 border-2 border-emerald-200 shadow-lg text-center"
              >
                <Award className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                <div className="text-3xl font-black text-black">{premiumCount}</div>
                <div className="text-black text-sm font-semibold">Premium Quality</div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="sticky top-0 z-40 bg-white border-b-2 border-emerald-200 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-black" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search crops, farmers, or locations..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all text-black placeholder-gray-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-black" />
              <select
                value={filterCrop}
                onChange={(e) => setFilterCrop(e.target.value)}
                className="px-4 py-3 rounded-xl border-2 border-emerald-300 focus:border-emerald-500 font-semibold bg-white text-black"
              >
                <option value="all">All Crops ({allYields.length})</option>
                {uniqueCrops.map(crop => (
                  <option key={crop} value={crop}>
                    {crop} ({allYields.filter(y => y.crop_name === crop).length})
                  </option>
                ))}
              </select>
              <select
                value={filterGrade}
                onChange={(e) => setFilterGrade(e.target.value)}
                className="px-4 py-3 rounded-xl border-2 border-emerald-300 focus:border-emerald-500 font-semibold bg-white text-black"
              >
                <option value="all">All Grades</option>
                <option value="Premium">Premium ({allYields.filter(y => y.quality_grade === 'Premium').length})</option>
                <option value="Grade A">Grade A ({allYields.filter(y => y.quality_grade === 'Grade A').length})</option>
                <option value="Grade B">Grade B ({allYields.filter(y => y.quality_grade === 'Grade B').length})</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-12">
        {filteredYields.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <div className="text-xl font-bold text-gray-600">No yields found</div>
            <p className="text-gray-500 mt-2">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredYields.map((yieldEntry, index) => (
              <motion.div
                key={yieldEntry.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border-2 border-emerald-100 hover:border-emerald-300"
              >
                <div className="absolute top-4 right-4 z-10">
                  <div className={`px-3 py-1 rounded-full text-xs font-black shadow-lg ${getGradeColor(yieldEntry.quality_grade)}`}>
                    <Award className="w-3 h-3 inline mr-1" />
                    {yieldEntry.quality_grade}
                  </div>
                </div>

                <div className="relative h-48 overflow-hidden">
                  <img
                    src={yieldEntry.imageUrl}
                    alt={yieldEntry.crop_name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-2xl font-black text-white drop-shadow-lg">{yieldEntry.crop_name}</h3>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-black">{yieldEntry.farmer_name}</div>
                      <div className="text-xs text-black">{yieldEntry.years_experience} years exp.</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      <span className="text-sm font-bold text-black">{yieldEntry.rating}</span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl p-4 mb-4 border border-amber-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-black font-semibold">Total Yield</div>
                        <div className="text-3xl font-black text-black">{yieldEntry.yield_amount_kg} <span className="text-lg">kg</span></div>
                      </div>
                      <TrendingUp className="w-12 h-12 text-amber-500 opacity-50" />
                    </div>
                    <div className="mt-2 text-sm text-black font-semibold flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {yieldEntry.yield_month}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-3 text-sm text-black">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span className="font-semibold">{yieldEntry.location}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                    <div className="flex items-start gap-2 bg-purple-50 rounded-lg p-2 border border-purple-200">
                      <TrendingUp className="w-4 h-4 text-purple-600 mt-0.5" />
                      <div>
                        <div className="font-semibold text-black text-xs">Elevation</div>
                        <div className="text-black text-xs">{yieldEntry.elevation_m} m</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 bg-cyan-50 rounded-lg p-2 border border-cyan-200">
                      <Thermometer className="w-4 h-4 text-cyan-600 mt-0.5" />
                      <div>
                        <div className="font-semibold text-black text-xs">Moisture</div>
                        <div className="text-black text-xs">{yieldEntry.moisture_content}%</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 bg-amber-50 rounded-lg p-2 border border-amber-200 col-span-2">
                      <Sprout className="w-4 h-4 text-amber-600 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-semibold text-black text-xs">Soil</div>
                        <div className="text-black text-xs truncate">{yieldEntry.soil_type}</div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="text-xs font-semibold text-black mb-1 flex items-center gap-1">
                      <Leaf className="w-3 h-3" />
                      Farmer's Note
                    </div>
                    <div className="text-sm text-black line-clamp-2">{yieldEntry.notes}</div>
                  </div>

                  <Link
                    to="/verify"
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl"
                  >
                    <Shield className="w-5 h-5" />
                    Verify & View Details
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>

                <div className="absolute bottom-4 right-4">
                  <CheckCircle className="w-6 h-6 text-emerald-500 drop-shadow-lg" />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <FooterWave />
    </div>
  );
}
