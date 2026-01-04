import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Package, 
  MapPin, 
  Calendar, 
  Shield, 
  CheckCircle,
  ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';
import SiteHeader from '../components/SiteHeader';
import { authService } from '../services/auth';
import { productAPI, ProductFormData } from '../services/api';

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

    autoFillFarmerDetails(user);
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

  // Calculate form completion percentage
  const requiredFields = ['productName', 'productType', 'weight', 'price', 'qualityGrade', 'farmerName', 'farmLocation', 'harvestDate'];
  const completedFields = requiredFields.filter(field => {
    const value = formData[field as keyof typeof formData];
    return value !== '' && value !== null && value !== undefined;
  }).length;
  const completionPercentage = Math.round((completedFields / requiredFields.length) * 100);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : value) : value
    }));
  };

  // Auto-fill farmer details based on user role and location
  const autoFillFarmerDetails = (user: any) => {
    if (user) {
      const farmerName = user.full_name || user.email?.split('@')[0] || '';
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      // Calculate expiry date (1 year from today for most products)
      const expiryDate = new Date(today);
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      const expiryStr = expiryDate.toISOString().split('T')[0];
      
      setFormData(prev => ({
        ...prev,
        farmerName,
        farmName: `${farmerName.split(' ')[0]}'s Farm`,
        farmLocation: 'Kollihills, Namakkal District, Tamil Nadu',
        harvestDate: todayStr,
        processingDate: todayStr,
        processingFacility: 'Kollihills Processing Center',
        expiryDate: expiryStr,
        harvestingMethod: 'Hand Picked',
        organicCert: 'Certified Organic'
      }));
    }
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
        {/* Enhanced Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-6 gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all border-2 border-gray-100 hover:border-emerald-200 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:text-emerald-600 transition-colors" />
              <span className="font-bold text-gray-700 group-hover:text-emerald-600 transition-colors">Back to Dashboard</span>
            </Link>
            
            <div className="flex items-center justify-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl border-2 border-transparent shadow-lg">
              <Shield className="w-5 h-5 text-white" />
              <span className="text-sm font-black text-white uppercase tracking-wide">VeChain Blockchain Secured</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white via-emerald-25 to-emerald-50 rounded-3xl shadow-2xl border border-emerald-200 p-8 sm:p-10">
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg flex items-center justify-center">
                  <Package className="w-8 h-8 text-white" />
                </div>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">
                Register Your Product
              </h1>
              <p className="text-lg text-gray-600 font-medium mb-6 max-w-2xl mx-auto leading-relaxed">
                Secure your agricultural products with blockchain technology. Create a digital identity for your harvest with instant verification and global traceability.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-emerald-200">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span className="text-sm font-semibold text-gray-700">Secure Registration</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-blue-200">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-semibold text-gray-700">Instant Verification</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-purple-200">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span className="text-sm font-semibold text-gray-700">Global Tracking</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Information Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Product Details</h2>
                <p className="text-gray-600">Basic information about your product</p>
              </div>
            </div>
            
            {/* Form completion indicator */}
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-gray-700 font-medium">Form Completion: {completionPercentage}%</span>
                <div className="flex items-center gap-2 text-emerald-700">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  <span className="font-medium">Auto-filled from account</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    completionPercentage >= 100 ? 'bg-emerald-500' : 
                    completionPercentage >= 75 ? 'bg-blue-500' : 
                    completionPercentage >= 50 ? 'bg-yellow-500' : 'bg-gray-400'
                  }`}
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </div>
            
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
                  placeholder="Enter your product name"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all bg-white text-gray-900"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white text-gray-900"
                >
                  <option value="">Select type</option>
                  {productTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Weight (kg) *
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="Enter weight in kg"
                  min="0"
                  step="0.1"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all bg-white text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="Enter price in rupees"
                  min="0"
                  step="0.01"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all bg-white text-gray-900"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white text-gray-900"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white text-gray-900"
                >
                  <option value="">Select certification</option>
                  {organicCerts.map(cert => (
                    <option key={cert} value={cert}>{cert}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Farm Information Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Farm Information</h2>
                <p className="text-gray-600">Details about the farm and farmer</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Farmer Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="farmerName"
                    value={formData.farmerName}
                    onChange={handleInputChange}
                    placeholder="Your name (auto-filled from account)"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 text-gray-900"
                    readOnly
                  />
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Farm Name
                </label>
                <input
                  type="text"
                  name="farmName"
                  value={formData.farmName}
                  onChange={handleInputChange}
                  placeholder="Enter your farm name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white text-gray-900"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Farm Location *
                </label>
                <input
                  type="text"
                  name="farmLocation"
                  value={formData.farmLocation}
                  onChange={handleInputChange}
                  placeholder="Village, District, State"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white text-gray-900"
                />
              </div>
            </div>
          </div>

          {/* Harvest & Processing Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Harvest & Processing</h2>
                <p className="text-gray-600">Timeline and processing information</p>
              </div>
            </div>
            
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white text-gray-900"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white text-gray-900"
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
                  placeholder="Enter processing facility name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all bg-white text-gray-900"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white text-gray-900"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white text-gray-900"
                />
              </div>
            </div>
          </div>

          {/* Registration Info */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-emerald-600" />
              <h3 className="text-lg font-black text-gray-900">Secure & Verified Registration</h3>
            </div>
            <p className="text-gray-700 font-medium leading-relaxed">
              Your product information will be securely registered on the blockchain, providing permanent verification and traceability. Once registered, you'll receive a unique QR code for your product.
            </p>
          </div>

          {/* Action Button */}
          <div className="flex justify-center pt-8">
            <button
              type="submit"
              disabled={loading || completionPercentage < 100}
              className={`inline-flex items-center gap-4 px-16 py-5 rounded-2xl font-black text-xl shadow-2xl transition-all transform ${
                loading || completionPercentage < 100
                  ? 'bg-gray-400 cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 hover:shadow-3xl hover:scale-105 text-white'
              } text-white`}
            >
              {loading ? (
                <>
                  <div className="animate-spin w-7 h-7 border-3 border-white border-t-transparent rounded-full"></div>
                  <span>Registering Product...</span>
                </>
              ) : completionPercentage < 100 ? (
                <>
                  <Shield className="w-7 h-7" />
                  <span>Complete Form to Register</span>
                </>
              ) : (
                <>
                  <Shield className="w-7 h-7" />
                  <span>Register Product</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Enhanced Benefits Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Shield, title: "Military-Grade Security", desc: "Enterprise blockchain encryption with VeChain's proven technology", color: "from-emerald-500 to-teal-600" },
            { icon: CheckCircle, title: "Instant Verification", desc: "Real-time blockchain registration with immediate global accessibility", color: "from-blue-500 to-indigo-600" },
            { icon: Package, title: "Immutable Records", desc: "Permanent authenticity guarantee that can never be altered or deleted", color: "from-purple-500 to-pink-600" }
          ].map((benefit, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-2xl border-2 border-gray-100 p-8 text-center hover:shadow-3xl hover:scale-105 transition-all duration-300 group">
              <div className={`w-16 h-16 mx-auto mb-6 bg-gradient-to-br ${benefit.color} rounded-2xl shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <benefit.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-4">{benefit.title}</h3>
              <p className="text-sm text-gray-600 font-semibold leading-relaxed">{benefit.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
