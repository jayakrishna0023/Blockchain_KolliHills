import { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import FooterWave from '../components/FooterWave';
import { 
  Shield, Leaf, Sparkles, Sprout, Award, MapPin, Star, ArrowRight,
  TrendingUp, Users, Package, CheckCircle, Search,
  Download, Eye, ChevronRight, Zap, Clock, BadgeCheck, X,
  User, Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ConsumerDashboard() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);

  const stats = [
    { icon: Package, label: 'Products Available', value: '2,500+', color: 'emerald' },
    { icon: Users, label: 'Verified Farmers', value: '450+', color: 'blue' },
    { icon: CheckCircle, label: 'Quality Verified', value: '100%', color: 'green' },
    { icon: Award, label: 'Certifications', value: '25+', color: 'amber' }
  ];

  const categories = [
    { id: 'all', name: 'All Products', icon: Package, count: 2500 },
    { id: 'spices', name: 'Spices', icon: Sparkles, count: 850 },
    { id: 'honey', name: 'Honey', icon: Leaf, count: 320 },
    { id: 'grains', name: 'Grains & Millets', icon: Sprout, count: 620 },
    { id: 'fruits', name: 'Fruits', icon: Award, count: 410 }
  ];

  const featuredProducts = [
    {
      id: 1,
      name: 'Premium Black Pepper',
      category: 'Spices',
      batchId: 'ABC123',
      imageUrl: 'https://i.pinimg.com/736x/21/1d/81/211d81f881b8cbada123dfb1856b9c45.jpg',
      farmer: 'Rajesh Kumar',
      tribalCommunity: 'Malasar Tribe',
      location: 'Semmedu, Kollihills',
      elevation: '1200m above sea level',
      description: 'Sun-dried, high-potency black pepper with 7% piperine content',
      rating: 4.9,
      reviews: 234,
      tags: ['Organic', 'Sun-Dried'],
      discount: 10,
      harvestDate: 'June 2024',
      harvestJourney: [
        { step: 1, title: 'Land Selection', description: 'Tribal farmers select pristine forest land at 1200m elevation with rich red laterite soil, perfect for pepper cultivation', icon: '🏔️', month: 'January' },
        { step: 2, title: 'Traditional Planting', description: 'Using 500-year-old tribal techniques, pepper vines are planted near support trees during monsoon season', icon: '🌱', month: 'February' },
        { step: 3, title: 'Organic Nourishment', description: 'Natural cow manure and forest compost applied following ancestral wisdom passed through generations', icon: '🌿', month: 'March-May' },
        { step: 4, title: 'Monsoon Care', description: 'Tribal women tend to plants daily, removing weeds by hand and ensuring proper water drainage', icon: '💧', month: 'June-August' },
        { step: 5, title: 'Hand Harvesting', description: 'Skilled tribal harvesters pick only ripe berries at peak maturity, ensuring maximum piperine content', icon: '👐', month: 'September' },
        { step: 6, title: 'Sun Drying', description: 'Berries spread on traditional bamboo mats and sun-dried for 7 days using ancient tribal methods', icon: '☀️', month: 'September' },
        { step: 7, title: 'Quality Sorting', description: 'Tribal elders inspect each peppercorn, removing any imperfect ones to ensure premium quality', icon: '✨', month: 'October' },
        { step: 8, title: 'Community Packaging', description: 'Women from tribal self-help groups package the pepper with love and traditional blessings', icon: '📦', month: 'October' }
      ]
    },
    {
      id: 2,
      name: 'Wild Forest Honey',
      category: 'Honey',
      batchId: 'DEF456',
      imageUrl: 'https://i.pinimg.com/736x/e0/56/e4/e056e49a5977d56b648149a0d7f80882.jpg',
      farmer: 'Lakshmi Devi',
      tribalCommunity: 'Irular Tribe',
      location: 'Solakkadu Forest',
      elevation: '1400m above sea level',
      description: 'Raw, unprocessed multi-floral honey with natural enzymes',
      rating: 5.0,
      reviews: 412,
      tags: ['Raw', 'Wild'],
      discount: 15,
      harvestDate: 'May 2024',
      harvestJourney: [
        { step: 1, title: 'Forest Scouting', description: 'Tribal honey hunters venture deep into pristine forests, following ancient trails known only to their community', icon: '🌳', month: 'March' },
        { step: 2, title: 'Hive Location', description: 'Using traditional songs and smoke signals, they locate wild bee colonies in ancient trees and rock crevices', icon: '🐝', month: 'April' },
        { step: 3, title: 'Ritual Prayers', description: 'Before harvest, tribal elders perform sacred rituals thanking the forest spirits and bee gods', icon: '🙏', month: 'April' },
        { step: 4, title: 'Night Harvest', description: 'Under full moon light, skilled climbers ascend tall trees using bamboo ladders and traditional ropes', icon: '🌙', month: 'May' },
        { step: 5, title: 'Gentle Collection', description: 'Using smoke from sacred herbs, honey is carefully extracted without harming bees or destroying hives', icon: '💨', month: 'May' },
        { step: 6, title: 'Natural Filtering', description: 'Honey strained through handwoven cotton cloth, preserving all natural enzymes and pollen', icon: '🧺', month: 'May' },
        { step: 7, title: 'Purity Testing', description: 'Tribal honey masters test purity using traditional methods passed down for 2000 years', icon: '🔬', month: 'May' },
        { step: 8, title: 'Sacred Bottling', description: 'Stored in earthen pots and glass jars blessed by tribal shamans for wellness', icon: '🏺', month: 'June' }
      ]
    },
    {
      id: 3,
      name: 'Organic Turmeric Powder',
      category: 'Spices',
      batchId: 'GHI789',
      imageUrl: 'https://i.pinimg.com/1200x/80/16/1e/80161eabb977916628dbf206c0942594.jpg',
      farmer: 'Murugan S',
      tribalCommunity: 'Kurumba Tribe',
      location: 'Valavanthi Nadu',
      elevation: '1100m above sea level',
      description: 'High curcumin (8%) stone-ground turmeric',
      rating: 4.8,
      reviews: 189,
      tags: ['High Curcumin', 'Organic'],
      discount: 0,
      harvestDate: 'July 2024',
      harvestJourney: [
        { step: 1, title: 'Sacred Soil Preparation', description: 'Tribal farmers prepare loamy soil enriched with forest leaves and cow dung following 800-year-old practices', icon: '🌏', month: 'November' },
        { step: 2, title: 'Seed Blessing Ceremony', description: 'High-yield turmeric rhizomes blessed in tribal temple ceremony before planting', icon: '🎉', month: 'December' },
        { step: 3, title: 'Monsoon Planting', description: 'Women plant turmeric in raised beds with proper spacing, singing traditional planting songs', icon: '🌧️', month: 'January' },
        { step: 4, title: 'Organic Care', description: 'Regular mulching with forest leaves, watering from natural springs, zero chemicals used', icon: '🍃', month: 'February-June' },
        { step: 5, title: 'Maturity Watching', description: 'Tribal elders check plants daily, waiting for perfect yellow leaves indicating harvest readiness', icon: '👁️', month: 'July' },
        { step: 6, title: 'Hand Digging', description: 'Rhizomes carefully dug by hand to avoid damage, sorted by size and quality', icon: '⛏️', month: 'August' },
        { step: 7, title: 'Traditional Boiling', description: 'Boiled in copper vessels with natural alkaloids to enhance curcumin content to 8%', icon: '🔥', month: 'August' },
        { step: 8, title: 'Stone Grinding', description: 'Dried rhizomes ground using 200-year-old stone grinders powered by water wheels', icon: '⚙️', month: 'September' }
      ]
    },
    {
      id: 4,
      name: 'Assorted Millets Mix',
      category: 'Grains',
      batchId: 'JKL012',
      imageUrl: 'https://i.pinimg.com/736x/80/71/02/807102da9615d56de02ab98285fec564.jpg',
      farmer: 'Selvam R',
      tribalCommunity: 'Kattunayakan Tribe',
      location: 'Ariyur Nadu',
      elevation: '950m above sea level',
      description: 'Gluten-free blend of 5 indigenous millets',
      rating: 4.7,
      reviews: 156,
      tags: ['Gluten-Free', 'High Fiber'],
      discount: 5,
      harvestDate: 'August 2024',
      harvestJourney: [
        { step: 1, title: 'Ancient Seed Selection', description: 'Tribal seed keepers select 5 heritage millet varieties preserved for 3000+ years', icon: '🌾', month: 'May' },
        { step: 2, title: 'Rain-Fed Farming', description: 'Millets sown in black cotton soil relying purely on monsoon rains, no irrigation needed', icon: '🌦️', month: 'June' },
        { step: 3, title: 'Companion Planting', description: 'Tribal farmers grow pulses alongside millets, enriching soil naturally', icon: '🌻', month: 'June-July' },
        { step: 4, title: 'Bird Protection', description: 'Traditional scarecrows and singing by tribal children protect ripening grains from birds', icon: '🪶', month: 'July' },
        { step: 5, title: 'Harvest Festival', description: 'Community celebrates harvest with traditional dances and thanksgiving ceremonies', icon: '🎊', month: 'August' },
        { step: 6, title: 'Hand Threshing', description: 'Tribal women thresh millets by hand, preserving grain integrity and nutritional value', icon: '🥘', month: 'August' },
        { step: 7, title: 'Wind Winnowing', description: 'Grains cleaned using traditional wind winnowing techniques passed through 50 generations', icon: '💨', month: 'September' },
        { step: 8, title: 'Sacred Mixing', description: 'Five millets mixed in specific ratios known only to tribal grain masters', icon: '⚖️', month: 'September' }
      ]
    },
    {
      id: 5,
      name: 'Arabica Coffee Beans',
      category: 'Coffee',
      batchId: 'MNO345',
      imageUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&h=600&fit=crop',
      farmer: 'Kumar P',
      tribalCommunity: 'Paniyan Tribe',
      location: 'Kundrakadu Estate',
      elevation: '1350m above sea level',
      description: 'Shade-grown single-estate Arabica with citrus notes',
      rating: 4.9,
      reviews: 298,
      tags: ['Shade-Grown', 'Single-Estate'],
      discount: 0,
      harvestDate: 'September 2024',
      harvestJourney: [
        { step: 1, title: 'Forest Coffee Plantation', description: 'Coffee grown under natural forest canopy alongside native trees, preserving biodiversity', icon: '🌲', month: 'Year-round' },
        { step: 2, title: 'Organic Shade Management', description: 'Tribal workers maintain perfect shade using indigenous trees, following traditional forest wisdom', icon: '🌳', month: 'January-March' },
        { step: 3, title: 'Blossom Season', description: 'Coffee flowers bloom with jasmine-like fragrance, tribal children celebrate the white flower season', icon: '🌸', month: 'April' },
        { step: 4, title: 'Cherry Watch', description: 'Experienced tribal coffee pickers monitor berry ripening, waiting for perfect deep red color', icon: '👀', month: 'May-August' },
        { step: 5, title: 'Selective Picking', description: 'Only fully ripe cherries hand-picked by skilled tribal women, multiple passes ensure quality', icon: '☕', month: 'September' },
        { step: 6, title: 'Water Washing', description: 'Cherries washed in natural spring water, pulp removed using traditional wooden equipment', icon: '💧', month: 'September' },
        { step: 7, title: 'Patio Drying', description: 'Beans spread on raised drying beds, turned every 2 hours by tribal workers for 15 days', icon: '☀️', month: 'September-October' },
        { step: 8, title: 'Hand Sorting', description: 'Tribal experts sort beans by size and color, ensuring only premium grade beans', icon: '✅', month: 'October' }
      ]
    },
    {
      id: 6,
      name: 'Organic Jackfruit',
      category: 'Fruits',
      batchId: 'PQR678',
      imageUrl: 'https://i.pinimg.com/1200x/63/10/54/6310546ba5dd54444ff012b42c2f92e9.jpg',
      farmer: 'Priya M',
      tribalCommunity: 'Mullukurumba Tribe',
      location: 'Pudur Nadu',
      elevation: '1050m above sea level',
      description: 'Tree-ripened, naturally sweet jackfruit pulp',
      rating: 4.6,
      reviews: 143,
      tags: ['Organic', 'Tree-Ripened'],
      discount: 8,
      harvestDate: 'June 2024',
      harvestJourney: [
        { step: 1, title: 'Heritage Tree Care', description: 'Tribal families care for 100+ year old jackfruit trees inherited from ancestors', icon: '🌳', month: 'Year-round' },
        { step: 2, title: 'Flowering Season', description: 'Tiny flowers appear on trunk and branches, tribal women perform fruiting ceremonies', icon: '🌼', month: 'January' },
        { step: 3, title: 'Natural Pollination', description: 'Indigenous bees and insects pollinate flowers, no human intervention needed', icon: '🐝', month: 'January-February' },
        { step: 4, title: 'Fruit Development', description: 'Tribal farmers monitor growing fruits, protecting from pests using traditional herbal sprays', icon: '🍈', month: 'March-May' },
        { step: 5, title: 'Ripeness Testing', description: 'Experienced tribal harvesters tap fruits and smell to determine perfect ripeness', icon: '👃', month: 'June' },
        { step: 6, title: 'Careful Harvesting', description: 'Fruits lowered gently using ropes and bamboo poles to prevent damage', icon: '🪢', month: 'June' },
        { step: 7, title: 'Traditional Opening', description: 'Tribal women open fruits using ancestral cutting techniques, separating sweet bulbs', icon: '🔪', month: 'June' },
        { step: 8, title: 'Fresh Processing', description: 'Bulbs processed within 2 hours of harvest, packed with tribal cooperative blessing', icon: '📦', month: 'June' }
      ]
    },
    {
      id: 7,
      name: 'Green Cardamom',
      category: 'Spices',
      batchId: 'STU901',
      imageUrl: 'https://i.pinimg.com/736x/34/0e/07/340e07904449a6dada551e3c123d67dc.jpg',
      farmer: 'Venkatesh K',
      tribalCommunity: 'Betta Kurumba Tribe',
      location: 'Karavalli Hills',
      elevation: '1450m above sea level',
      description: 'Premium grade cardamom pods with intense aroma',
      rating: 4.8,
      reviews: 176,
      tags: ['Premium', 'Aromatic'],
      discount: 0,
      harvestDate: 'July 2024',
      harvestJourney: [
        { step: 1, title: 'Mountain Plantation', description: 'Cardamom grown at 1450m in misty mountain slopes with perfect temperature and humidity', icon: '⛰️', month: 'Year-round' },
        { step: 2, title: 'Shade Creation', description: 'Tribal farmers maintain forest tree canopy providing 70% shade essential for cardamom', icon: '🌲', month: 'Ongoing' },
        { step: 3, title: 'Monsoon Nourishment', description: 'Plants thrive in monsoon mist and rains, tribal workers ensure proper drainage', icon: '🌧️', month: 'June-September' },
        { step: 4, title: 'Flower to Pod', description: 'Beautiful white flowers transform into green capsules, tribal children sing to encourage growth', icon: '🌺', month: 'April-June' },
        { step: 5, title: 'Pod Maturity', description: 'Tribal cardamom experts check pod color and size daily for perfect harvest timing', icon: '👁️', month: 'July' },
        { step: 6, title: 'Hand Picking', description: 'Only fully mature green pods hand-picked by skilled tribal women with 30+ years experience', icon: '✋', month: 'July-August' },
        { step: 7, title: 'Smoke Drying', description: 'Pods dried over controlled wood smoke using 400-year-old tribal smoking chambers', icon: '💨', month: 'August' },
        { step: 8, title: 'Premium Grading', description: 'Tribal grading masters select only extra-bold green pods for premium category', icon: '⭐', month: 'August' }
      ]
    },
    {
      id: 8,
      name: 'Tamarind Concentrate',
      category: 'Spices',
      batchId: 'VWX234',
      imageUrl: 'https://i.pinimg.com/736x/92/95/b2/9295b207645eb3044ce97718de796216.jpg',
      farmer: 'Anitha S',
      tribalCommunity: 'Jenu Kuruba Tribe',
      location: 'Kuzhipannai',
      elevation: '980m above sea level',
      description: 'Pure tamarind extract rich in antioxidants',
      rating: 4.6,
      reviews: 128,
      tags: ['Pure', 'No Additives'],
      discount: 12,
      harvestDate: 'August 2024',
      harvestJourney: [
        { step: 1, title: 'Ancient Tamarind Groves', description: 'Tribal community cares for 200-year-old tamarind trees considered sacred in their culture', icon: '🌳', month: 'Year-round' },
        { step: 2, title: 'Spring Blossoms', description: 'Yellow-red flowers bloom in clusters, tribal festivals celebrate the flowering season', icon: '🌸', month: 'March' },
        { step: 3, title: 'Pod Formation', description: 'Pods develop over 6 months, tribal farmers ensure trees get natural nutrition from forest floor', icon: '🫘', month: 'April-July' },
        { step: 4, title: 'Natural Fall Collection', description: 'Ripe pods fall naturally, tribal children collect them singing traditional gathering songs', icon: '👧', month: 'August' },
        { step: 5, title: 'Sun Curing', description: 'Pods spread on village grounds for sun-drying, community guards them from animals', icon: '☀️', month: 'August' },
        { step: 6, title: 'Shell Removal', description: 'Tribal women crack shells by hand, separating pulp with traditional wooden tools', icon: '🔨', month: 'September' },
        { step: 7, title: 'Traditional Extraction', description: 'Pulp processed using ancient tribal methods preserving all natural antioxidants', icon: '🫙', month: 'September' },
        { step: 8, title: 'Purity Packaging', description: 'Concentrate packed in traditional earthen pots and modern jars by tribal women cooperatives', icon: '🏺', month: 'September' }
      ]
    }
  ];

  const benefits = [
    {
      icon: BadgeCheck,
      title: 'Blockchain Verified',
      description: 'Every product tracked from farm to your table with immutable records'
    },
    {
      icon: Users,
      title: 'Direct from Farmers',
      description: 'Support local farmers and get authentic products at fair prices'
    },
    {
      icon: Leaf,
      title: '100% Organic',
      description: 'Naturally grown without chemicals, certified organic practices'
    },
    {
      icon: Download,
      title: 'Complete Transparency',
      description: 'Download complete land details, chemical usage, and cultivation history'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-emerald-50/30 to-white">
      <SiteHeader />

      <main>
        {/* Hero Section */}
        <section className="relative px-6 pt-8 pb-16 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full blur-3xl opacity-30 -z-10" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-100 to-cyan-100 rounded-full blur-3xl opacity-30 -z-10" />

          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 border border-emerald-200 mb-6">
                  <Zap className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm font-bold text-emerald-900">Blockchain Powered Marketplace</span>
                </div>

                <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 leading-tight">
                  Fresh from <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Kollihills</span><br />
                  Direct to You
                </h1>

                <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                  Discover authentic organic products from tribal farmers. Every purchase is blockchain-verified 
                  for complete transparency and traceability.
                </p>

                <div className="flex flex-wrap gap-4 mb-10">
                  <Link
                    to="/verify"
                    className="group px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center gap-3"
                  >
                    <Shield className="w-6 h-6" />
                    Verify Product
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <button 
                    onClick={() => {
                      const productsSection = document.getElementById('products-section');
                      if (productsSection) {
                        productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className="px-8 py-4 bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-900 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-3"
                  >
                    <Search className="w-6 h-6" />
                    Browse Products
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-black text-emerald-600">2,500+</div>
                    <div className="text-sm text-gray-600 font-semibold">Products</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-blue-600">450+</div>
                    <div className="text-sm text-gray-600 font-semibold">Farmers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-black text-amber-600">100%</div>
                    <div className="text-sm text-gray-600 font-semibold">Verified</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&h=600&fit=crop"
                    alt="Kollihills Farm"
                    className="w-full h-[500px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  
                  <div className="absolute bottom-8 left-8 right-8 bg-white/95 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                        <Leaf className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-600 font-semibold">Latest Harvest</div>
                        <div className="font-black text-gray-900">Premium Black Pepper</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>Semmedu</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>Harvested June 2024</span>
                      </div>
                      <div className="flex items-center gap-1 text-emerald-600 font-bold ml-auto">
                        <CheckCircle className="w-4 h-4" />
                        <span>Verified</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="px-6 py-12 border-y border-gray-200 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-${stat.color}-100 flex items-center justify-center`}>
                    <stat.icon className={`w-8 h-8 text-${stat.color}-600`} />
                  </div>
                  <div className="text-4xl font-black text-gray-900 mb-2">{stat.value}</div>
                  <div className="text-gray-600 font-semibold">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="px-6 py-16 bg-gradient-to-br from-emerald-50 to-teal-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-black text-gray-900 mb-4">Why Choose Kollihills?</h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Experience the difference of blockchain-verified, farm-fresh organic products
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100"
                >
                  <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6">
                    <benefit.icon className="w-7 h-7 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-black text-gray-900 mb-3">{benefit.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="px-6 py-16 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-4xl font-black text-gray-900 mb-2">Shop by Category</h2>
                <p className="text-lg text-gray-600">Explore our wide range of organic products</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveCategory(category.id)}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 ${
                    activeCategory === category.id
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl'
                      : 'bg-white border-gray-200 text-gray-900 hover:border-emerald-300 hover:shadow-lg'
                  }`}
                >
                  <category.icon className={`w-8 h-8 mx-auto mb-3 ${activeCategory === category.id ? 'text-white' : 'text-emerald-600'}`} />
                  <div className={`font-bold text-sm mb-1 ${activeCategory === category.id ? 'text-white' : 'text-gray-900'}`}>
                    {category.name}
                  </div>
                  <div className={`text-xs ${activeCategory === category.id ? 'text-emerald-100' : 'text-gray-500'}`}>
                    {category.count} items
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section id="products-section" className="px-6 py-16 bg-gradient-to-b from-white to-emerald-50/30">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-4xl font-black text-gray-900 mb-2">Featured Products</h2>
                <p className="text-lg text-gray-600">Handpicked premium selection from our farmers</p>
              </div>
              <Link
                to="/verify"
                className="hidden md:flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 hover:border-emerald-600 rounded-2xl font-bold text-gray-900 hover:text-emerald-600 transition-all shadow-md hover:shadow-lg"
              >
                <Shield className="w-5 h-5" />
                Verify Product
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  onClick={() => {
                    setSelectedProduct(product);
                    setShowModal(true);
                  }}
                  className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 cursor-pointer"
                >
                  <div className="relative h-56 overflow-hidden bg-gray-100">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {product.discount > 0 && (
                      <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 text-white rounded-full text-sm font-bold">
                        -{product.discount}%
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-all transform scale-75 group-hover:scale-100 bg-white rounded-full p-4">
                        <Eye className="w-8 h-8 text-emerald-600" />
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide">{product.category}</span>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                        <span className="text-sm font-bold text-gray-900">{product.rating}</span>
                        <span className="text-xs text-gray-500">({product.reviews})</span>
                      </div>
                    </div>

                    <h3 className="text-lg font-black text-gray-900 mb-2 line-clamp-2 min-h-[56px]">
                      {product.name}
                    </h3>

                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                      <MapPin className="w-4 h-4" />
                      <span className="truncate">{product.location}</span>
                    </div>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-2 min-h-[40px]">
                      {product.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-4 min-h-[32px]">
                      {product.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-lg">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <button className="w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 font-bold">
                        <Eye className="w-5 h-5" />
                        View Harvest Journey
                      </button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500 font-semibold">Batch ID:</span>
                        <span className="font-mono text-gray-700 font-bold">{product.batchId}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-12">
              <button className="px-10 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 inline-flex items-center gap-3">
                View All Products
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        </section>

        {/* About Blockchain CTA */}
        <section className="px-6 py-20 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 relative overflow-hidden">
          {/* Professional decorative elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
          
          <div className="max-w-5xl mx-auto text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 mb-6">
                <Shield className="w-5 h-5 text-amber-300" />
                <span className="text-sm font-bold text-white">BLOCKCHAIN TECHNOLOGY</span>
              </div>

              <h2 className="text-5xl font-black text-white mb-6">
                Complete Transparency<br />
                <span className="bg-gradient-to-r from-amber-300 to-yellow-300 bg-clip-text text-transparent">Powered by Blockchain</span>
              </h2>

              <p className="text-xl text-emerald-50 mb-10 max-w-3xl mx-auto leading-relaxed">
                Discover how blockchain technology ensures every product is authentic, traceable, 
                and ethically sourced. See GPS mappings, complete land details, and full cultivation history.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
                <Link
                  to="/about"
                  className="px-10 py-5 bg-white text-emerald-700 rounded-2xl font-black text-lg shadow-2xl hover:shadow-emerald-900/30 hover:scale-105 transition-all duration-300 inline-flex items-center gap-3"
                >
                  <Shield className="w-6 h-6" />
                  Learn About Blockchain
                  <ArrowRight className="w-6 h-6" />
                </Link>

                <Link
                  to="/yields-gallery"
                  className="px-10 py-5 bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white rounded-2xl font-bold text-lg hover:bg-white/20 transition-all duration-300 inline-flex items-center gap-3"
                >
                  <Leaf className="w-6 h-6" />
                  View Harvest Gallery
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
                <div>
                  <div className="text-4xl font-black text-white mb-2">100%</div>
                  <div className="text-emerald-100 font-semibold">Blockchain Verified</div>
                </div>
                <div>
                  <div className="text-4xl font-black text-white mb-2">450+</div>
                  <div className="text-emerald-100 font-semibold">Tribal Farmers</div>
                </div>
                <div>
                  <div className="text-4xl font-black text-white mb-2">25K+</div>
                  <div className="text-emerald-100 font-semibold">Products Traced</div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Trust Badges */}
        <section className="px-6 py-16 bg-white border-t border-gray-200">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-gray-900 mb-3">Trusted by Thousands</h2>
              <p className="text-lg text-gray-600">Quality assured, blockchain verified, farmer supported</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center p-8 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl border border-emerald-100">
                <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-8 h-8 text-emerald-600" />
                </div>
                <div className="text-4xl font-black text-gray-900 mb-2">45,000+</div>
                <div className="text-gray-700 font-semibold">Products Sold</div>
                <div className="text-sm text-gray-600 mt-2">With complete traceability</div>
              </div>

              <div className="text-center p-8 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-3xl border border-blue-100">
                <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <div className="text-4xl font-black text-gray-900 mb-2">12,000+</div>
                <div className="text-gray-700 font-semibold">Happy Customers</div>
                <div className="text-sm text-gray-600 mt-2">Verified reviews</div>
              </div>

              <div className="text-center p-8 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl border border-amber-100">
                <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Award className="w-8 h-8 text-amber-600" />
                </div>
                <div className="text-4xl font-black text-gray-900 mb-2">25+</div>
                <div className="text-gray-700 font-semibold">Certifications</div>
                <div className="text-sm text-gray-600 mt-2">Quality assured</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <FooterWave />

      {/* Harvest Journey Modal */}
      <AnimatePresence>
        {showModal && selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8"
            >
              {/* Modal Header - Compact */}
              <div className="relative h-40 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-t-2xl">
                <img
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover opacity-30 rounded-t-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-t-2xl" />
                <button
                  onClick={() => setShowModal(false)}
                  className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
                <div className="absolute bottom-4 left-4 right-4">
                  <h2 className="text-2xl font-black text-white mb-1">{selectedProduct.name}</h2>
                  <div className="flex items-center gap-3 text-white text-sm">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span className="font-semibold">{selectedProduct.tribalCommunity}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span className="font-semibold">{selectedProduct.location}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Content - Compact with Scrollbar */}
              <div className="overflow-y-auto max-h-[60vh] p-6">
                <div className="mb-6">
                  <p className="text-sm text-gray-700 leading-relaxed mb-3">
                    {selectedProduct.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-900 font-semibold">{selectedProduct.farmer}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-900 font-semibold">{selectedProduct.harvestDate}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Package className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-900 font-semibold">{selectedProduct.batchId}</span>
                    </div>
                  </div>
                </div>

                {/* Harvest Journey Steps - Compact */}
                <div className="space-y-3">
                  <h3 className="text-lg font-black text-gray-900 mb-3 flex items-center gap-2">
                    <Leaf className="w-5 h-5 text-emerald-600" />
                    Traditional Harvest Process
                  </h3>
                  
                  {selectedProduct.harvestJourney.map((step: any, index: number) => (
                    <motion.div
                      key={step.step}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex gap-3"
                    >
                      {/* Step Number - Smaller */}
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-black text-sm shadow-md">
                          {step.step}
                        </div>
                      </div>

                      {/* Step Content - Compact */}
                      <div className="flex-1">
                        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-2xl">{step.icon}</span>
                            <div className="flex-1">
                              <h4 className="text-sm font-black text-gray-900 leading-tight">{step.title}</h4>
                              <span className="text-xs text-emerald-700 font-semibold">{step.month}</span>
                            </div>
                          </div>
                          <p className="text-xs text-gray-700 leading-relaxed">{step.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Footer Actions - Compact */}
                <div className="mt-6 pt-4 border-t border-gray-200 flex gap-3">
                  <Link
                    to={`/verify?batch=${encodeURIComponent(selectedProduct.batchId)}`}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-lg font-bold text-sm text-center transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    <Shield className="w-4 h-4" />
                    Verify on Blockchain
                  </Link>
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg font-bold text-sm transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
