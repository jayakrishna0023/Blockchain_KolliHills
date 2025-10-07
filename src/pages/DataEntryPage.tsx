import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft,
  Package, 
  MapPin, 
  Calendar, 
  User, 
  Weight, 
  Sparkles, 
  Shield, 
  CheckCircle,
  Leaf,
  DollarSign,
  Building
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productAPI, ProductFormData } from '../services/api-simple';

export default function DataEntryPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>({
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
    weight: 0,
    price: 0,
    qualityGrade: '',
    organicCert: ''
  });

  const productTypes = [
    'Black Pepper', 'Cardamom', 'Coffee Beans', 'Tea Leaves', 
    'Spices', 'Honey', 'Jackfruit', 'Banana', 'Other'
  ];

  const grades = ['Premium', 'Grade A', 'Grade B', 'Standard'];
  const harvestingMethods = ['Hand Picked', 'Machine Harvested', 'Organic', 'Traditional'];
  const organicCerts = ['Certified Organic', 'In Transition', 'Conventional', 'Bio Dynamic'];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const fillSampleData = () => {
    const today = new Date();
    const harvestDate = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
    const processingDate = new Date(today.getTime() - 25 * 24 * 60 * 60 * 1000); // 25 days ago
    const expiryDate = new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000); // 1 year from now

    setFormData({
      productName: 'Premium Malabar Black Pepper',
      productType: 'Black Pepper',
      farmLocation: 'Kollihills, Idukki District, Kerala',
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
    toast.success('Sample data filled successfully!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.productName || !formData.farmerName || !formData.farmLocation || 
          !formData.harvestDate || !formData.productType || !formData.weight) {
        toast.error('Please fill in all required fields');
        setLoading(false);
        return;
      }

      // Call real backend API
      const product = await productAPI.createFromForm(formData);
      
      toast.success(`Product registered successfully! Batch ID: ${product.batch_id}`);
      
      // Navigate to verification page with the created product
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
      toast.error(error.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Enhanced Header */}
      <header className="bg-white shadow-xl border-b-4 border-emerald-500">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center space-x-4">
            <Link 
              to="/"
              className="p-3 hover:bg-gray-100 rounded-xl transition-colors border-2 border-gray-200 hover:border-gray-300"
            >
              <ArrowLeft className="w-6 h-6 text-gray-700" />
            </Link>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                <Leaf className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-900">Product Registration</h1>
                <p className="text-lg text-gray-700 font-bold">Add your product to the blockchain registry</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl border-4 border-emerald-300">
            <Package className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-5xl font-black text-white mb-6 drop-shadow-lg">Register Your Product</h1>
          <p className="text-2xl text-gray-200 max-w-3xl mx-auto font-semibold drop-shadow-md">
            Add your hill products to the blockchain for guaranteed authenticity and traceability
          </p>
        </div>

        {/* Enhanced Registration Form */}
        <div className="bg-white rounded-3xl shadow-2xl border-4 border-gray-200 p-10 mx-auto max-w-6xl">
          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Enhanced Basic Information */}
            <div className="bg-blue-50 rounded-2xl p-8 border-4 border-blue-200">
              <h2 className="text-3xl font-black text-blue-900 mb-8 flex items-center">
                <Package className="w-8 h-8 mr-3 text-blue-600" />
                Product Information
              </h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <Package className="w-6 h-6 inline mr-2 text-emerald-600" />
                    Product Name *
                  </label>
                  <input
                    type="text"
                    name="productName"
                    value={formData.productName}
                    onChange={handleInputChange}
                    placeholder="Enter product name"
                    required
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 text-gray-900 font-semibold text-lg placeholder-gray-500 bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    Product Type *
                  </label>
                  <select
                    name="productType"
                    value={formData.productType}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 text-gray-900 font-semibold text-lg bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <option value="" className="text-gray-500">Select product type</option>
                    {productTypes.map(type => (
                      <option key={type} value={type} className="text-gray-900 font-semibold">{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <Weight className="w-6 h-6 inline mr-2 text-emerald-600" />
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
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 text-gray-900 font-semibold text-lg placeholder-gray-500 bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <DollarSign className="w-6 h-6 inline mr-2 text-emerald-600" />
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
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 text-gray-900 font-semibold text-lg placeholder-gray-500 bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    Quality Grade *
                  </label>
                  <select
                    name="qualityGrade"
                    value={formData.qualityGrade}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 text-gray-900 font-semibold text-lg bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <option value="" className="text-gray-500">Select grade</option>
                    {grades.map(grade => (
                      <option key={grade} value={grade} className="text-gray-900 font-semibold">{grade}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    Organic Certification
                  </label>
                  <select
                    name="organicCert"
                    value={formData.organicCert}
                    onChange={handleInputChange}
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 text-gray-900 font-semibold text-lg bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <option value="" className="text-gray-500">Select certification</option>
                    {organicCerts.map(cert => (
                      <option key={cert} value={cert} className="text-gray-900 font-semibold">{cert}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Enhanced Farm Information */}
            <div className="bg-green-50 rounded-2xl p-8 border-4 border-green-200">
              <h2 className="text-3xl font-black text-green-900 mb-8 flex items-center">
                <MapPin className="w-8 h-8 mr-3 text-green-600" />
                Farm Information
              </h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <User className="w-6 h-6 inline mr-2 text-emerald-600" />
                    Farmer Name *
                  </label>
                  <input
                    type="text"
                    name="farmerName"
                    value={formData.farmerName}
                    onChange={handleInputChange}
                    placeholder="Enter farmer name"
                    required
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 text-gray-900 font-semibold text-lg placeholder-gray-500 bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <Building className="w-6 h-6 inline mr-2 text-emerald-600" />
                    Farm Name
                  </label>
                  <input
                    type="text"
                    name="farmName"
                    value={formData.farmName}
                    onChange={handleInputChange}
                    placeholder="Enter farm name"
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 text-gray-900 font-semibold text-lg placeholder-gray-500 bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <MapPin className="w-6 h-6 inline mr-2 text-emerald-600" />
                    Farm Location *
                  </label>
                  <input
                    type="text"
                    name="farmLocation"
                    value={formData.farmLocation}
                    onChange={handleInputChange}
                    placeholder="Enter complete farm location with district and state"
                    required
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-green-500 focus:border-green-500 text-gray-900 font-semibold text-lg placeholder-gray-500 bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Enhanced Harvest & Processing Information */}
            <div className="bg-purple-50 rounded-2xl p-8 border-4 border-purple-200">
              <h2 className="text-3xl font-black text-purple-900 mb-8 flex items-center">
                <Calendar className="w-8 h-8 mr-3 text-purple-600" />
                Harvest & Processing
              </h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <Calendar className="w-6 h-6 inline mr-2 text-emerald-600" />
                    Harvest Date *
                  </label>
                  <input
                    type="date"
                    name="harvestDate"
                    value={formData.harvestDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-purple-500 focus:border-purple-500 text-gray-900 font-semibold text-lg bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    Harvesting Method
                  </label>
                  <select
                    name="harvestingMethod"
                    value={formData.harvestingMethod}
                    onChange={handleInputChange}
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-purple-500 focus:border-purple-500 text-gray-900 font-semibold text-lg bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <option value="" className="text-gray-500">Select method</option>
                    {harvestingMethods.map(method => (
                      <option key={method} value={method} className="text-gray-900 font-semibold">{method}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    Processing Facility
                  </label>
                  <input
                    type="text"
                    name="processingFacility"
                    value={formData.processingFacility}
                    onChange={handleInputChange}
                    placeholder="Enter processing facility name"
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-purple-500 focus:border-purple-500 text-gray-900 font-semibold text-lg placeholder-gray-500 bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <Calendar className="w-6 h-6 inline mr-2 text-emerald-600" />
                    Processing Date
                  </label>
                  <input
                    type="date"
                    name="processingDate"
                    value={formData.processingDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-purple-500 focus:border-purple-500 text-gray-900 font-semibold text-lg bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-gray-900 font-black mb-3 text-lg">
                    <Calendar className="w-6 h-6 inline mr-2 text-emerald-600" />
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    name="expiryDate"
                    value={formData.expiryDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-4 border-3 border-gray-300 rounded-xl focus:ring-4 focus:ring-purple-500 focus:border-purple-500 text-gray-900 font-semibold text-lg bg-white shadow-lg hover:shadow-xl transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Enhanced Blockchain Information */}
            <div className="bg-orange-50 border-4 border-orange-200 rounded-2xl p-8">
              <h3 className="text-3xl font-black text-orange-900 mb-8 flex items-center">
                <Shield className="w-8 h-8 mr-3 text-orange-600" />
                Blockchain Registration
              </h3>
              <div className="grid md:grid-cols-2 gap-8 text-lg text-gray-800 font-semibold">
                <div className="flex items-center">
                  <CheckCircle className="w-6 h-6 text-orange-600 mr-4" />
                  Immutable product registration
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-6 h-6 text-orange-600 mr-4" />
                  VeChain blockchain verification
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-6 h-6 text-orange-600 mr-4" />
                  Instant QR code generation
                </div>
                <div className="flex items-center">
                  <CheckCircle className="w-6 h-6 text-orange-600 mr-4" />
                  Global supply chain tracking
                </div>
              </div>
            </div>

            {/* Enhanced Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-8">
              <button
                type="button"
                onClick={fillSampleData}
                className="px-8 py-4 bg-gradient-to-r from-gray-600 to-gray-800 text-white font-black text-lg rounded-2xl shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-200 flex items-center space-x-3 border-2 border-gray-400"
              >
                <Sparkles className="w-6 h-6" />
                <span>Fill Sample Data</span>
              </button>

              <button
                type="submit"
                disabled={loading}
                className="px-10 py-4 bg-gradient-to-r from-emerald-600 to-emerald-800 text-white font-black text-lg rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 flex items-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed min-w-[250px] border-2 border-emerald-400"
              >
                {loading ? (
                  <>
                    <div className="animate-spin w-6 h-6 border-3 border-white border-t-transparent rounded-full"></div>
                    <span>Registering...</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-6 h-6" />
                    <span>Register on Blockchain</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Benefits */}
        <div className="mt-12 grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            {
              icon: Shield,
              title: "Secure",
              description: "Military-grade blockchain encryption"
            },
            {
              icon: CheckCircle,
              title: "Instant",
              description: "Real-time blockchain registration"
            },
            {
              icon: Package,
              title: "Verified",
              description: "Immutable authenticity guarantee"
            }
          ].map((benefit, index) => (
            <div key={index} className="bg-white rounded-xl p-6 text-center shadow-sm border">
              <benefit.icon className="w-10 h-10 mx-auto mb-4 text-emerald-600" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">{benefit.title}</h3>
              <p className="text-gray-800">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}