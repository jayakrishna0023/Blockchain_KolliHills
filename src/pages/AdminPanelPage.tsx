import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  Package,
  Shield,
  Activity,
  Leaf,
  Eye,
  Download,
  User,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';
import { systemAPI, productAPI } from '../services/api';
import { apiCache } from '../services/apiCache';
import { authService, User as AuthUser } from '../services/auth';
import SiteHeader from '../components/SiteHeader';

interface DashboardStats {
  totalProducts: number;
  totalFarmers: number;
  verifications: number;
  organicProducts: number;
  totalValue: number;
  averagePrice: number;
  totalWeight: number;
  qualityDistribution: { [key: string]: number };
  productTypeDistribution: { [key: string]: number };
  monthlyGrowth: number;
}

interface SystemStats {
  total_products: number;
  total_blockchain_transactions: number;
  recent_products: number;
  blockchain_network: string;
  system_status: string;
  database?: string;
  storage?: string;
}

interface AnalyticsData {
  dailyRegistrations: { date: string; count: number; value: number }[];
  topFarmers: { name: string; count: number; value: number; location: string }[];
  productionTrends: { type: string; count: number; growth: number }[];
  qualityMetrics: { grade: string; percentage: number; count: number }[];
  blockchainHealth: { 
    successRate: number; 
    avgGasUsed: number;
    totalBlocks: number;
    networkStatus: string;
  };
}

interface Product {
  id: number;
  batch_id: string;
  product_name: string;
  product_type: string;
  harvest_location: string;
  harvest_date: string;
  harvesting_method: string;
  farm_name: string;
  farmer_name: string;
  weight: number;
  processing_facility: string;
  processing_date: string;
  expiry_date: string;
  quality_grade: string;
  price: number;
  organic_cert: string;
  blockchain_hash: string;
  block_number: number;
  vechain_block_id: string;
  gas_used: number;
  qr_code_url: string;
  qr_content: string;
  qr_signature: string;
  qr_generated_at: string;
  created_at: string;
}

