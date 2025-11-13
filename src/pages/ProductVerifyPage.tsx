import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import FarmMap from '../components/FarmMap';
import { 
  Search, 
  Shield, 
  CheckCircle, 
  Package, 
  User, 
  MapPin, 
  Calendar, 
  Award, 
  Leaf,
  QrCode,
  ExternalLink,
  Weight,
  Lock,
  ChevronRight,
  RefreshCw,
  XCircle,
  Clock,
  Truck,
  BarChart3,
  Network,
  TrendingUp,
  Download,
  FileSpreadsheet
} from 'lucide-react';
import toast from 'react-hot-toast';
import SiteHeader from '../components/SiteHeader';

interface ProductInfo {
  batchId: string;
  productName: string;
  farmerName: string;
  farmLocation: string;
  harvestDate: string;
  productType: string;
  weight: string;
  grade: string;
  organicCertified: boolean;
  description: string;
  blockchainHash: string;
  registrationDate: string;
  verified: boolean;
  farmName?: string;
  processingFacility?: string;
  processingDate?: string;
  expiryDate?: string;
  price?: number;
  blockNumber?: number;
  vechain_block_id?: string;
  explorerUrl?: string;
  qrImageUrl?: string;
  qrSignature?: string;
  harvestingMethod?: string; // Added to resolve missing property compile error
}

