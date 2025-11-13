import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Package, 
  MapPin, 
  Calendar, 
  User, 
  Weight, 
  Shield, 
  CheckCircle,
  DollarSign,
  Building,
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import SiteHeader from '../components/SiteHeader';
import { authService } from '../services/auth';
import { productAPI, ProductFormData } from '../services/api-simple';

export default function DataEntryPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<Omit<ProductFormData, 'weight' | 'price'> & {
    weight: number | string;
    price: number | string;
  }>({
    productName: '',
    productType: '',
    farmLocation: '',
    harvestDate: '',
    harvestingMethod: '',
    farmName: '',
    farmerName: '',
    processingFacility: '',
    processingDate: '',
    expiryDate: '',
    weight: '',
    price: '',
    qualityGrade: '',
    organicCert: ''
  });

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user) return;

    setFormData(prev => ({
      ...prev,
      farmerName: user.full_name || user.email?.split('@')[0] || '',
    }));
  }, []);

  const productTypes = [
    'Black Pepper',
    'Cardamom',
    'Coffee Beans',
    'Tea Leaves',
    'Honey',
    'Jackfruit',
    'Orange',
    'Banana',
    'Turmeric',
    'Ginger'
  ];

  const grades = ['Premium', 'Grade A', 'Grade B', 'Standard'];
  const harvestingMethods = ['Hand Picked', 'Machine Harvested', 'Organic', 'Traditional'];
  const organicCerts = ['Certified Organic', 'In Transition', 'Conventional', 'Bio Dynamic'];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : value) : value
    }));
  };

  const fillSampleData = () => {
    const today = new Date();
    const harvestDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    const processingDate = new Date(today.getTime() - 25 * 24 * 60 * 60 * 1000);
    const expiryDate = new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000);

    setFormData({
      productName: 'Premium Malabar Black Pepper',
      productType: 'Black Pepper',
      farmLocation: 'Kollihills, Namakkal District, Tamil Nadu',
      harvestDate: harvestDate.toISOString().split('T')[0],
      harvestingMethod: 'Hand Picked',
      farmName: 'Kollihills Organic Farm',
      farmerName: 'Ravi Kumar',
      processingFacility: 'Kollihills Processing Center',
      processingDate: processingDate.toISOString().split('T')[0],
      expiryDate: expiryDate.toISOString().split('T')[0],
      weight: 50,
      price: 1200,
      qualityGrade: 'Premium',
      organicCert: 'Certified Organic'
    });
    toast.success('Sample data loaded');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.productName || !formData.farmerName || !formData.farmLocation || 
          !formData.harvestDate || !formData.productType || !formData.weight) {
        toast.error('Please fill in all required fields');
        setLoading(false);
        return;
      }

      const product = await productAPI.createFromForm(formData);
      
      toast.success(`Product registered! Batch ID: ${product.batch_id}`);
      
      setTimeout(() => {
        navigate('/verify', { 
          state: { 
            batchId: product.batch_id,
            blockchainHash: product.blockchain_hash,
            productData: product
          } 
        });
      }, 1500);
      
    } catch (error: any) {
      console.error('Registration failed:', error);
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />
      
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-6 gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="font-semibold text-gray-700">Back</span>
            </Link>
            
            <div className="flex items-center justify-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200">
              <Shield className="w-5 h-5 text-gray-900" />
              <span className="text-xs sm:text-sm font-semibold text-gray-900">Blockchain Verified</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Product Registration</h1>
            <p className="text-sm sm:text-base text-gray-600">Register your product on the VeChain blockchain with instant verification</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6 flex items-center gap-2">
              <Package className="w-5 h-5 sm:w-6 sm:h-6" />
              Product Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="productName"
                  value={formData.productName}
                  onChange={handleInputChange}
                  placeholder="e.g., Premium Malabar Black Pepper"
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Product Type *
                </label>
                <select
                  name="productType"
                  value={formData.productType}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none bg-white"
                >
                  <option value="">Select type</option>
                  {productTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Weight className="w-4 h-4 inline mr-1" />
                  Weight (kg) *
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="0.0"
                  min="0"
                  step="0.1"
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4 inline mr-1" />
                  Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Quality Grade *
                </label>
                <select
                  name="qualityGrade"
                  value={formData.qualityGrade}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none bg-white"
                >
                  <option value="">Select grade</option>
                  {grades.map(grade => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Organic Certification
                </label>
                <select
                  name="organicCert"
                  value={formData.organicCert}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none bg-white"
                >
                  <option value="">Select certification</option>
                  {organicCerts.map(cert => (
                    <option key={cert} value={cert}>{cert}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Farm Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <MapPin className="w-6 h-6" />
              Farm Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  Farmer Name *
                </label>
                <input
                  type="text"
                  name="farmerName"
                  value={formData.farmerName}
                  onChange={handleInputChange}
                  placeholder="Enter farmer name"
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Building className="w-4 h-4 inline mr-1" />
                  Farm Name
                </label>
                <input
                  type="text"
                  name="farmName"
                  value={formData.farmName}
                  onChange={handleInputChange}
                  placeholder="Enter farm name"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Farm Location *
                </label>
                <input
                  type="text"
                  name="farmLocation"
                  value={formData.farmLocation}
                  onChange={handleInputChange}
                  placeholder="e.g., Kollihills, Namakkal District, Tamil Nadu"
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Harvest & Processing */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6" />
              Harvest & Processing
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Harvest Date *
                </label>
                <input
                  type="date"
                  name="harvestDate"
                  value={formData.harvestDate}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Harvesting Method
                </label>
                <select
                  name="harvestingMethod"
                  value={formData.harvestingMethod}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none bg-white"
                >
                  <option value="">Select method</option>
                  {harvestingMethods.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Processing Facility
                </label>
                <input
                  type="text"
                  name="processingFacility"
                  value={formData.processingFacility}
                  onChange={handleInputChange}
                  placeholder="Enter processing facility"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Processing Date
                </label>
                <input
                  type="date"
                  name="processingDate"
                  value={formData.processingDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Expiry Date
                </label>
                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent outline-none bg-white"
                />
              </div>
            </div>
          </div>

          {/* Blockchain Info */}
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Blockchain Benefits
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900 flex-shrink-0" />
                <span className="font-medium">Immutable product registration</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900 flex-shrink-0" />
                <span className="font-medium">VeChain blockchain verification</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900 flex-shrink-0" />
                <span className="font-medium">Instant QR code generation</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gray-900 flex-shrink-0" />
                <span className="font-medium">Global supply chain tracking</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center pt-4">
            <button
              type="button"
              onClick={fillSampleData}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Sparkles className="w-5 h-5" />
              Fill Sample Data
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-8 py-2.5 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-w-[240px] justify-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  <span>Register on Blockchain</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Benefits Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Shield, title: "Secure", desc: "Military-grade blockchain encryption" },
            { icon: CheckCircle, title: "Instant", desc: "Real-time blockchain registration" },
            { icon: Package, title: "Verified", desc: "Immutable authenticity guarantee" }
          ].map((benefit, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
              <benefit.icon className="w-10 h-10 mx-auto mb-3 text-gray-900" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">{benefit.title}</h3>
              <p className="text-sm text-gray-600">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