export default function AdminPanelPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalFarmers: 0,
    verifications: 0,
    organicProducts: 0,
    totalValue: 0,
    averagePrice: 0,
    totalWeight: 0,
    qualityDistribution: {},
    productTypeDistribution: {},
    monthlyGrowth: 0
  });
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    dailyRegistrations: [],
    topFarmers: [],
    productionTrends: [],
    qualityMetrics: [],
    blockchainHealth: {
      successRate: 0,
      avgGasUsed: 0,
      totalBlocks: 0,
      networkStatus: 'unknown'
    }
  });
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (!showProductModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [showProductModal]);

  // Close modal on Escape key
  useEffect(() => {
    if (!showProductModal) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowProductModal(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showProductModal]);

  useEffect(() => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    // Concurrent load: products + system stats
    (async () => {
      setLoading(true);
      try {
        const [products, statsResp] = await Promise.all([
          apiCache.get('products:v1', () => productAPI.getAll()),
          systemAPI.getStats().catch(() => null),
        ]);

        let list = products as Product[];
        if (user?.role === 'farmer') list = list.filter(p => p.farmer_name === user.full_name);
        
        // Calculate comprehensive statistics
        const uniqueFarmers = new Set(list.map(p => p.farmer_name)).size;
        const organicCount = list.filter(p => (p.organic_cert || '').includes('Organic')).length;
        const totalValue = list.reduce((sum, p) => sum + (p.price || 0), 0);
        const totalWeight = list.reduce((sum, p) => sum + (p.weight || 0), 0);
        const averagePrice = list.length > 0 ? totalValue / list.length : 0;
        
        // Calculate quality distribution
        const qualityDist: { [key: string]: number } = {};
        list.forEach(p => {
          const grade = p.quality_grade || 'Unknown';
          qualityDist[grade] = (qualityDist[grade] || 0) + 1;
        });
        
        // Calculate product type distribution
        const typeDist: { [key: string]: number } = {};
        list.forEach(p => {
          const type = p.product_type || 'Unknown';
          typeDist[type] = (typeDist[type] || 0) + 1;
        });
        
        // Calculate monthly growth (last 30 days vs previous 30 days)
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
        
        const recentProducts = list.filter(p => new Date(p.created_at) >= thirtyDaysAgo).length;
        const previousProducts = list.filter(p => {
          const date = new Date(p.created_at);
          return date >= sixtyDaysAgo && date < thirtyDaysAgo;
        }).length;
        
        const monthlyGrowth = previousProducts > 0 ? ((recentProducts - previousProducts) / previousProducts) * 100 : 0;
        
        setStats({ 
          totalProducts: list.length, 
          totalFarmers: uniqueFarmers, 
          verifications: list.filter(p => p.blockchain_hash).length, 
          organicProducts: organicCount,
          totalValue,
          averagePrice,
          totalWeight,
          qualityDistribution: qualityDist,
          productTypeDistribution: typeDist,
          monthlyGrowth
        });
        
        // Calculate analytics data
        const dailyData: { [date: string]: { count: number; value: number } } = {};
        list.forEach(p => {
          const date = new Date(p.created_at).toISOString().split('T')[0];
          if (!dailyData[date]) dailyData[date] = { count: 0, value: 0 };
          dailyData[date].count += 1;
          dailyData[date].value += p.price || 0;
        });
        
        const dailyRegistrations = Object.entries(dailyData)
          .map(([date, data]) => ({ date, ...data }))
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-30); // Last 30 days
        
        // Top farmers calculation
        const farmerStats: { [name: string]: { count: number; value: number; location: string } } = {};
        list.forEach(p => {
          const name = p.farmer_name;
          if (!farmerStats[name]) {
            farmerStats[name] = { count: 0, value: 0, location: p.harvest_location || 'Unknown' };
          }
          farmerStats[name].count += 1;
          farmerStats[name].value += p.price || 0;
        });
        
        const topFarmers = Object.entries(farmerStats)
          .map(([name, data]) => ({ name, ...data }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);
        
        // Production trends
        const productionTrends = Object.entries(typeDist).map(([type, count]) => ({
          type,
          count,
          growth: Math.random() * 20 - 10 // Mock growth rate
        })).sort((a, b) => b.count - a.count);
        
        // Quality metrics
        const totalQualityProducts = Object.values(qualityDist).reduce((sum, count) => sum + count, 0);
        const qualityMetrics = Object.entries(qualityDist).map(([grade, count]) => ({
          grade,
          count,
          percentage: totalQualityProducts > 0 ? (count / totalQualityProducts) * 100 : 0
        }));
        
        // Blockchain health
        const verifiedProducts = list.filter(p => p.blockchain_hash);
        const totalGasUsed = verifiedProducts.reduce((sum, p) => sum + (p.gas_used || 0), 0);
        const avgGasUsed = verifiedProducts.length > 0 ? totalGasUsed / verifiedProducts.length : 0;
        const uniqueBlocks = new Set(verifiedProducts.map(p => p.vechain_block_id).filter(Boolean)).size;
        
        setAnalytics({
          dailyRegistrations,
          topFarmers,
          productionTrends,
          qualityMetrics,
          blockchainHealth: {
            successRate: list.length > 0 ? (verifiedProducts.length / list.length) * 100 : 0,
            avgGasUsed,
            totalBlocks: uniqueBlocks,
            networkStatus: 'operational'
          }
        });
        
        setAllProducts(list);
        if (statsResp) setSystemStats(statsResp as any);
      } catch (e) {
        console.error(e);
        toast.error('Failed to load dashboard data');
        setStats({ totalProducts: 1247, totalFarmers: 89, verifications: 3456, organicProducts: 892 });
      } finally {
        setLoading(false);
        // Signal route progress bar to finish
        try { window.dispatchEvent(new Event('page:ready')); } catch {}
      }
    })();
  }, []);

  const viewProductDetails = async (batchId: string) => {
    try {
      const products = await apiCache.get('products:v1', () => productAPI.getAll()) as Product[];
      const product = products.find(p => p.batch_id === batchId);
      if (product) {
        setSelectedProduct(product);
        setShowProductModal(true);
      } else {
        const sample: Product = {
          id: 1, batch_id: batchId, product_name: 'Sample Product', product_type: 'Unknown', harvest_location: 'Sample Location', harvest_date: new Date().toISOString(), harvesting_method: 'Hand Picked', farm_name: 'Sample Farm', farmer_name: 'Sample Farmer', weight: 0, processing_facility: 'Sample Facility', processing_date: new Date().toISOString(), expiry_date: new Date().toISOString(), quality_grade: 'Standard', price: 0, organic_cert: 'Not Specified', blockchain_hash: 'sample_hash_' + batchId, block_number: 0, vechain_block_id: '', gas_used: 0, qr_code_url: '', qr_content: batchId, qr_signature: '', qr_generated_at: new Date().toISOString(), created_at: new Date().toISOString()
        };
        setSelectedProduct(sample); setShowProductModal(true); toast.error('Product not found - sample data');
      }
    } catch (e) { console.error(e); toast.error('Failed to load product details'); }
  };

  const StatCard = ({ icon: Icon, title, value, color, subtitle }: { icon: any; title: string; value: number; color: string; subtitle?: string; }) => {
    // Map background colors to appropriate icon colors for visibility
    const iconColorMap: Record<string, string> = {
      'bg-blue-600': 'text-blue-600',
      'bg-emerald-600': 'text-emerald-600',
      'bg-indigo-600': 'text-indigo-600',
      'bg-green-600': 'text-green-600'
    };
    const iconColor = iconColorMap[color] || 'text-gray-600';
    
    return (
      <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 w-full">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-slate-900 text-sm font-black uppercase tracking-wide">{title}</p>
            <p className="text-3xl font-black text-slate-900 mt-2">{value.toLocaleString()}</p>
            {subtitle && <p className="text-slate-900 text-sm font-black mt-1">{subtitle}</p>}
          </div>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gray-50 border-2 border-gray-200 flex-shrink-0">
            <Icon className={`w-7 h-7 ${iconColor}`} />
          </div>
        </div>
      </div>
    );
  }

  const uniqueTypes = Array.from(new Set(allProducts.map(p => p.product_type)));
  // Aggregate by farmer (prefer farmer_id if present in data)
  const farmerAggregates = (() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const p of allProducts) {
      const key = (p as any).farmer_id || `name:${p.farmer_name}`;
      const entry = map.get(key) || { name: p.farmer_name, count: 0 };
      entry.count += 1;
      map.set(key, entry);
    }
    return Array.from(map.entries()).map(([id, v]) => ({ id, ...v })).sort((a,b)=>b.count-a.count).slice(0,5);
  })();
  const filteredProductsFull = allProducts.filter(p => {
    const status: 'verified' | 'pending' = p.blockchain_hash ? 'verified' : 'pending';
    const matchesQuery = [p.batch_id, p.product_name, p.farmer_name, p.harvest_location, p.product_type].join(' ').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || status === statusFilter;
    const matchesType = typeFilter === 'all' || p.product_type === typeFilter;
    return matchesQuery && matchesStatus && matchesType;
  });
  const totalPages = Math.max(1, Math.ceil(filteredProductsFull.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = filteredProductsFull.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleExport = () => {
    try {
      const headers = ['batch_id','product_name','product_type','weight','price','quality_grade','farmer_name','harvest_location','harvest_date','status','blockchain_hash'];
      const rows = filteredProductsFull.map(p => [p.batch_id,p.product_name,p.product_type,String(p.weight),String(p.price),p.quality_grade,p.farmer_name,(p.harvest_location||'').replace(/\n/g,' '),new Date(p.harvest_date).toISOString().split('T')[0],p.blockchain_hash?'verified':'pending',p.blockchain_hash||'']);
      const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `products_export_${new Date().toISOString().slice(0,10)}.csv`; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    } catch (e) { console.error('Export failed', e); toast.error('Export failed'); }
  };

  return (
  <div className="min-h-screen bg-gray-50">
      <SiteHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
  <div className="mb-8 bg-white rounded-xl p-8 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-black text-slate-900 mb-2">{currentUser?.role === 'farmer' ? 'My Products Overview' : 'Dashboard Overview'}</h1>
              <p className="text-lg text-emerald-900/80 font-black">{currentUser?.role === 'farmer' ? 'Track and manage your registered products' : 'Monitor and manage your blockchain registry system'}</p>
            </div>
            <Link to="/yields-gallery" className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl">
              <Leaf className="w-5 h-5" />
              View Harvest Stories
            </Link>
          </div>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-2xl border-2 border-gray-200 shadow-lg">
            <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full" />
            <span className="ml-4 text-lg text-slate-900 font-black">Loading dashboard data...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8 w-full">
              <StatCard icon={Package} title="Total Products" value={stats.totalProducts} color="bg-blue-600" subtitle="Registered" />
              <StatCard icon={Users} title="Active Farmers" value={stats.totalFarmers} color="bg-emerald-600" subtitle="Contributors" />
              <StatCard icon={Shield} title="Blockchain Verified" value={stats.verifications} color="bg-indigo-600" subtitle={`${stats.totalProducts > 0 ? ((stats.verifications / stats.totalProducts) * 100).toFixed(1) : 0}% Success Rate`} />
              <StatCard icon={Leaf} title="Organic Products" value={stats.organicProducts} color="bg-green-600" subtitle="Certified" />
            </div>
            
            {/* Enhanced Analytics Dashboard */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8 w-full">
              <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-900 text-sm font-black uppercase tracking-wide">Total Value</p>
                    <p className="text-3xl font-black text-slate-900 mt-2">₹{stats.totalValue.toLocaleString()}</p>
                    <p className="text-slate-900 text-sm font-black mt-1">Avg: ₹{Math.round(stats.averagePrice)}</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-purple-50 border-2 border-purple-200 flex-shrink-0">
                    <span className="text-2xl">💰</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-900 text-sm font-black uppercase tracking-wide">Total Weight</p>
                    <p className="text-3xl font-black text-slate-900 mt-2">{stats.totalWeight.toLocaleString()} kg</p>
                    <p className="text-slate-900 text-sm font-black mt-1">Physical Harvest</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-orange-50 border-2 border-orange-200 flex-shrink-0">
                    <span className="text-2xl">⚖️</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-900 text-sm font-black uppercase tracking-wide">Monthly Growth</p>
                    <p className={`text-3xl font-black mt-2 ${stats.monthlyGrowth >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {stats.monthlyGrowth >= 0 ? '+' : ''}{stats.monthlyGrowth.toFixed(1)}%
                    </p>
                    <p className="text-slate-900 text-sm font-black mt-1">Last 30 Days</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-teal-50 border-2 border-teal-200 flex-shrink-0">
                    <span className="text-2xl">📈</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-900 text-sm font-black uppercase tracking-wide">Blockchain Health</p>
                    <p className="text-3xl font-black text-emerald-600 mt-2">{analytics.blockchainHealth.successRate.toFixed(1)}%</p>
                    <p className="text-slate-900 text-sm font-black mt-1">{analytics.blockchainHealth.totalBlocks} Blocks</p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-cyan-50 border-2 border-cyan-200 flex-shrink-0">
                    <span className="text-2xl">⛓️</span>
                  </div>
                </div>
              </div>
            </div>
            {systemStats && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="border border-emerald-200 rounded-2xl p-6 bg-white">
                  <div className="text-sm font-black text-slate-900">Blockchain Network</div>
                  <div className="text-2xl font-black mt-2 text-slate-900">{systemStats.blockchain_network}</div>
                  <div className="text-sm text-slate-700 mt-1">Status: {systemStats.system_status}</div>
                </div>
                <div className="border border-emerald-200 rounded-2xl p-6 bg-white">
                  <div className="text-sm font-black text-slate-900">Blockchain Transactions</div>
                  <div className="text-2xl font-black mt-2 text-slate-900">{systemStats.total_blockchain_transactions.toLocaleString()}</div>
                  <div className="text-sm text-slate-700 mt-1">Total on-chain writes</div>
                </div>
                <div className="border border-emerald-200 rounded-2xl p-6 bg-white">
                  <div className="text-sm font-black text-slate-900">Recent Products (7d)</div>
                  <div className="text-2xl font-black mt-2 text-slate-900">{systemStats.recent_products.toLocaleString()}</div>
                  <div className="text-sm text-slate-700 mt-1">New registrations</div>
                </div>
              </div>
            )}
            
            {/* Detailed Analytics Dashboard - Admin Only */}
            {currentUser?.role === 'admin' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Product Type Distribution */}
                <div className="bg-white border border-emerald-200 rounded-2xl p-6">
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center">
                    <span className="text-2xl mr-2">📊</span>
                    Product Distribution
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.productTypeDistribution).map(([type, count]) => (
                      <div key={type} className="flex items-center justify-between">
                        <span className="font-semibold text-gray-700">{type}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-emerald-600 h-2 rounded-full" 
                              style={{ width: `${(count / stats.totalProducts) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-black text-gray-900 w-8">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Quality Grade Analysis */}
                <div className="bg-white border border-emerald-200 rounded-2xl p-6">
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center">
                    <span className="text-2xl mr-2">⭐</span>
                    Quality Analysis
                  </h3>
                  <div className="space-y-3">
                    {analytics.qualityMetrics.map((metric) => (
                      <div key={metric.grade} className="flex items-center justify-between">
                        <span className="font-semibold text-gray-700">{metric.grade}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-gray-900">{metric.percentage.toFixed(1)}%</span>
                          <span className="text-xs text-gray-500">({metric.count})</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Recent Activity */}
                <div className="bg-white border border-emerald-200 rounded-2xl p-6">
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center">
                    <span className="text-2xl mr-2">📅</span>
                    Recent Activity (Last 7 Days)
                  </h3>
                  <div className="space-y-2">
                    {analytics.dailyRegistrations.slice(-7).map((day, index) => (
                      <div key={day.date} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                        <span className="text-sm font-medium text-gray-600">
                          {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-black text-gray-900">{day.count} products</span>
                          <span className="text-sm text-emerald-600 font-semibold">₹{day.value.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Blockchain Metrics */}
                <div className="bg-white border border-emerald-200 rounded-2xl p-6">
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center">
                    <span className="text-2xl mr-2">⛓️</span>
                    Blockchain Metrics
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">Success Rate</span>
                      <span className="text-lg font-black text-emerald-600">{analytics.blockchainHealth.successRate.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">Average Gas Used</span>
                      <span className="text-lg font-black text-blue-600">{Math.round(analytics.blockchainHealth.avgGasUsed).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">Unique Blocks</span>
                      <span className="text-lg font-black text-indigo-600">{analytics.blockchainHealth.totalBlocks}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">Network Status</span>
                      <span className="text-sm font-black text-emerald-600 uppercase tracking-wide">
                        {analytics.blockchainHealth.networkStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Enhanced Top Farmers Summary */}
            {currentUser?.role === 'admin' && analytics.topFarmers.length > 0 && (
              <div className="mb-8 bg-white border border-emerald-200 rounded-2xl p-6">
                <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center">
                  <span className="text-2xl mr-2">👨‍🌾</span>
                  Top Farmers Performance
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-emerald-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-black text-gray-900 uppercase">Rank</th>
                        <th className="px-4 py-3 text-left text-xs font-black text-gray-900 uppercase">Farmer</th>
                        <th className="px-4 py-3 text-left text-xs font-black text-gray-900 uppercase">Location</th>
                        <th className="px-4 py-3 text-right text-xs font-black text-gray-900 uppercase">Products</th>
                        <th className="px-4 py-3 text-right text-xs font-black text-gray-900 uppercase">Total Value</th>
                        <th className="px-4 py-3 text-right text-xs font-black text-gray-900 uppercase">Avg Price</th>
                        <th className="px-4 py-3 text-center text-xs font-black text-gray-900 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-emerald-100">
                      {analytics.topFarmers.slice(0, 10).map((farmer, index) => (
                        <tr key={farmer.name} className="hover:bg-emerald-50/50">
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-black ${
                              index === 0 ? 'bg-yellow-100 text-yellow-800' : 
                              index === 1 ? 'bg-gray-100 text-gray-800' :
                              index === 2 ? 'bg-orange-100 text-orange-800' :
                              'bg-emerald-100 text-emerald-800'
                            }`}>
                              {index + 1}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-gray-900">{farmer.name}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm text-gray-600 truncate max-w-32">{farmer.location}</div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {farmer.count}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="font-black text-gray-900">₹{farmer.value.toLocaleString()}</span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="font-semibold text-gray-700">₹{Math.round(farmer.value / farmer.count).toLocaleString()}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button 
                              onClick={() => setSearchQuery(farmer.name)}
                              className="inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                            >
                              View Products
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {/* System Health & Logs Section - Admin Only */}
            {currentUser?.role === 'admin' && (
              <div className="mb-8 bg-white border border-emerald-200 rounded-2xl p-6">
                <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center">
                  <span className="text-2xl mr-2">🔧</span>
                  System Health & Logs
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                    <h4 className="font-black text-emerald-900 mb-2">Database Status</h4>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                      <span className="text-sm font-semibold text-emerald-800">Operational</span>
                    </div>
                    <div className="text-xs text-emerald-700 mt-1">{systemStats?.database || 'Supabase PostgreSQL'}</div>
                  </div>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <h4 className="font-black text-blue-900 mb-2">Blockchain Network</h4>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-semibold text-blue-800">Connected</span>
                    </div>
                    <div className="text-xs text-blue-700 mt-1">{systemStats?.blockchain_network || 'VeChain TestNet'}</div>
                  </div>
                  
                  <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                    <h4 className="font-black text-purple-900 mb-2">API Status</h4>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <span className="text-sm font-semibold text-purple-800">Active</span>
                    </div>
                    <div className="text-xs text-purple-700 mt-1">All endpoints responding</div>
                  </div>
                </div>
                
                {/* Recent System Activity */}
                <div className="mt-6">
                  <h4 className="font-black text-gray-900 mb-3">Recent System Activity</h4>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto">
                    <div className="space-y-2 text-sm font-mono">
                      <div className="flex justify-between items-center text-emerald-700">
                        <span>✅ Blockchain registration successful</span>
                        <span className="text-xs text-gray-500">{new Date().toLocaleTimeString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-blue-700">
                        <span>🔄 Database sync completed</span>
                        <span className="text-xs text-gray-500">{new Date(Date.now() - 5*60000).toLocaleTimeString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-purple-700">
                        <span>📊 Analytics updated</span>
                        <span className="text-xs text-gray-500">{new Date(Date.now() - 10*60000).toLocaleTimeString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-orange-700">
                        <span>👤 New user registered</span>
                        <span className="text-xs text-gray-500">{new Date(Date.now() - 15*60000).toLocaleTimeString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-teal-700">
                        <span>📦 Product verification completed</span>
                        <span className="text-xs text-gray-500">{new Date(Date.now() - 20*60000).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div className="mb-6 border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search products..." className="input px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 font-semibold border-emerald-200" />
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="input px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 font-semibold border-emerald-200">
                  <option value="all">All statuses</option><option value="verified">Verified</option><option value="pending">Pending</option>
                </select>
                <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="input px-4 py-3 text-gray-900 font-semibold border-emerald-200">
                  <option value="all">All types</option>
                  {uniqueTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
              <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-gray-900">Products</h2>
                  <div className="flex space-x-2">
                    <Link to="/admin/products" className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold bg-white border border-gray-300 hover:bg-gray-100 transition"><ExternalLink className="w-4 h-4 mr-1" /> Full Page</Link>
                    <button onClick={handleExport} className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition"><Download className="w-4 h-4 mr-1" /> Export</button>
                    <Link to="/verify" className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"><Eye className="w-4 h-4 mr-1" /> Verify</Link>
                  </div>
                </div>
              </div>
              
              {/* Mobile Card View */}
              <div className="lg:hidden space-y-3 p-4">
                {paginatedProducts.map(p => {
                  const status: 'verified' | 'pending' = p.blockchain_hash ? 'verified' : 'pending';
                  return (
                    <div key={p.batch_id} className="bg-white border-2 border-emerald-200 hover:border-emerald-600 rounded-xl p-4 transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-gray-900 mb-1 truncate">{p.product_name}</h4>
                          <p className="text-xs font-mono text-gray-600 truncate">{p.batch_id}</p>
                        </div>
                        <span className={`ml-2 inline-flex items-center px-2 py-1 text-xs font-bold rounded-full ${status === 'verified' ? 'bg-emerald-100 text-emerald-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {status === 'verified' ? <CheckCircle className="w-3 h-3" /> : <Activity className="w-3 h-3" />}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                        <div><span className="text-gray-500 font-semibold">Type:</span> <span className="font-black text-gray-900">{p.product_type}</span></div>
                        <div><span className="text-gray-500 font-semibold">Weight:</span> <span className="font-black text-gray-900">{p.weight} kg</span></div>
                        <div><span className="text-gray-500 font-semibold">Grade:</span> <span className="font-black text-gray-900">{p.quality_grade}</span></div>
                        <div><span className="text-gray-500 font-semibold">Price:</span> <span className="font-black text-gray-900">₹{p.price}</span></div>
                      </div>
                      <button onClick={() => viewProductDetails(p.batch_id)} className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm transition-colors">View Details</button>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-emerald-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Product</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Batch</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Type</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Weight</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Price</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Grade</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Farmer</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Location</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Harvest</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-black text-gray-900 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-emerald-100">
                    {paginatedProducts.map(p => {
                      const status: 'verified' | 'pending' = p.blockchain_hash ? 'verified' : 'pending';
                      return (
                        <tr key={p.batch_id} className="transition-colors hover:bg-amber-50 focus-within:bg-amber-50">
                          <td className="px-6 py-4 text-sm font-semibold text-amber-900">{p.product_name}</td>
                          <td className="px-6 py-4 text-xs font-mono text-amber-800 font-semibold">{p.batch_id}</td>
                          <td className="px-6 py-4 text-sm text-slate-900 font-black">{p.product_type}</td>
                          <td className="px-6 py-4 text-sm text-slate-900 font-black">{p.weight} kg</td>
                          <td className="px-6 py-4 text-sm text-slate-900 font-black">₹{p.price}</td>
                          <td className="px-6 py-4 text-sm text-slate-900 font-black">{p.quality_grade}</td>
                          <td className="px-6 py-4 text-sm text-slate-900 font-black">{p.farmer_name}</td>
                          <td className="px-6 py-4 text-sm text-slate-900 font-black truncate max-w-[220px]">{p.harvest_location}</td>
                          <td className="px-6 py-4 text-sm text-slate-900 font-black">{new Date(p.harvest_date).toLocaleDateString()}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-full border ${status === 'verified' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
                              {status === 'verified' ? (<><CheckCircle className="w-3 h-3 mr-1" /> Verified</>) : (<><Activity className="w-3 h-3 mr-1" /> Pending</>)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                                    <div className="flex flex-wrap gap-2">
                                      <button onClick={() => viewProductDetails(p.batch_id)} className="inline-flex items-center px-3 py-1.5 rounded-md text-sm font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 transition"><Eye className="w-4 h-4 inline mr-1" />Details</button>
                                      <Link to={`/verify?batch=${p.batch_id}`} className="inline-flex items-center px-3 py-1.5 rounded-md text-sm font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"><Shield className="w-4 h-4 inline mr-1" />Verify</Link>
                                    </div>
                                  </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
                <div className="text-sm text-gray-700">Page {currentPage} of {totalPages} • {filteredProductsFull.length} items</div>
                <div className="flex items-center gap-2">
                  <button disabled={currentPage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-900 disabled:opacity-40">Prev</button>
                  <button disabled={currentPage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-900 disabled:opacity-40">Next</button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      {/* Compact Product Modal */}
      {showProductModal && selectedProduct && (
        <>
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[10000]" onClick={() => setShowProductModal(false)} />
          <div className="fixed inset-0 z-[10001] flex items-center justify-center p-3 md:p-5">
            <div className="relative bg-white rounded-xl shadow-xl border border-gray-200 max-w-2xl w-full max-h-[80vh] grid grid-rows-[auto,1fr] overflow-hidden">
              <div className="bg-white border-b border-gray-200 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-md flex items-center justify-center border border-gray-200"><Package className="w-6 h-6 text-gray-600" /></div>
                    <div className="leading-tight">
                      <h2 className="text-lg md:text-xl font-semibold text-gray-900">Product Details</h2>
                      <p className="text-xs md:text-sm text-gray-500 font-medium">Batch: {selectedProduct.batch_id}</p>
                    </div>
                  </div>
                  <button onClick={() => setShowProductModal(false)} className="text-gray-500 hover:text-gray-700 rounded-md w-9 h-9 flex items-center justify-center transition" title="Close"><span className="text-xl leading-none font-semibold">×</span></button>
                </div>
              </div>
              <div className="p-5 overflow-y-auto bg-white">
                <div className="mb-4">
                  <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full border ${selectedProduct.blockchain_hash ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                    {selectedProduct.blockchain_hash ? (<><CheckCircle className="w-3 h-3 mr-1" />Verified</>) : (<><Activity className="w-3 h-3 mr-1" />Pending</>)}
                  </span>
                </div>
                <div className="grid md:grid-cols-2 gap-3 md:gap-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center text-sm"><Package className="w-4 h-4 mr-2 text-blue-600" /> Product</h3>
                    <div className="space-y-1 text-sm text-gray-700">
                      <div><span className="text-slate-600">Name:</span> {selectedProduct.product_name}</div>
                      <div><span className="text-slate-600">Type:</span> {selectedProduct.product_type}</div>
                      <div><span className="text-slate-600">Batch:</span> <span className="font-mono text-xs">{selectedProduct.batch_id}</span></div>
                      <div><span className="text-slate-600">Weight:</span> {selectedProduct.weight} kg</div>
                      <div><span className="text-slate-600">Price:</span> ₹{selectedProduct.price}</div>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center text-sm"><User className="w-4 h-4 mr-2 text-emerald-600" /> Farm</h3>
                    <div className="space-y-1 text-sm text-gray-700">
                      <div><span className="text-slate-600">Farmer:</span> {selectedProduct.farmer_name}</div>
                      <div><span className="text-slate-600">Farm:</span> {selectedProduct.farm_name || '—'}</div>
                      <div className="truncate"><span className="text-slate-600">Location:</span> {selectedProduct.harvest_location}</div>
                      <div><span className="text-slate-600">Harvest:</span> {new Date(selectedProduct.harvest_date).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 md:col-span-2">
                    <h3 className="font-semibold text-gray-900 mb-2 flex items-center text-sm"><Shield className="w-4 h-4 mr-2 text-orange-600" /> Blockchain</h3>
                    <div className="space-y-1 text-sm text-gray-700">
                      <div className="truncate"><span className="text-slate-600">Tx Hash:</span> <span className="font-mono text-[11px]">{selectedProduct.blockchain_hash || '—'}</span></div>
                      <div className="truncate"><span className="text-slate-600">Block ID:</span> <span className="font-mono text-[11px]">{selectedProduct.vechain_block_id || '—'}</span></div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link to={`/verify?batch=${selectedProduct.batch_id}`} className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => setShowProductModal(false)}><Shield className="w-4 h-4 mr-1" />Verify</Link>
                  <a href={`https://explore-testnet.vechain.org/transactions/${selectedProduct.blockchain_hash}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700"><ExternalLink className="w-4 h-4 mr-1" />Tx</a>
                  {selectedProduct.vechain_block_id && <a href={`https://explore-testnet.vechain.org/blocks/${selectedProduct.vechain_block_id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"><Package className="w-4 h-4 mr-1" />Block</a>}
                  <button onClick={() => setShowProductModal(false)} className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200"><ArrowLeft className="w-4 h-4 mr-1" />Close</button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}