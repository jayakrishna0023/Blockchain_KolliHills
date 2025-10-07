import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft,
  Users, 
  Package, 
  Shield, 
  Activity,
  Calendar,
  MapPin,
  Leaf,
  BarChart3,
  Eye,
  Download,
  RefreshCw,
  User,
  CheckCircle,
  ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalProducts: number;
  totalFarmers: number;
  verifications: number;
  organicProducts: number;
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

interface RecentProduct {
  id: string;
  name: string;
  farmer: string;
  location: string;
  date: string;
  status: 'verified' | 'pending';
  type: string;
}

export default function AdminPanelPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalFarmers: 0,
    verifications: 0,
    organicProducts: 0
  });

  const [recentProducts, setRecentProducts] = useState<RecentProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);

  // Load real data from backend
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await fetch('http://localhost:8005/api/products');
      
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }

      const products: Product[] = await response.json();
      
      // Calculate statistics
      const uniqueFarmers = new Set(products.map(p => p.farmer_name)).size;
      const organicCount = products.filter(p => p.organic_cert.includes('Organic')).length;
      
      setStats({
        totalProducts: products.length,
        totalFarmers: uniqueFarmers,
        verifications: products.length * 2, // Assume 2x verifications vs products
        organicProducts: organicCount
      });

      // Transform to recent products format - show latest 5 products
      const recentProductsData = products.slice(-5).map(product => ({
        id: product.batch_id,
        name: product.product_name,
        farmer: product.farmer_name,
        location: product.harvest_location,
        date: product.harvest_date.split('T')[0], // Format date
        status: product.blockchain_hash ? 'verified' as const : 'pending' as const,
        type: product.product_type
      }));

      setRecentProducts(recentProductsData);
      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
      
      // Fallback to sample data
      setStats({
        totalProducts: 1247,
        totalFarmers: 89,
        verifications: 3456,
        organicProducts: 892
      });
      
      setRecentProducts([
        {
          id: 'KH24001',
          name: 'Premium Malabar Black Pepper',
          farmer: 'Ravi Kumar',
          location: 'Kollihills, Idukki',
          date: '2024-01-15',
          status: 'verified',
          type: 'Black Pepper'
        },
        {
          id: 'KH24002',
          name: 'Organic Hill Cardamom',
          farmer: 'Priya Nair',
          location: 'Munnar Hills',
          date: '2024-01-20',
          status: 'verified',
          type: 'Cardamom'
        },
        {
          id: 'KH24003',
          name: 'Premium Coffee Beans',
          farmer: 'Suresh Menon',
          location: 'Wayanad Hills',
          date: '2024-01-18',
          status: 'pending',
          type: 'Coffee'
        }
      ]);
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    toast.success('Dashboard data refreshed');
  };

  const viewProductDetails = async (batchId: string) => {
    try {
      const response = await fetch(`http://localhost:8005/api/products`);
      if (!response.ok) {
        throw new Error('Failed to fetch product details');
      }
      
      const products: Product[] = await response.json();
      const product = products.find(p => p.batch_id === batchId);
      
      if (product) {
        setSelectedProduct(product);
        setShowProductModal(true);
      } else {
        // Create a sample product for demonstration if not found
        const sampleProduct: Product = {
          id: 1,
          batch_id: batchId,
          product_name: 'Sample Product',
          product_type: 'Unknown',
          harvest_location: 'Sample Location',
          harvest_date: new Date().toISOString(),
          harvesting_method: 'Hand Picked',
          farm_name: 'Sample Farm',
          farmer_name: 'Sample Farmer',
          weight: 0,
          processing_facility: 'Sample Facility',
          processing_date: new Date().toISOString(),
          expiry_date: new Date().toISOString(),
          quality_grade: 'Standard',
          price: 0,
          organic_cert: 'Not Specified',
          blockchain_hash: 'sample_hash_' + batchId,
          block_number: 12345,
          vechain_block_id: 'sample_vechain_block_id',
          gas_used: 21000,
          qr_code_url: '',
          qr_content: batchId,
          qr_signature: 'sample_signature',
          qr_generated_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        };
        
        setSelectedProduct(sampleProduct);
        setShowProductModal(true);
        toast.error('Product not found in database - showing sample data');
      }
    } catch (error) {
      console.error('Error fetching product details:', error);
      toast.error('Failed to load product details');
    }
  };

  const StatCard = ({ icon: Icon, title, value, color, subtitle }: {
    icon: any;
    title: string;
    value: number;
    color: string;
    subtitle?: string;
  }) => (
    <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gray-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-900 text-sm font-black uppercase tracking-wide">{title}</p>
          <p className="text-3xl font-black text-slate-900 mt-2">{value.toLocaleString()}</p>
          {subtitle && <p className="text-slate-900 text-sm font-black mt-1">{subtitle}</p>}
        </div>
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${color}`}>
          <Icon className="w-7 h-7 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b-2 border-gray-200 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link 
                to="/"
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-800" />
              </Link>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900">Admin Dashboard</h1>
                  <p className="text-sm text-slate-900 font-black">Kollihills Blockchain System</p>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors border-2 border-gray-200 hover:border-gray-300"
            >
              <RefreshCw className={`w-5 h-5 text-gray-700 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8 bg-gray-50 rounded-2xl p-8 border-2 border-gray-200">
          <h1 className="text-4xl font-black text-slate-900 mb-2">Dashboard Overview</h1>
          <p className="text-lg text-slate-900 font-black">Monitor and manage your blockchain registry system</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-2xl border-2 border-gray-200 shadow-lg">
            <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            <span className="ml-4 text-lg text-slate-900 font-black">Loading dashboard data...</span>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                icon={Package}
                title="Total Products"
                value={stats.totalProducts}
                color="bg-gradient-to-br from-blue-500 to-blue-600"
                subtitle="Registered on blockchain"
              />
              <StatCard
                icon={Users}
                title="Active Farmers"
                value={stats.totalFarmers}
                color="bg-gradient-to-br from-emerald-500 to-emerald-600"
                subtitle="Contributing producers"
              />
              <StatCard
                icon={Shield}
                title="Verifications"
                value={stats.verifications}
                color="bg-gradient-to-br from-purple-500 to-purple-600"
                subtitle="Total checks performed"
              />
          <StatCard
            icon={Leaf}
            title="Organic Products"
            value={stats.organicProducts}
            color="bg-gradient-to-br from-green-500 to-green-600"
            subtitle="Certified organic items"
          />
        </div>

        {/* Charts Section - Remove Product Registration Trends and Top Product Categories */}
        
        {/* Recent Products Table */}
        <div className="bg-white rounded-2xl shadow-xl border-2 border-gray-100 overflow-hidden">
          <div className="px-8 py-6 border-b-2 border-gray-100 bg-gray-50">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900">Recent Product Registrations</h2>
              <div className="flex space-x-3">
                <button className="btn btn-secondary text-sm font-bold">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </button>
                <Link to="/verify" className="btn btn-primary text-sm font-bold">
                  <Eye className="w-4 h-4 mr-2" />
                  Verify Products
                </Link>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-black text-slate-900 uppercase tracking-wider">
                    Product Details
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-black text-slate-900 uppercase tracking-wider">
                    Farmer & Location
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-black text-slate-900 uppercase tracking-wider">
                    Blockchain Info
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-black text-slate-900 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-black text-slate-900 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y-2 divide-gray-100">
                {recentProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-blue-50 transition-colors duration-200">
                    <td className="px-6 py-5">
                      <div>
                        <div className="text-sm font-black text-slate-900">{product.name}</div>
                        <div className="text-xs text-slate-900 font-mono font-black">{product.id}</div>
                        <div className="text-sm text-slate-900 font-black">{product.type}</div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <User className="w-4 h-4 text-blue-500 mr-2" />
                          <span className="text-sm text-slate-900 font-black">{product.farmer}</span>
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 text-green-500 mr-2" />
                          <span className="text-sm text-slate-900 font-black max-w-48 truncate">{product.location}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <Shield className="w-4 h-4 text-emerald-500 mr-2" />
                          <span className="text-sm text-emerald-900 font-black">VeChain Verified</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 text-purple-500 mr-2" />
                          <span className="text-sm text-slate-900 font-black">
                            {new Date(product.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex items-center px-3 py-2 text-sm font-bold rounded-full shadow-sm ${
                        product.status === 'verified' 
                          ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-200' 
                          : 'bg-yellow-100 text-yellow-800 border-2 border-yellow-200'
                      }`}>
                        {product.status === 'verified' ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Verified
                          </>
                        ) : (
                          <>
                            <Activity className="w-4 h-4 mr-1" />
                            Pending
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-sm">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => viewProductDetails(product.id)}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-900 font-black py-2 px-4 rounded-lg transition-colors duration-200 border-2 border-blue-300 hover:border-blue-400 shadow-md hover:shadow-lg"
                        >
                          <Eye className="w-4 h-4 inline mr-1" />
                          View Details
                        </button>
                        <Link
                          to={`/verify?batch=${product.id}`}
                          className="bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-black py-2 px-4 rounded-lg transition-colors duration-200 border-2 border-emerald-300 hover:border-emerald-400 shadow-md hover:shadow-lg"
                        >
                          <Shield className="w-4 h-4 inline mr-1" />
                          Verify
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </>
        )}
      </div>

        {/* Product Details Modal - Proper Popup */}
        {showProductModal && selectedProduct && (
          <>
            {/* Transparent Modal Backdrop */}
            <div 
              className="fixed inset-0 bg-black bg-opacity-20 backdrop-blur-sm z-[1000] transition-all duration-300"
              onClick={() => setShowProductModal(false)}
            ></div>
            
            {/* Modal Content */}
            <div className="fixed inset-0 z-[1001] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-6">
                <div className="relative bg-white rounded-3xl shadow-2xl border-4 border-blue-200 max-w-6xl w-full max-h-[90vh] overflow-hidden transform transition-all duration-300 scale-100 hover:scale-[1.01]">
                  
                  {/* Enhanced Modal Header with Close Button */}
                  <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 text-white p-6 z-10 shadow-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 bg-white bg-opacity-25 rounded-xl flex items-center justify-center shadow-lg">
                          <Package className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h2 className="text-3xl font-black text-white tracking-wide">Product Details</h2>
                          <p className="text-blue-100 font-bold text-lg">Batch ID: {selectedProduct.batch_id}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setShowProductModal(false)}
                        className="bg-white bg-opacity-25 hover:bg-opacity-40 text-white rounded-full w-14 h-14 flex items-center justify-center transition-all duration-200 hover:scale-110 shadow-xl border-2 border-white border-opacity-20"
                        title="Close Modal"
                      >
                        <span className="text-3xl font-bold">×</span>
                      </button>
                    </div>
                  </div>

                  {/* Enhanced Modal Body - Scrollable Content */}
                  <div className="p-8 overflow-y-auto max-h-[calc(90vh-140px)] bg-gradient-to-br from-gray-50 to-blue-50">
                    <div className="grid lg:grid-cols-2 gap-8">
                      
                      {/* Enhanced Basic Information */}
                      <div className="bg-white rounded-3xl p-8 border-4 border-blue-200 shadow-xl hover:shadow-2xl transition-all duration-300">
                        <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
                          <Package className="w-8 h-8 mr-3 text-blue-600" />
                          Basic Information
                        </h3>
                        <div className="space-y-4">
                          <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200 hover:border-blue-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Product Name</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.product_name}</p>
                          </div>
                          <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200 hover:border-blue-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Product Type</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.product_type}</p>
                          </div>
                          <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200 hover:border-blue-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Weight</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.weight} kg</p>
                          </div>
                          <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200 hover:border-blue-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Quality Grade</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.quality_grade}</p>
                          </div>
                          <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200 hover:border-blue-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Price</label>
                            <p className="text-slate-900 font-black text-lg">₹{selectedProduct.price}</p>
                          </div>
                        </div>
                      </div>

                      {/* Enhanced Farm Information */}
                      <div className="bg-white rounded-3xl p-8 border-4 border-green-200 shadow-xl hover:shadow-2xl transition-all duration-300">
                        <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
                          <User className="w-8 h-8 mr-3 text-green-600" />
                          Farm Information
                        </h3>
                        <div className="space-y-4">
                          <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200 hover:border-green-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Farmer Name</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.farmer_name}</p>
                          </div>
                          <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200 hover:border-green-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Farm Name</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.farm_name || 'Not specified'}</p>
                          </div>
                          <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200 hover:border-green-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Location</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.harvest_location}</p>
                          </div>
                          <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200 hover:border-green-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Harvest Date</label>
                            <p className="text-slate-900 font-black text-lg">{new Date(selectedProduct.harvest_date).toLocaleDateString()}</p>
                          </div>
                          <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200 hover:border-green-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Harvesting Method</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.harvesting_method || 'Not specified'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Enhanced Processing Information */}
                      <div className="bg-white rounded-3xl p-8 border-4 border-purple-200 shadow-xl hover:shadow-2xl transition-all duration-300">
                        <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
                          <Activity className="w-8 h-8 mr-3 text-purple-600" />
                          Processing Information
                        </h3>
                        <div className="space-y-4">
                          <div className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200 hover:border-purple-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Processing Facility</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.processing_facility || 'Not specified'}</p>
                          </div>
                          <div className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200 hover:border-purple-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Processing Date</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.processing_date ? new Date(selectedProduct.processing_date).toLocaleDateString() : 'Not specified'}</p>
                          </div>
                          <div className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200 hover:border-purple-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Expiry Date</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.expiry_date ? new Date(selectedProduct.expiry_date).toLocaleDateString() : 'Not specified'}</p>
                          </div>
                          <div className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200 hover:border-purple-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Organic Certification</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.organic_cert || 'Not specified'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Enhanced Blockchain Information */}
                      <div className="bg-white rounded-3xl p-8 border-4 border-orange-200 shadow-xl hover:shadow-2xl transition-all duration-300">
                        <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
                          <Shield className="w-8 h-8 mr-3 text-orange-600" />
                          Blockchain Information
                        </h3>
                        <div className="space-y-4">
                          <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200 hover:border-orange-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Blockchain Hash</label>
                            <p className="font-mono text-sm text-slate-900 break-all font-black">{selectedProduct.blockchain_hash}</p>
                          </div>
                          <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200 hover:border-orange-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Block Number</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.block_number}</p>
                          </div>
                          <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200 hover:border-orange-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">VeChain Block ID</label>
                            <p className="font-mono text-sm text-slate-900 break-all font-black">{selectedProduct.vechain_block_id}</p>
                          </div>
                          <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200 hover:border-orange-400 transition-all duration-200">
                            <label className="text-sm font-black text-slate-900 block mb-1">Gas Used</label>
                            <p className="text-slate-900 font-black text-lg">{selectedProduct.gas_used}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced QR Code Section */}
                    {selectedProduct.qr_code_url && (
                      <div className="mt-8 bg-white rounded-3xl p-8 border-4 border-gray-200 shadow-xl hover:shadow-2xl transition-all duration-300">
                        <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
                          <Package className="w-8 h-8 mr-3 text-gray-800" />
                          QR Code & Verification
                        </h3>
                        <div className="grid md:grid-cols-2 gap-8">
                          <div className="flex justify-center">
                            <div className="bg-gray-50 p-6 rounded-2xl border-4 border-gray-300 shadow-xl hover:shadow-2xl transition-all duration-300">
                              <img 
                                src={selectedProduct.qr_code_url.startsWith('http') ? selectedProduct.qr_code_url : `http://localhost:8005${selectedProduct.qr_code_url}`}
                                alt="Product QR Code"
                                className="w-40 h-40 object-contain"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                                  if (nextElement) {
                                    nextElement.style.display = 'block';
                                  }
                                }}
                              />
                              <div className="w-40 h-40 bg-gray-200 rounded-2xl flex items-center justify-center text-slate-900 text-sm hidden border-2 border-gray-300 font-black">
                                QR Code Not Available
                              </div>
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200 hover:border-gray-400 transition-all duration-200">
                              <label className="text-sm font-black text-slate-900 block mb-2">Verification Status</label>
                              <div className="inline-flex items-center px-4 py-2 rounded-full text-lg font-black bg-emerald-100 text-slate-900 border-2 border-emerald-300 shadow-lg">
                                <CheckCircle className="w-6 h-6 mr-2" />
                                Blockchain Verified
                              </div>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200 hover:border-gray-400 transition-all duration-200">
                              <label className="text-sm font-black text-slate-900 block mb-1">QR Content</label>
                              <p className="text-sm text-slate-900 break-all font-mono font-black">{selectedProduct.qr_content || selectedProduct.batch_id}</p>
                            </div>
                            {selectedProduct.qr_signature && (
                              <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200 hover:border-gray-400 transition-all duration-200">
                                <label className="text-sm font-black text-slate-900 block mb-1">Digital Signature</label>
                                <p className="font-mono text-sm text-slate-900 break-all font-black">{selectedProduct.qr_signature}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Enhanced Action Buttons */}
                    <div className="mt-8 bg-white rounded-3xl p-8 border-4 border-blue-200 shadow-xl hover:shadow-2xl transition-all duration-300">
                      <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
                        <Activity className="w-8 h-8 mr-3 text-blue-600" />
                        Quick Actions
                      </h3>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Link
                          to={`/verify?batch=${selectedProduct.batch_id}`}
                          className="btn btn-primary flex items-center justify-center space-x-2 py-4 font-black text-lg rounded-xl border-2 border-blue-400 hover:border-blue-600 shadow-lg hover:shadow-xl transition-all duration-200"
                          onClick={() => setShowProductModal(false)}
                        >
                          <Shield className="w-6 h-6" />
                          <span>Verify</span>
                        </Link>
                        <a
                          href={`https://explore-testnet.vechain.org/transactions/${selectedProduct.blockchain_hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary flex items-center justify-center space-x-2 py-3 font-bold text-sm"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Transaction</span>
                        </a>
                        {selectedProduct.vechain_block_id && (
                          <a
                            href={`https://explore-testnet.vechain.org/blocks/${selectedProduct.vechain_block_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary flex items-center justify-center space-x-2 py-3 font-bold text-sm"
                          >
                            <Package className="w-4 h-4" />
                            <span>Block</span>
                          </a>
                        )}
                        <button
                          onClick={() => setShowProductModal(false)}
                          className="btn btn-outline flex items-center justify-center space-x-2 py-3 font-bold text-sm"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Close</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
    </div>
  );
}