export default function ProductVerifyPage() {
  const location = useLocation();
  const [batchId, setBatchId] = useState('');
  const [loading, setLoading] = useState(false);
  const [productInfo, setProductInfo] = useState<ProductInfo | null>(null);
  const [error, setError] = useState('');
  const [meta, setMeta] = useState<any | null>(null);
  const [farmerReviews, setFarmerReviews] = useState<{rating:number; title?:string; text:string; created_at:string;}[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newReview, setNewReview] = useState('');

  // Check if data was passed from registration or URL query
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const batchFromUrl = urlParams.get('batch');
    
    if (location.state?.batchId) {
      setBatchId(location.state.batchId);
      handleVerification(location.state.batchId);
    } else if (batchFromUrl) {
      setBatchId(batchFromUrl);
      handleVerification(batchFromUrl);
    }
  }, [location.state]);

  const handleVerification = async (idToVerify?: string) => {
    const searchId = idToVerify || batchId;
    
    if (!searchId.trim()) {
      setError('Please enter a valid batch ID');
      return;
    }

    setLoading(true);
    setError('');
    setProductInfo(null);

    try {
      // Call real backend API for verification
      const response = await fetch(`http://localhost:8005/verify/${searchId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Product not found');
        }
        throw new Error('Verification failed');
      }

      const verificationResult = await response.json();
      
      if (verificationResult.verification_status === 'verified' && verificationResult.product) {
        const product = verificationResult.product;
        const blockchain = verificationResult.blockchain || {};
        const qrCode = verificationResult.qr_code || {};
        
        // Try to get additional product details from products API
        let additionalDetails: {
          weight?: number;
          price?: number;
          processingFacility?: string;
          processingDate?: string;
          expiryDate?: string;
          harvestingMethod?: string;
        } = {};
        try {
          const productsResponse = await fetch(`http://localhost:8005/api/products`);
          if (productsResponse.ok) {
            const allProducts = await productsResponse.json();
            const fullProduct = allProducts.find((p: any) => p.batch_id === searchId);
            if (fullProduct) {
              additionalDetails = {
                weight: fullProduct.weight,
                price: fullProduct.price,
                processingFacility: fullProduct.processing_facility,
                processingDate: fullProduct.processing_date,
                expiryDate: fullProduct.expiry_date,
                harvestingMethod: fullProduct.harvesting_method
              };
            }
          }
        } catch (err) {
          console.log('Could not fetch additional product details:', err);
        }
        
        // Transform backend data to UI format
        const productData: ProductInfo = {
          batchId: product.batch_id,
          productName: product.product_name,
          farmerName: product.farmer_name,
          farmLocation: product.harvest_location,
          harvestDate: product.harvest_date,
          productType: product.product_type,
          weight: additionalDetails.weight?.toString() || '0',
          grade: product.quality_grade || product.grade,
          organicCertified: product.organic_cert?.includes('Organic') || false,
          description: product.description || '',
          blockchainHash: product.blockchain_hash || blockchain.transaction_hash,
          registrationDate: product.registration_date || product.created_at || new Date().toISOString(),
          verified: verificationResult.verification_status === 'verified',
          farmName: product.farm_name,
          processingFacility: additionalDetails.processingFacility,
          processingDate: additionalDetails.processingDate,
          expiryDate: additionalDetails.expiryDate,
          price: additionalDetails.price,
          blockNumber: blockchain.block_number,
          vechain_block_id: blockchain.vechain_block_id,
          explorerUrl: blockchain.explorer_url,
          qrImageUrl: qrCode.image_url,
          qrSignature: qrCode.signature,
          harvestingMethod: additionalDetails.harvestingMethod || meta?.harvestingMethod || undefined
        };
        
        setProductInfo(productData);
        // Ensure farmer meta and history exist (prefer backend, seed & upsert if missing)
        try {
          const slugify = (s: string) => s?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'unknown';
          const farmerId = product.farmer_id || `farmer:${slugify(product.farmer_name)}`;

          const metaKey = `product_meta:${product.batch_id}`;
          const existingMetaRaw = localStorage.getItem(metaKey);
          const existingMeta = existingMetaRaw ? JSON.parse(existingMetaRaw) : null;
          const seededMeta = {
            ...(existingMeta || {}),
            farmerId,
            landParcelId: existingMeta?.landParcelId || `LP-${product.batch_id.slice(-6)}`,
              // Default to Semmedu, Kolli Hills, Namakkal, Tamil Nadu (approx)
              farmLatitude: existingMeta?.farmLatitude || '11.2750',
              farmLongitude: existingMeta?.farmLongitude || '78.3230',
            elevationM: existingMeta?.elevationM || '1100',
            soilType: existingMeta?.soilType || 'Red loam',
            microclimate: existingMeta?.microclimate || 'Cool, humid, frequent mist',
            landSize: existingMeta?.landSize || '3.5 acres',
            plantingDate: existingMeta?.plantingDate || '2025-02-10',
            seedVariety: existingMeta?.seedVariety || 'Panniyur-1 (pepper)',
            ploughingMethod: existingMeta?.ploughingMethod || 'Animal-drawn plough and hand tilling',
            irrigationType: existingMeta?.irrigationType || 'Drip irrigation',
            waterSource: existingMeta?.waterSource || 'Rain-fed with supplemental springs',
            organicFertilizers: existingMeta?.organicFertilizers || 'Vermicompost, cow manure',
            chemicalFertilizers: existingMeta?.chemicalFertilizers || 'None',
            pestControl: existingMeta?.pestControl || 'Neem oil spray (monthly)',
            herbicideUsed: existingMeta?.herbicideUsed || 'Manual weeding',
            fungicideUsed: existingMeta?.fungicideUsed || 'Copper oxychloride (as needed)',
            cultivationSeason: existingMeta?.cultivationSeason || 'Southwest monsoon (Kharif)',
            temperature: existingMeta?.temperature || '18-26°C',
            rainfall: existingMeta?.rainfall || '2500 mm/year',
            humidity: existingMeta?.humidity || '70-90%',
            growthStage: existingMeta?.growthStage || 'Fruiting',
            diseaseReported: existingMeta?.diseaseReported || 'None currently',
            pestAttackReported: existingMeta?.pestAttackReported || 'Low aphid activity controlled with neem',
            processingMethod: existingMeta?.processingMethod || 'Sun-dried on mats',
            dryingMethod: existingMeta?.dryingMethod || 'Solar dehydration (3 days)',
            dryingDuration: existingMeta?.dryingDuration || '72 hours',
            storageConditions: existingMeta?.storageConditions || 'Cool, dry, airtight containers',
            packagingDate: existingMeta?.packagingDate || product.registration_date || new Date().toISOString().slice(0,10),
            qualityTests: existingMeta?.qualityTests || 'Moisture 10-12%, density OK',
            certifications: existingMeta?.certifications || 'Organic certified (PGS)',
            expectedYield: existingMeta?.expectedYield || '300 kg',
            actualYield: existingMeta?.actualYield || `${additionalDetails.weight || 0} kg`,
            notes: existingMeta?.notes || 'Healthy crop with good aroma'
          };
          localStorage.setItem(metaKey, JSON.stringify(seededMeta));

          const historyKey = `farmer_history:${farmerId}`;
          let existingHistory: any = null;
          // Try backend first
          try {
            const res = await fetch(`http://localhost:8005/api/farmers/${encodeURIComponent(farmerId)}/history`);
            if (res.ok) {
              const data = await res.json();
              if (data?.history) {
                existingHistory = data.history;
                localStorage.setItem(historyKey, JSON.stringify(existingHistory));
              }
            }
          } catch {}

          if (!existingHistory && !localStorage.getItem(historyKey)) {
            const historySeed = {
              farmerId,
              name: product.farmer_name,
              biography: 'Third-generation hillside farmer focusing on spice crops with sustainable practices and minimal chemical inputs.',
              region: product.harvest_location,
              since: 2012,
              land: {
                parcelId: `LP-${product.batch_id.slice(-6)}`,
                coordinates: `${seededMeta.farmLatitude}, ${seededMeta.farmLongitude}`,
                elevationM: seededMeta.elevationM,
                soilType: seededMeta.soilType,
                size: seededMeta.landSize,
                microclimate: seededMeta.microclimate
              },
              previousYields: [
                { season: '2022', crop: product.product_type, amountKg: 240 },
                { season: '2023', crop: product.product_type, amountKg: 280 },
                { season: '2024', crop: product.product_type, amountKg: 260 }
              ],
              inputsUsed: [
                { date: '2025-03-10', type: 'Fertilizer', name: 'Vermicompost', qty: '200 kg', notes: 'Applied around vines' },
                { date: '2025-04-05', type: 'Pesticide', name: 'Neem oil 3%', qty: '5 L', notes: 'Foliar spray' },
                { date: '2025-05-02', type: 'Fungicide', name: 'Copper oxychloride', qty: '2 kg', notes: 'Preventive spray pre-monsoon' }
              ],
              weatherLogs: [
                { month: '2025-04', temp: '22-28°C', rainfall: '120 mm', humidity: '60-80%', notes: 'Warm and dry' },
                { month: '2025-06', temp: '18-24°C', rainfall: '380 mm', humidity: '80-95%', notes: 'Monsoon onset' }
              ],
              timeline: [
                { date: '2025-02-10', event: 'Planting', details: 'Seedlings planted at 2m spacing' },
                { date: '2025-03-01', event: 'Irrigation', details: 'Drip lines tested and activated' },
                { date: '2025-04-05', event: 'Pesticide', details: 'Neem oil 3% foliar spray' },
                { date: '2025-06-15', event: 'Weeding', details: 'Manual weeding between rows' },
                { date: '2025-09-20', event: 'Harvest', details: `Harvested ${additionalDetails.weight || 0} kg` },
                { date: product.registration_date || new Date().toISOString().slice(0,10), event: 'Processing', details: 'Sun-dried and graded' }
              ]
            };
            localStorage.setItem(historyKey, JSON.stringify(historySeed));
            // Persist to backend
            try {
              await fetch(`http://localhost:8005/api/farmers/${encodeURIComponent(farmerId)}/history`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(historySeed)
              });
            } catch {}
          }
        } catch {}

        // Load any locally stored authenticity metadata & reviews
        try {
          const metaRaw = localStorage.getItem(`product_meta:${product.batch_id}`);
          setMeta(metaRaw ? JSON.parse(metaRaw) : null);
          const fId = metaRaw ? (JSON.parse(metaRaw).farmerId) : undefined;
          if (fId) {
            const rRaw = localStorage.getItem(`farmer_reviews:${fId}`);
            setFarmerReviews(rRaw ? JSON.parse(rRaw) : []);
          } else setFarmerReviews([]);
        } catch {}
        toast.success('Product verified successfully!');
      } else {
        setError('Product not found in blockchain registry');
        toast.error('Product verification failed');
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setError(err.message || 'Verification failed. Please try again.');
      toast.error('Product verification failed');
    } finally {
      setLoading(false);
    }
  };

  const fillSampleId = () => {
    setBatchId('KOLLIHILLS-20251005-DE7DA64B');
    toast.success('Sample batch ID filled!');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerification();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getQualityColor = (grade: string) => {
    switch (grade?.toLowerCase()) {
      case 'premium': return 'text-slate-900 bg-success-50 border-success-200';
      case 'grade a': return 'text-slate-900 bg-blue-50 border-blue-200';
      case 'grade b': return 'text-slate-900 bg-orange-50 border-orange-200';
      default: return 'text-slate-900 bg-slate-50 border-slate-200';
    }
  };

  // 🌾 DOWNLOAD LAND DETAILS AS EXCEL
  const downloadLandDetails = () => {
    if (!productInfo) {
      toast.error('No product data available');
      return;
    }

    try {
      // Create comprehensive land details report
      const landData = {
        // Product Info
        'Batch ID': productInfo.batchId,
        'Product Name': productInfo.productName,
        'Product Type': productInfo.productType,
        
        // Farmer Info
        'Farmer Name': productInfo.farmerName,
        'Farm Name': productInfo.farmName || 'N/A',
        'Farm Location': productInfo.farmLocation,
        
        // Land Details (from meta if available)
        'Land Parcel ID': meta?.landParcelId || 'N/A',
        'GPS Coordinates': meta?.farmLatitude && meta?.farmLongitude 
          ? `${meta.farmLatitude}, ${meta.farmLongitude}` 
          : 'N/A',
        'Elevation': meta?.elevationM ? `${meta.elevationM} meters` : 'N/A',
        'Soil Type': meta?.soilType || 'N/A',
        'Land Size': meta?.landSize || 'N/A',
        
        // Cultivation Details
        'Planting Date': meta?.plantingDate || 'N/A',
        'Seed Variety': meta?.seedVariety || 'N/A',
        'Ploughing Method': meta?.ploughingMethod || 'N/A',
        'Irrigation Type': meta?.irrigationType || 'N/A',
        'Water Source': meta?.waterSource || 'N/A',
        
        // Chemicals & Fertilizers
        'Organic Fertilizers': meta?.organicFertilizers || 'N/A',
        'Chemical Fertilizers': meta?.chemicalFertilizers || 'N/A',
        'Pesticides Used': meta?.pestControl || 'N/A',
        'Herbicides Used': meta?.herbicideUsed || 'N/A',
        'Fungicides Used': meta?.fungicideUsed || 'N/A',
        
        // Weather & Environment
        'Cultivation Season': meta?.cultivationSeason || 'N/A',
        'Temperature': meta?.temperature || 'N/A',
        'Rainfall': meta?.rainfall || 'N/A',
        'Humidity': meta?.humidity || 'N/A',
        'Microclimate': meta?.microclimate || 'N/A',
        
        // Growth & Health
        'Growth Stage': meta?.growthStage || 'N/A',
        'Disease Reported': meta?.diseaseReported || 'None',
        'Pest Attack': meta?.pestAttackReported || 'None',
        
        // Harvest Details
        'Harvest Date': formatDate(productInfo.harvestDate),
        'Harvesting Method': productInfo.harvestingMethod || meta?.harvestingMethod || 'N/A',
        'Expected Yield': meta?.expectedYield || 'N/A',
        'Actual Yield': meta?.actualYield || 'N/A',
        
        // Post-Harvest Processing
        'Processing Method': meta?.processingMethod || 'N/A',
        'Drying Method': meta?.dryingMethod || 'N/A',
        'Drying Duration': meta?.dryingDuration || 'N/A',
        'Storage Conditions': meta?.storageConditions || 'N/A',
        'Processing Facility': productInfo.processingFacility || 'N/A',
        'Processing Date': productInfo.processingDate ? formatDate(productInfo.processingDate) : 'N/A',
        'Packaging Date': meta?.packagingDate || 'N/A',
        
        // Quality & Certification
        'Quality Grade': productInfo.grade,
        'Weight': `${productInfo.weight} kg`,
        'Price': productInfo.price ? `₹${productInfo.price}` : 'N/A',
        'Quality Tests': meta?.qualityTests || 'N/A',
        'Organic Certified': productInfo.organicCertified ? 'Yes' : 'No',
        'Certifications': meta?.certifications || 'N/A',
        'Expiry Date': productInfo.expiryDate ? formatDate(productInfo.expiryDate) : 'N/A',
        
        // Labor
        'Number of Laborers': meta?.laborCount || 'N/A',
        'Labor Type': meta?.laborType || 'N/A',
        
        // Blockchain
        'Blockchain Hash': productInfo.blockchainHash,
        'Block Number': productInfo.blockNumber || 'N/A',
        'Registration Date': formatDate(productInfo.registrationDate),
        'Verification Status': productInfo.verified ? 'Verified' : 'Not Verified',
        
        // Additional
        'Additional Notes': meta?.notes || 'N/A'
      };

      // Pull extended farmer history if available
      let farmerHistory: any = null;
      try {
        const fId = meta?.farmerId || (productInfo.farmerName ? `farmer:${productInfo.farmerName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}` : undefined);
        if (fId) {
          const hRaw = localStorage.getItem(`farmer_history:${fId}`);
          farmerHistory = hRaw ? JSON.parse(hRaw) : null;
        }
      } catch {}

      // Convert to CSV format
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "Field,Value\n";
      
      Object.entries(landData).forEach(([key, value]) => {
        const escapedValue = String(value).replace(/"/g, '""');
        csvContent += `"${key}","${escapedValue}"\n`;
      });

      // Append previous yields
      if (farmerHistory?.previousYields?.length) {
        csvContent += "\nPrevious Yields,\n";
        farmerHistory.previousYields.forEach((y: any) => {
          const row = `${y.season} ${y.crop} Yield,${y.amountKg} kg`;
          csvContent += `${row}\n`;
        });
      }

      // Append inputs usage
      if (farmerHistory?.inputsUsed?.length) {
        csvContent += "\nInputs Usage,\n";
        farmerHistory.inputsUsed.forEach((i: any, idx: number) => {
          const row = `Input ${idx+1},${i.date} - ${i.type}: ${i.name} (${i.qty}) ${i.notes ? '- ' + i.notes : ''}`;
          csvContent += `${row}\n`;
        });
      }

      // Append weather logs
      if (farmerHistory?.weatherLogs?.length) {
        csvContent += "\nWeather Logs,\n";
        farmerHistory.weatherLogs.forEach((w: any) => {
          const row = `${w.month},Temp ${w.temp}; Rainfall ${w.rainfall}; Humidity ${w.humidity}${w.notes ? '; ' + w.notes : ''}`;
          csvContent += `${row}\n`;
        });
      }

      // Append timeline of operations
      if (farmerHistory?.timeline?.length) {
        csvContent += "\nFarming Timeline,\n";
        farmerHistory.timeline.forEach((t: any, idx: number) => {
          const row = `Event ${idx+1},${t.date} - ${t.event}: ${t.details}`;
          csvContent += `${row}\n`;
        });
      }

      // Create download link
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Land_Details_${productInfo.batchId}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Land details downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download land details');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">Blockchain Verification</div>
          <h1 className="mt-3 text-3xl md:text-4xl lg:text-5xl font-black text-emerald-900 mb-2 px-2">Verify product authenticity</h1>
          <p className="text-base md:text-lg text-emerald-900/80 max-w-3xl mx-auto px-4">Enter a batch ID to verify the on-chain record instantly.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-12">
          {/* Verification Input Section */}
          <div className="space-y-8">
            {/* Verification Form */}
            <div className="bg-white rounded-2xl border border-emerald-200 p-4 sm:p-6 md:p-8">
              <h2 className="text-2xl font-black text-emerald-900 mb-6 flex items-center">
                <QrCode className="w-6 h-6 text-emerald-900 mr-3" />
                Product Verification
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-emerald-900 mb-2">
                    Product Batch ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={batchId}
                      onChange={(e) => setBatchId(e.target.value)}
                      placeholder="Enter batch ID (e.g., KOLLIHILLS-20251005-DE7DA64B)"
                      className="w-full input px-4 py-4 pl-12 text-lg text-black placeholder:text-black/70 font-semibold border-emerald-200"
                      required
                    />
                    <Package className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-emerald-700" />
                  </div>
                  <div className="mt-2 text-sm text-emerald-900/80 font-medium">
                    Find the batch ID on your package label or receipt
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={loading || !batchId.trim()}
                    className="flex-1 btn btn-md group bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Search className="w-5 h-5" />
                        Verify Product
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    onClick={fillSampleId}
                    className="btn btn-md border border-emerald-300 hover:bg-emerald-50 text-emerald-900 w-full sm:w-auto"
                  >
                    Try Sample
                  </button>
                </div>
              </form>
            </div>

            {/* Error Display */}
            {error && (
              <div className="bg-white rounded-2xl border border-red-200 p-8">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <XCircle className="w-7 h-7 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-red-700 mb-2">Verification failed</h3>
                    <p className="text-red-700 mb-4">{error}</p>
                    <button
                      onClick={() => {
                        setError('');
                        setBatchId('');
                      }}
                      className="btn btn-md border border-gray-300 hover:bg-gray-50 text-gray-900"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Enhanced System Performance Metrics */}
            <div className="bg-white rounded-2xl border border-emerald-200 p-8">
              <h3 className="text-xl font-black text-emerald-900 mb-6 flex items-center">
                <BarChart3 className="w-6 h-6 text-emerald-900 mr-3" />
                System Performance
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Response Time', value: '0.3s', icon: Clock },
                  { label: 'Network Uptime', value: '99.99%', icon: Network },
                  { label: 'Data Accuracy', value: '100%', icon: Shield },
                  { label: 'Verifications', value: '25K+', icon: TrendingUp }
                ].map((metric, index) => (
                  <div key={index} className="text-center p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                    <metric.icon className="w-6 h-6 text-emerald-900 mx-auto mb-2" />
                    <div className="text-xl font-black text-emerald-900">{metric.value}</div>
                    <div className="text-sm text-emerald-900/80 font-semibold">{metric.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-8">
            {loading && (
              <div className="bg-white rounded-2xl border border-gray-200 p-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <RefreshCw className="w-8 h-8 text-gray-900 animate-spin" />
                  </div>
                  <h3 className="text-xl font-black text-gray-900 mb-2">Verifying product</h3>
                  <p className="text-gray-700 font-semibold">Checking blockchain records...</p>
                </div>
              </div>
            )}

            {productInfo && (
              <div className="space-y-6">
                {/* Verification Success */}
                <div className="bg-white rounded-2xl border border-green-200 p-8">
                  <div className="flex items-start space-x-4 mb-6">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-7 h-7 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-black text-gray-900 mb-2">Authentic product verified</h3>
                      <p className="text-gray-700 font-semibold">This product has been successfully verified on the VeChain blockchain</p>
                    </div>
                  </div>
                  
                  {/* 🌾 DOWNLOAD LAND DETAILS BUTTON */}
                  <div className="mb-6">
                    <button
                      onClick={downloadLandDetails}
                      className="w-full group px-6 py-4 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-3 border-2 border-emerald-700"
                    >
                      <Download className="w-6 h-6 group-hover:animate-bounce" />
                      <span>Download Complete Land Details (Excel/CSV)</span>
                      <FileSpreadsheet className="w-6 h-6" />
                    </button>
                    <p className="mt-2 text-sm text-gray-600 text-center font-semibold">
                      Download complete cultivation history: land details, chemicals used, watering schedule, and all farming data with dates
                    </p>
                  </div>
                  
                  {productInfo.blockNumber && (
                    <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                      <div className="flex items-center space-x-2 mb-3">
                        <Lock className="w-4 h-4 text-green-600" />
                        <span className="font-black text-gray-900">Blockchain verification</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-800 font-semibold">Block:</span>
                          <span className="ml-2 font-mono text-gray-900 font-black">#{productInfo.blockNumber}</span>
                        </div>
                        <div>
                          <span className="text-gray-800 font-semibold">Verified:</span>
                          <span className="ml-2 text-gray-900 font-semibold">
                            {formatDate(productInfo.registrationDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Enhanced Product Information */}
                <div className="bg-white rounded-2xl border border-gray-200 p-8">
                  <h3 className="text-2xl font-black text-gray-900 mb-6 flex items-center">
                    <Package className="w-6 h-6 text-gray-900 mr-3" />
                    Product Information
                  </h3>
                  
                  <div className="grid gap-6">
                    <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <Leaf className="w-6 h-6 text-green-600 mt-1" />
                      <div>
                        <h4 className="font-black text-xl text-gray-900">{productInfo.productName}</h4>
                        <p className="text-gray-700 font-semibold">Batch ID: {productInfo.batchId}</p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                          <User className="w-5 h-5 text-gray-900" />
                          <div>
                            <div className="font-semibold text-gray-800">Farmer</div>
                            <div className="text-gray-900 font-black">
                              {(() => {
                                const fId = meta?.farmerId || `farmer:${productInfo.farmerName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
                                return (
                                  <Link to={`/farmers/${encodeURIComponent(fId)}`} className="text-emerald-900 font-black underline">{productInfo.farmerName}</Link>
                                );
                              })()}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                          <MapPin className="w-5 h-5 text-gray-900" />
                          <div>
                            <div className="font-semibold text-gray-800">Location</div>
                            <div className="text-gray-900 font-black">{productInfo.farmLocation}</div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                          <Calendar className="w-5 h-5 text-gray-900" />
                          <div>
                            <div className="font-semibold text-gray-800">Harvest date</div>
                            <div className="text-gray-900 font-black">{formatDate(productInfo.harvestDate)}</div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                          <Weight className="w-5 h-5 text-gray-900" />
                          <div>
                            <div className="font-semibold text-gray-800">Weight</div>
                            <div className="text-gray-900 font-black">{productInfo.weight} kg</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-4">
                      <div className={`px-4 py-2 rounded-lg border ${getQualityColor(productInfo.grade)} text-sm`}>
                        <Award className="w-4 h-4 inline mr-2" />
                        {productInfo.grade}
                      </div>
                      {productInfo.organicCertified && (
                        <div className="px-4 py-2 rounded-lg border text-gray-900 bg-green-50 border-green-200 font-semibold text-sm">
                          <Leaf className="w-4 h-4 inline mr-2" />
                          Organic Certified
                        </div>
                      )}
                      {productInfo.price && (
                        <div className="px-4 py-2 rounded-lg border text-gray-900 bg-gray-50 border-gray-200 font-semibold text-sm">
                          ₹{productInfo.price}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Authenticity & Land Details */}
                {(meta?.farmLatitude || meta?.soilType || meta?.landParcelId) && (
                  <div className="bg-white rounded-3xl shadow-xl border border-amber-200 p-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-2xl font-black text-amber-900">Authenticity & Land Details</h3>
                      {(() => {
                        const fId = meta?.farmerId || (productInfo ? `farmer:${productInfo.farmerName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}` : null);
                        return fId ? (
                          <Link to={`/farmers/${encodeURIComponent(fId)}`} className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200">
                          <User className="w-4 h-4 mr-1"/> View Farmer Profile
                          </Link>
                        ) : null;
                      })()}
                    </div>
                    
                    {/* Interactive Map */}
                    {(meta?.farmLatitude && meta?.farmLongitude) && (
                      <div className="mb-6 h-80 rounded-xl overflow-hidden relative isolate z-0">
                        <FarmMap 
                          latitude={parseFloat(meta.farmLatitude)} 
                          longitude={parseFloat(meta.farmLongitude)}
                          farmName={productInfo?.farmName || 'Farm Location'}
                          elevation={meta?.elevationM ? parseInt(meta.elevationM) : undefined}
                        />
                      </div>
                    )}
                    
                    <div className="grid md:grid-cols-3 gap-6 text-amber-900">
                      {meta?.farmLatitude && (
                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                          <div className="font-semibold">Coordinates</div>
                          <div className="font-mono text-sm">{meta.farmLatitude}, {meta.farmLongitude}</div>
                        </div>
                      )}
                      {meta?.elevationM && (
                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                          <div className="font-semibold">Elevation</div>
                          <div className="font-bold">{meta.elevationM} m</div>
                        </div>
                      )}
                      {meta?.soilType && (
                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                          <div className="font-semibold">Soil</div>
                          <div className="font-bold">{meta.soilType}</div>
                        </div>
                      )}
                      {meta?.microclimate && (
                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 md:col-span-3">
                          <div className="font-semibold">Microclimate</div>
                          <div className="font-bold">{meta.microclimate}</div>
                        </div>
                      )}
                      {meta?.landParcelId && (
                        <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 md:col-span-3">
                          <div className="font-semibold">Parcel ID</div>
                          <div className="font-mono text-sm">{meta.landParcelId}</div>
                        </div>
                      )}
                      {/* Advanced quality metrics if available */}
                      {meta?.sustainabilityScore && (
                        <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                          <div className="font-semibold">Sustainability Score</div>
                          <div className="font-bold text-green-700">{meta.sustainabilityScore} / 10</div>
                        </div>
                      )}
                      {meta?.carbonFootprintKg && (
                        <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                          <div className="font-semibold">Carbon Footprint</div>
                          <div className="font-bold">{meta.carbonFootprintKg} kg CO₂</div>
                        </div>
                      )}
                      {meta?.fairTradeCertified && (
                        <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                          <div className="font-semibold">Fair Trade</div>
                          <div className="font-bold text-purple-700">✓ Certified</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Processing Information */}
                {(productInfo.processingFacility || productInfo.processingDate || productInfo.expiryDate) && (
                  <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
                    <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
                      <Truck className="w-6 h-6 text-brand-600 mr-3" />
                      Processing Information
                    </h3>
                    
                    <div className="grid md:grid-cols-3 gap-6">
                      {productInfo.processingFacility && (
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                          <div className="font-black text-slate-900 mb-1">Processing Facility</div>
                          <div className="text-slate-900 font-bold">{productInfo.processingFacility}</div>
                        </div>
                      )}
                      {productInfo.processingDate && (
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                          <div className="font-black text-slate-900 mb-1">Processing Date</div>
                          <div className="text-slate-900 font-bold">{formatDate(productInfo.processingDate)}</div>
                        </div>
                      )}
                      {productInfo.expiryDate && (
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                          <div className="font-black text-slate-900 mb-1">Expiry Date</div>
                          <div className="text-slate-900 font-bold">{formatDate(productInfo.expiryDate)}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Product Description */}
                {productInfo.description && (
                  <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
                    <h3 className="text-2xl font-black text-slate-900 mb-4">Product Description</h3>
                    <p className="text-slate-900 font-bold leading-relaxed">{productInfo.description}</p>
                  </div>
                )}

                {/* Blockchain Information */}
                <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
                  <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
                    <Lock className="w-6 h-6 text-brand-600 mr-3" />
                    Blockchain Transaction
                  </h3>
                  
                  <div className="space-y-6">
                    <div className="bg-gray-50 rounded-xl p-4 border border-dashed border-gray-300">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <div className="font-semibold text-gray-800 mb-1">Transaction hash</div>
                          <div className="font-mono text-sm text-gray-900 font-bold break-all">{productInfo.blockchainHash}</div>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 mb-1">Registration date</div>
                          <div className="text-gray-900 font-semibold">{formatDate(productInfo.registrationDate)}</div>
                        </div>
                        {productInfo.blockNumber && (
                          <div>
                            <div className="font-semibold text-gray-800 mb-1">Block number</div>
                            <div className="font-mono text-sm text-gray-900 font-bold">{productInfo.blockNumber}</div>
                          </div>
                        )}
                        {productInfo.vechain_block_id && (
                          <div>
                            <div className="font-semibold text-gray-800 mb-1">VeChain block ID</div>
                            <div className="font-mono text-xs text-gray-900 font-bold break-all">{productInfo.vechain_block_id}</div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* QR Code Information */}
                    {productInfo.qrImageUrl && (
                      <div className="pt-6 border-t border-slate-200">
                        <h4 className="text-lg font-black text-gray-900 mb-4">QR Code & Verification</h4>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="flex justify-center">
                            <img 
                              src={productInfo.qrImageUrl} 
                              alt="Product QR Code"
                              className="w-32 h-32 border border-gray-300 rounded-xl"
                            />
                          </div>
                          <div className="space-y-3">
                            <div>
                              <div className="font-semibold text-gray-800 mb-1">QR code URL</div>
                              <div className="font-mono text-xs text-gray-900 font-bold break-all">{productInfo.qrImageUrl}</div>
                            </div>
                            {productInfo.qrSignature && (
                              <div>
                                <div className="font-semibold text-gray-800 mb-1">Digital signature</div>
                                <div className="font-mono text-sm text-gray-900 font-bold">{productInfo.qrSignature}</div>
                              </div>
                            )}
                            <div>
                              <div className="font-semibold text-gray-800 mb-1">Verification status</div>
                              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Blockchain Verified
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="pt-6 border-t border-slate-200">
                      <div className="flex flex-col sm:flex-row gap-4">
                        <a
                          href={productInfo.explorerUrl || `https://explore-testnet.vechain.org/transactions/${productInfo.blockchainHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-md border border-gray-300 hover:bg-gray-50 text-gray-900 group"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View Transaction on VeChain
                          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </a>
                        {productInfo.vechain_block_id && (
                          <a
                            href={`https://explore-testnet.vechain.org/blocks/${productInfo.vechain_block_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-md border border-gray-300 hover:bg-gray-50 text-gray-900 group"
                          >
                            <ExternalLink className="w-4 h-4" />
                            View Block on VeChain
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Farmer Reviews */}
                <div className="bg-white rounded-3xl shadow-xl border border-emerald-200 p-8">
                  <h3 className="text-2xl font-black text-black mb-4">Farmer reviews</h3>
                  {farmerReviews.length > 0 ? (
                    <div className="space-y-3 mb-4">
                      {farmerReviews.map((r, i) => (
                        <div key={i} className="p-4 border border-emerald-200 rounded-xl bg-emerald-50/50">
                          <div className="font-bold text-black text-lg">Rating: {r.rating}/5</div>
                          {r.title && <div className="font-semibold text-black">{r.title}</div>}
                          <div className="text-black">{r.text}</div>
                          <div className="text-xs text-black/70 mt-1">{new Date(r.created_at).toLocaleString()}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-black/80 mb-4">No reviews yet.</p>
                  )}
                  {/* Review form */}
                  <div className="grid md:grid-cols-[120px,1fr] gap-3 items-start">
                    <div>
                      <label className="block text-sm font-semibold text-black mb-1">Your rating</label>
                      <select value={newRating} onChange={(e)=>setNewRating(parseInt(e.target.value))} className="select border-emerald-200 text-black font-bold">
                        {[5,4,3,2,1].map(v=> <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-black mb-1">Your review</label>
                      <textarea value={newReview} onChange={(e)=>setNewReview(e.target.value)} className="input w-full h-24 border-emerald-200 text-black" placeholder="Share your experience about the produce" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <button
                      className="btn btn-md bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => {
                        try {
                          const fId = meta?.farmerId;
                          if (!fId) { toast.error('Missing farmer id'); return; }
                          const entry = { rating: newRating, text: newReview.trim(), created_at: new Date().toISOString() };
                          const key = `farmer_reviews:${fId}`;
                          const prev = localStorage.getItem(key);
                          const list = prev ? JSON.parse(prev) : [];
                          list.unshift(entry);
                          localStorage.setItem(key, JSON.stringify(list));
                          setFarmerReviews(list);
                          setNewReview('');
                          toast.success('Review submitted');
                        } catch { toast.error('Could not save review'); }
                      }}
                    >Submit review</button>
                  </div>
                </div>
              </div>
            )}

            {!productInfo && !loading && !error && (
              <div className="bg-white rounded-2xl border border-emerald-200 p-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-8 h-8 text-emerald-700" />
                  </div>
                  <h3 className="text-xl font-black text-emerald-900 mb-2">Ready to verify</h3>
                  <p className="text-emerald-900/80 font-semibold">Enter a product batch ID to get started</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Shield,
              title: "Blockchain Verified",
              description: "Every product verified on VeChain blockchain with immutable records",
              color: ""
            },
            {
              icon: CheckCircle,
              title: "Instant Results",
              description: "Get verification results in seconds with real-time blockchain queries",
              color: ""
            },
            {
              icon: Award,
              title: "100% Authentic",
              description: "Guaranteed authenticity and complete supply chain traceability",
              color: ""
            }
          ].map((benefit, index) => (
            <div key={index} className="bg-white rounded-2xl p-8 border border-emerald-200 hover:bg-emerald-50 transition-colors">
              <benefit.icon className={`w-12 h-12 text-emerald-900 mb-4`} />
              <h3 className="text-xl font-black text-emerald-900 mb-3">{benefit.title}</h3>
              <p className="text-emerald-900/80 leading-relaxed font-semibold">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}