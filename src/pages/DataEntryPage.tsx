  import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Package, 
  MapPin, 
  Calendar, 
  User, 
  Weight, 
  Shield, 
  CheckCircle,
  DollarSign,
  Building
} from 'lucide-react';
import toast from 'react-hot-toast';
import SiteHeader from '../components/SiteHeader';
import { authService } from '../services/auth';
import { productAPI, ProductFormData } from '../services/api-simple';

export default function DataEntryPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<ProductFormData & {
    // Land & Cultivation Tracking
    landParcelId?: string;
    landCoordinates?: string;
    soilType?: string;
    soilPh?: string;
    irrigationType?: string;
    irrigationFrequency?: string;
    waterSource?: string;
    landSize?: string;
    elevationMeters?: string;
    
    // Pre-Cultivation
    ploughingDate?: string;
    ploughingMethod?: string;
    soilPreparation?: string;
    
    // Planting
    plantingDate?: string;
    seedVariety?: string;
    seedSource?: string;
    plantingDensity?: string;
    
    // Fertilizers & Chemicals
    fertilizers?: string;
    fertilizerApplicationDates?: string;
    organicFertilizers?: string;
    chemicalFertilizers?: string;
    pestControl?: string;
    pesticideApplicationDates?: string;
    herbicideUsed?: string;
    fungicideUsed?: string;
    
    // Weather & Environment
    cultivationSeason?: string;
    weatherConditions?: string;
    temperature?: string;
    rainfall?: string;
    humidity?: string;
    
    // Growth Monitoring
    growthStage?: string;
    diseaseReported?: string;
    pestAttackReported?: string;
    
    // Labor & Operations
    laborCount?: number;
    laborType?: string;
    
    // Harvest Details
    harvestingMethod?: string;
    
    // Post-Harvest Processing
    processingMethod?: string;
    dryingMethod?: string;
    dryingDuration?: string;
    storageConditions?: string;
    packagingDate?: string;
    
    // Quality & Certification
    qualityTests?: string;
    certifications?: string[];
    organicCert?: string;
    
    // Yield & Economics
    expectedYield?: string;
    actualYield?: string;
    marketingChannels?: string;
    price?: number;
    
    // Additional Notes
    notes?: string;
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
    weight: 0,
    price: 0,
    qualityGrade: '',
    organicCert: '',
    // Advanced fields
    soilType: '',
    irrigationType: '',
    fertilizers: '',
    pestControl: '',
    landSize: '',
    cultivationSeason: '',
    weatherConditions: '',
    temperature: '',
    rainfall: '',
    laborCount: 0,
    certifications: [],
    marketingChannels: '',
    expectedYield: '',
    actualYield: '',
    notes: ''
  });

  // Load farmer profile data on mount
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user) return;

    // Get farmer profile from localStorage
    const farmerProfileStr = localStorage.getItem('kolli_farmer_profile');
    const farmerProfile = farmerProfileStr ? JSON.parse(farmerProfileStr) : null;

    // Auto-fill farmer information
    setFormData(prev => ({
      ...prev,
      farmerName: user.full_name || user.email?.split('@')[0] || '',
      farmName: farmerProfile?.farm_name || '',
      farmLocation: farmerProfile?.farm_location || '',
    }));
  }, []);

  // Enhanced product and farming data
  const productTypes = [
    { name: 'Black Pepper', season: 'June-August', duration: '3-4 years' },
    { name: 'Cardamom', season: 'October-December', duration: '2-3 years' },
    { name: 'Coffee Beans', season: 'November-February', duration: '3-4 years' },
    { name: 'Tea Leaves', season: 'Year-round', duration: 'Perennial' },
    { name: 'Honey', season: 'March-May', duration: 'Seasonal' },
    { name: 'Jackfruit', season: 'March-June', duration: '3-8 months' },
    { name: 'Orange', season: 'December-February', duration: '6-8 months' },
    { name: 'Banana', season: 'Year-round', duration: '9-12 months' },
    { name: 'Turmeric', season: 'February-April', duration: '7-9 months' },
    { name: 'Ginger', season: 'November-January', duration: '8-10 months' }
  ];

  const grades = ['Premium', 'Grade A', 'Grade B', 'Standard'];
  const harvestingMethods = ['Hand Picked', 'Machine Harvested', 'Organic', 'Traditional'];
  const organicCerts = ['Certified Organic', 'In Transition', 'Conventional', 'Bio Dynamic'];
  // (Removed unused: soilTypes, irrigationTypes, seasons)

  // Handle image upload
  // (Removed unused image upload handlers and state)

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
    <div className="min-h-screen bg-white">
      <SiteHeader />
      
      {/* Professional Header */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Product Registration</h1>
              <p className="mt-2 text-gray-600">Register your product on the blockchain</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg">
              <Shield className="w-5 h-5 text-gray-900" />
              <span className="text-sm font-semibold text-gray-900">Blockchain Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">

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
                      <option key={type.name} value={type.name} className="text-gray-900 font-semibold">
                        {type.name} - {type.season}
                      </option>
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
                className="px-8 py-4 bg-white border-2 border-gray-300 text-gray-900 font-semibold text-lg rounded-lg hover:bg-gray-50 transition-all flex items-center space-x-3"
              >
                <CheckCircle className="w-6 h-6" />
                <span>Fill Sample Data</span>
              </button>

              <button
                type="submit"
                disabled={loading}
                className="px-10 py-4 bg-gray-900 text-white font-semibold text-lg rounded-lg hover:bg-gray-800 transition-all flex items-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed min-w-[250px]"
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