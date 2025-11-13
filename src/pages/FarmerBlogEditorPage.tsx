import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Wand2, Upload, Image as ImageIcon, ChevronDown, ArrowLeft } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { blogAPI, BlogPost } from '../services/api-simple';
import { authService } from '../services/auth';

const FarmerBlogEditorPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // edit mode if id present
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [cropName, setCropName] = useState('');
  const [yieldAmount, setYieldAmount] = useState('');
  const [yieldMonth, setYieldMonth] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [landParcelId, setLandParcelId] = useState('');
  const [landCoordinates, setLandCoordinates] = useState('');
  const [elevation, setElevation] = useState('');
  const [soilType, setSoilType] = useState('');
  const [microclimate, setMicroclimate] = useState('');
  const [soilDepth, setSoilDepth] = useState('');
  const [slope, setSlope] = useState('');
  const [drainage, setDrainage] = useState('');
  const [soilPh, setSoilPh] = useState('');
  const [soilMoisture, setSoilMoisture] = useState('');
  const [processingMethod, setProcessingMethod] = useState('');
  const [processingFacility, setProcessingFacility] = useState('');
  const [processingDate, setProcessingDate] = useState('');
  const [processingDuration, setProcessingDuration] = useState('');
  const [processingSteps, setProcessingSteps] = useState<Array<{ step?: string; date?: string; details?: string; duration_hours?: number }>>([]);
  const [storageLocation, setStorageLocation] = useState('');
  const [storageConditions, setStorageConditions] = useState('');
  const [storageTemperature, setStorageTemperature] = useState('');
  const [storageDuration, setStorageDuration] = useState('');
  const [qualityGrade, setQualityGrade] = useState('');
  const [moistureContent, setMoistureContent] = useState('');
  const [qualityNotes, setQualityNotes] = useState('');
  const [notes, setNotes] = useState('');
  const [irrigationEvents, setIrrigationEvents] = useState<Array<{ date?: string; method?: string; volume_liters?: number; notes?: string }>>([]);
  const [coverImageUrl, setCoverImageUrl] = useState<string | undefined>(undefined);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);

  // collapsibles
  const [showLand, setShowLand] = useState(true);
  const [showProcessing, setShowProcessing] = useState(true);
  const [showStorage, setShowStorage] = useState(false);
  const [showIrrigation, setShowIrrigation] = useState(false);
  const [showQuality, setShowQuality] = useState(false);
  const [showNotes, setShowNotes] = useState(true);
  const [showMedia, setShowMedia] = useState(true);

  // AI modal
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Editor page manages form state inline; no external reset helper needed.

  useEffect(() => {
    const user: any = authService.getCurrentUser();
    if (!user || user.role !== 'farmer') {
      navigate('/access-denied');
      return;
    }
    setCurrentUser(user);
    if (!id) { setLoading(false); return; }
    // Load existing post directly by id
    (async () => {
      try {
        const post = await blogAPI.getById(user.farmer_id || user.id || user.email, id);
        if (!post) throw new Error('Post not found');
        setTitle(post.title || '');
        setIsPublic(post.is_public ?? true);
        setCropName(post.crop_name || '');
        setYieldAmount(post.yield_amount_kg != null ? String(post.yield_amount_kg) : '');
        setYieldMonth(post.yield_month || '');
        setHarvestDate(post.harvest_date || '');
        setLandParcelId(post.land_parcel_id || '');
        setLandCoordinates(post.land_coordinates || '');
        setElevation(post.elevation_m != null ? String(post.elevation_m) : '');
        setSoilType(post.soil_type || '');
        setMicroclimate(post.microclimate || '');
        setSoilDepth(post.land_details?.soil_depth_cm != null ? String(post.land_details.soil_depth_cm) : '');
        setSlope(post.land_details?.slope || '');
        setDrainage(post.land_details?.drainage || '');
        setSoilPh(post.land_details?.soil_ph != null ? String(post.land_details.soil_ph) : '');
        setSoilMoisture(post.land_details?.soil_moisture_pct != null ? String(post.land_details.soil_moisture_pct) : '');
        setProcessingMethod(post.processing_method || '');
        setProcessingFacility(post.processing_facility || '');
        setProcessingDate(post.processing_date || '');
        setProcessingDuration(post.processing_duration_days != null ? String(post.processing_duration_days) : '');
        setProcessingSteps(post.processing_steps || []);
        setStorageLocation(post.storage_location || '');
        setStorageConditions(post.storage_conditions || '');
        setStorageTemperature(post.storage_temperature || '');
        setStorageDuration(post.storage_duration_days != null ? String(post.storage_duration_days) : '');
        setQualityGrade(post.quality_grade || '');
        setMoistureContent(post.moisture_content != null ? String(post.moisture_content) : '');
        setQualityNotes(post.quality_notes || '');
        setNotes(post.content || '');
        setIrrigationEvents(post.irrigation_events || []);
        setCoverImageUrl(post.cover_image_url);
      } catch (e) {
        toast.error('Failed to load post for editing');
        navigate('/farmer-blog');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  const applyAIDataToForm = (data: Partial<BlogPost>) => {
    if (!data) return;
    setTitle(data.title || title);
    setIsPublic(data.is_public ?? isPublic);
    setCropName(data.crop_name || cropName);
    setYieldAmount((data.yield_amount_kg != null ? String(data.yield_amount_kg) : yieldAmount));
    setYieldMonth(data.yield_month || yieldMonth);
    setHarvestDate(data.harvest_date || harvestDate);
    setLandParcelId(data.land_parcel_id || landParcelId);
    setLandCoordinates(data.land_coordinates || landCoordinates);
    setElevation((data.elevation_m != null ? String(data.elevation_m) : elevation));
    setSoilType(data.soil_type || soilType);
    setMicroclimate(data.microclimate || microclimate);
    setProcessingMethod(data.processing_method || processingMethod);
    setProcessingFacility(data.processing_facility || processingFacility);
    setProcessingDate(data.processing_date || processingDate);
    setProcessingDuration((data.processing_duration_days != null ? String(data.processing_duration_days) : processingDuration));
    setStorageLocation(data.storage_location || storageLocation);
    setStorageConditions(data.storage_conditions || storageConditions);
    setStorageTemperature(data.storage_temperature || storageTemperature);
    setStorageDuration((data.storage_duration_days != null ? String(data.storage_duration_days) : storageDuration));
    setQualityGrade(data.quality_grade || qualityGrade);
    setMoistureContent((data.moisture_content != null ? String(data.moisture_content) : moistureContent));
    setQualityNotes(data.quality_notes || qualityNotes);
    setNotes(data.content || notes);
    if (data.land_details) {
      setSoilDepth(data.land_details.soil_depth_cm != null ? String(data.land_details.soil_depth_cm) : soilDepth);
      setSlope(data.land_details.slope || slope);
      setDrainage(data.land_details.drainage || drainage);
      setSoilPh(data.land_details.soil_ph != null ? String(data.land_details.soil_ph) : soilPh);
      setSoilMoisture(data.land_details.soil_moisture_pct != null ? String(data.land_details.soil_moisture_pct) : soilMoisture);
    }
    if (data.irrigation_events) setIrrigationEvents(data.irrigation_events);
    if (data.processing_steps) setProcessingSteps(data.processing_steps);
  };

  const runAIParse = async () => {
    if (!aiInput.trim()) { toast.error('Please paste your story text for AI fill'); return; }
    try {
      setAiLoading(true);
      const res = await blogAPI.aiParse(aiInput);
      applyAIDataToForm(res?.data || {});
      toast.success('AI suggestions applied. Please review and edit if needed.');
      setShowAIModal(false);
      setAiInput('');
    } catch (e: any) {
      const detail = e?.response?.data?.detail || e?.message || 'Unknown error';
      toast.error(String(detail).includes('GROQ_API_KEY') ? 'AI not configured on server.' : `AI fill failed: ${String(detail).slice(0,120)}`);
    } finally { setAiLoading(false); }
  };

  const addIrrigationEvent = () => setIrrigationEvents(prev => [...prev, { date: '', method: '', volume_liters: undefined, notes: '' }]);
  const updateIrrigationEvent = (idx: number, key: 'date'|'method'|'volume_liters'|'notes', value: string) => {
    setIrrigationEvents(prev => prev.map((ev, i) => i === idx ? { ...ev, [key]: key === 'volume_liters' ? (value ? parseFloat(value) : undefined) : value } : ev));
  };
  const removeIrrigationEvent = (idx: number) => setIrrigationEvents(prev => prev.filter((_, i) => i !== idx));

  const addProcessingStep = () => setProcessingSteps(prev => [...prev, { step: '', date: '', details: '', duration_hours: undefined }]);
  const updateProcessingStep = (idx: number, key: 'step'|'date'|'details'|'duration_hours', value: string) => {
    setProcessingSteps(prev => prev.map((st, i) => i === idx ? { ...st, [key]: key === 'duration_hours' ? (value ? parseFloat(value) : undefined) : value } : st));
  };
  const removeProcessingStep = (idx: number) => setProcessingSteps(prev => prev.filter((_, i) => i !== idx));

  const handleUploadCover = async () => {
    if (!coverImageFile || !currentUser || !id) return;
    const fid = currentUser?.farmer_id || currentUser?.email;
    try {
      const uploaded = await blogAPI.uploadMedia(fid, id, coverImageFile);
      await blogAPI.update(fid, id, { cover_image_url: uploaded.url });
      setCoverImageUrl(uploaded.url);
      toast.success('Cover image uploaded');
    } catch (e) {
      toast.error('Cover image upload failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName || !yieldAmount || !yieldMonth) { toast.error('Fill required fields (Crop, Amount, Month)'); return; }
    const entry: Partial<BlogPost> = {
      title: title || undefined,
      is_public: isPublic,
      crop_name: cropName || undefined,
      yield_amount_kg: yieldAmount ? parseFloat(yieldAmount) : undefined,
      yield_month: yieldMonth || undefined,
      harvest_date: harvestDate || undefined,
      land_parcel_id: landParcelId || undefined,
      land_coordinates: landCoordinates || undefined,
      elevation_m: elevation ? parseInt(elevation) : undefined,
      soil_type: soilType || undefined,
      microclimate: microclimate || undefined,
      land_details: (soilDepth || slope || drainage || soilPh || soilMoisture) ? {
        soil_depth_cm: soilDepth ? parseFloat(soilDepth) : undefined,
        slope: slope || undefined,
        drainage: drainage || undefined,
        soil_ph: soilPh ? parseFloat(soilPh) : undefined,
        soil_moisture_pct: soilMoisture ? parseFloat(soilMoisture) : undefined,
      } : undefined,
      processing_method: processingMethod || undefined,
      processing_facility: processingFacility || undefined,
      processing_date: processingDate || undefined,
      processing_duration_days: processingDuration ? parseInt(processingDuration) : undefined,
      processing_steps: processingSteps?.length ? processingSteps : undefined,
      storage_location: storageLocation || undefined,
      storage_conditions: storageConditions || undefined,
      storage_temperature: storageTemperature || undefined,
      storage_duration_days: storageDuration ? parseInt(storageDuration) : undefined,
      quality_grade: qualityGrade || undefined,
      moisture_content: moistureContent ? parseFloat(moistureContent) : undefined,
      quality_notes: qualityNotes || undefined,
      content: notes || undefined,
      irrigation_events: irrigationEvents?.length ? irrigationEvents : undefined,
      cover_image_url: coverImageUrl || undefined,
    };

    try {
      const fid = currentUser?.farmer_id || currentUser?.email;
      if (id) {
        await blogAPI.update(fid, id, entry);
        toast.success('Blog post updated');
      } else {
        const created = await blogAPI.create(fid, entry);
        toast.success('Blog post created');
        if (coverImageFile) {
          try {
            const uploaded = await blogAPI.uploadMedia(fid, created.id, coverImageFile);
            await blogAPI.update(fid, created.id, { cover_image_url: uploaded.url });
            setCoverImageUrl(uploaded.url);
            toast.success('Cover image uploaded');
          } catch { toast.error('Cover image upload failed'); }
        }
      }
      navigate('/farmer-blog');
    } catch (error) {
      toast.error('Failed to save blog post');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
        <SiteHeader />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigate('/farmer-blog')} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to My Stories
          </button>
          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-slate-700">Public</label>
            <input type="checkbox" className="w-5 h-5" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)} />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border-2 border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-black">{id ? 'Edit Blog Post' : 'Create New Blog Post'}</h1>
            <button onClick={()=>setShowAIModal(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:from-purple-700 hover:to-pink-700 transition-all shadow-md">
              <Wand2 className="w-4 h-4" /> AI Fill from Text
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <fieldset className="border-2 border-emerald-200 rounded-xl p-4 bg-emerald-50">
              <legend className="px-3 py-1 text-sm font-bold text-emerald-700 bg-white rounded-full border-2 border-emerald-200">📝 Basic Information *</legend>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
                  <input type="text" value={title} onChange={e=>setTitle(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none" placeholder="e.g., Premium Arabica Harvest from Parcel A" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Crop Name *</label>
                  <input type="text" value={cropName} onChange={e=>setCropName(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Yield Amount (kg) *</label>
                  <input type="number" step="0.01" value={yieldAmount} onChange={e=>setYieldAmount(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Yield Month *</label>
                  <input type="text" placeholder="e.g. January 2025" value={yieldMonth} onChange={e=>setYieldMonth(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Harvest Date</label>
                  <input type="date" value={harvestDate} onChange={e=>setHarvestDate(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none" />
                </div>
              </div>
            </fieldset>

            <fieldset className="border-2 border-amber-200 rounded-xl p-4 bg-amber-50">
              <legend className="flex items-center justify-between px-3 py-1 text-sm font-bold text-amber-700 bg-white rounded-full border-2 border-amber-200">
                <span>🌍 Land Details</span>
                <button type="button" onClick={()=>setShowLand(!showLand)} className="flex items-center gap-1 text-amber-700"><ChevronDown className={`w-4 h-4 transition-transform ${showLand ? 'rotate-180' : ''}`} /> {showLand ? 'Hide' : 'Show'}</button>
              </legend>
              {showLand && (
                <>
                  <div className="grid md:grid-cols-2 gap-4 mt-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Land Parcel ID</label>
                      <input type="text" value={landParcelId} onChange={e=>setLandParcelId(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Coordinates</label>
                      <input type="text" placeholder="e.g. 11.234, 78.456" value={landCoordinates} onChange={e=>setLandCoordinates(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Elevation (m)</label>
                      <input type="number" value={elevation} onChange={e=>setElevation(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Soil Type</label>
                      <input type="text" value={soilType} onChange={e=>setSoilType(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Microclimate</label>
                      <input type="text" value={microclimate} onChange={e=>setMicroclimate(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                  </div>
                  <div className="mt-4 grid md:grid-cols-5 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Soil Depth (cm)</label>
                      <input type="number" value={soilDepth} onChange={e=>setSoilDepth(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Slope</label>
                      <input type="text" value={slope} onChange={e=>setSlope(e.target.value)} placeholder="e.g., gentle, steep" className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Drainage</label>
                      <input type="text" value={drainage} onChange={e=>setDrainage(e.target.value)} placeholder="e.g., good, moderate" className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Soil pH</label>
                      <input type="number" step="0.1" value={soilPh} onChange={e=>setSoilPh(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Soil Moisture (%)</label>
                      <input type="number" step="0.1" value={soilMoisture} onChange={e=>setSoilMoisture(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none" />
                    </div>
                  </div>
                </>
              )}
            </fieldset>

            <fieldset className="border-2 border-blue-200 rounded-xl p-4 bg-blue-50">
              <legend className="flex items-center justify-between px-3 py-1 text-sm font-bold text-blue-700 bg-white rounded-full border-2 border-blue-200">
                <span>⚙️ Processing</span>
                <button type="button" onClick={()=>setShowProcessing(!showProcessing)} className="flex items-center gap-1 text-blue-700"><ChevronDown className={`w-4 h-4 transition-transform ${showProcessing ? 'rotate-180' : ''}`} /> {showProcessing ? 'Hide' : 'Show'}</button>
              </legend>
              {showProcessing && (
                <div>
                  <div className="grid md:grid-cols-2 gap-4 mt-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Processing Method</label>
                      <input type="text" value={processingMethod} onChange={e=>setProcessingMethod(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Processing Facility</label>
                      <input type="text" value={processingFacility} onChange={e=>setProcessingFacility(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Processing Date</label>
                      <input type="date" value={processingDate} onChange={e=>setProcessingDate(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Duration (days)</label>
                      <input type="number" value={processingDuration} onChange={e=>setProcessingDuration(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-blue-700">Processing Steps</span>
                      <button type="button" onClick={addProcessingStep} className="text-blue-700 text-sm font-semibold hover:underline">+ Add Step</button>
                    </div>
                    {processingSteps.length === 0 ? (
                      <div className="text-sm text-blue-700/80">No steps added.</div>
                    ) : (
                      <div className="space-y-3">
                        {processingSteps.map((st, idx) => (
                          <div key={idx} className="grid md:grid-cols-4 gap-2 items-end bg-white rounded-lg p-3 border border-blue-100">
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1">Step</label>
                              <input type="text" value={st.step || ''} onChange={(e)=>updateProcessingStep(idx,'step',e.target.value)} className="w-full px-3 py-2 rounded border border-slate-300 focus:border-blue-500 outline-none" />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                              <input type="date" value={st.date || ''} onChange={(e)=>updateProcessingStep(idx,'date',e.target.value)} className="w-full px-3 py-2 rounded border border-slate-300 focus:border-blue-500 outline-none" />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (hrs)</label>
                              <input type="number" value={st.duration_hours != null ? String(st.duration_hours) : ''} onChange={(e)=>updateProcessingStep(idx,'duration_hours',e.target.value)} className="w-full px-3 py-2 rounded border border-slate-300 focus:border-blue-500 outline-none" />
                            </div>
                            <div className="md:col-span-4">
                              <label className="block text-xs font-semibold text-slate-700 mb-1">Details</label>
                              <textarea value={st.details || ''} onChange={(e)=>updateProcessingStep(idx,'details',e.target.value)} rows={2} className="w-full px-3 py-2 rounded border border-slate-300 focus:border-blue-500 outline-none" />
                            </div>
                            <div className="md:col-span-4 flex justify-end">
                              <button type="button" onClick={()=>removeProcessingStep(idx)} className="text-red-600 text-sm font-semibold hover:underline">Remove</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </fieldset>

            <fieldset className="border-2 border-purple-200 rounded-xl p-4 bg-purple-50">
              <legend className="flex items-center justify-between px-3 py-1 text-sm font-bold text-purple-700 bg-white rounded-full border-2 border-purple-200">
                <span>📦 Storage</span>
                <button type="button" onClick={()=>setShowStorage(!showStorage)} className="flex items-center gap-1 text-purple-700"><ChevronDown className={`w-4 h-4 transition-transform ${showStorage ? 'rotate-180' : ''}`} /> {showStorage ? 'Hide' : 'Show'}</button>
              </legend>
              {showStorage && (
                <div className="grid md:grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Storage Location</label>
                    <input type="text" value={storageLocation} onChange={e=>setStorageLocation(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Storage Conditions</label>
                    <input type="text" value={storageConditions} onChange={e=>setStorageConditions(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Temperature</label>
                    <input type="text" value={storageTemperature} onChange={e=>setStorageTemperature(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Duration (days)</label>
                    <input type="number" value={storageDuration} onChange={e=>setStorageDuration(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" />
                  </div>
                </div>
              )}
            </fieldset>

            <fieldset className="border-2 border-cyan-200 rounded-xl p-4 bg-cyan-50">
              <legend className="flex items-center justify-between px-3 py-1 text-sm font-bold text-cyan-700 bg-white rounded-full border-2 border-cyan-200">
                <span>💧 Irrigation Events</span>
                <button type="button" onClick={()=>setShowIrrigation(!showIrrigation)} className="flex items-center gap-1 text-cyan-700"><ChevronDown className={`w-4 h-4 transition-transform ${showIrrigation ? 'rotate-180' : ''}`} /> {showIrrigation ? 'Hide' : 'Show'}</button>
              </legend>
              {showIrrigation && (
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-cyan-700">Track when and how watering was done.</span>
                    <button type="button" onClick={addIrrigationEvent} className="text-cyan-700 text-sm font-semibold hover:underline">+ Add Event</button>
                  </div>
                  <div className="space-y-3">
                    {irrigationEvents.length === 0 ? (
                      <div className="text-sm text-cyan-700/80">No irrigation events added.</div>
                    ) : (
                      irrigationEvents.map((ev, idx) => (
                        <div key={idx} className="grid md:grid-cols-4 gap-2 bg-white rounded-lg p-3 border border-cyan-100 items-end">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                            <input type="date" value={ev.date || ''} onChange={(e)=>updateIrrigationEvent(idx,'date',e.target.value)} className="w-full px-3 py-2 rounded border border-slate-300 focus:border-cyan-500 outline-none" />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Method</label>
                            <input type="text" value={ev.method || ''} onChange={(e)=>updateIrrigationEvent(idx,'method',e.target.value)} className="w-full px-3 py-2 rounded border border-slate-300 focus:border-cyan-500 outline-none" placeholder="drip, sprinkler..." />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Volume (L)</label>
                            <input type="number" value={ev.volume_liters != null ? String(ev.volume_liters) : ''} onChange={(e)=>updateIrrigationEvent(idx,'volume_liters',e.target.value)} className="w-full px-3 py-2 rounded border border-slate-300 focus:border-cyan-500 outline-none" />
                          </div>
                          <div className="md:col-span-4">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                            <input type="text" value={ev.notes || ''} onChange={(e)=>updateIrrigationEvent(idx,'notes',e.target.value)} className="w-full px-3 py-2 rounded border border-slate-300 focus:border-cyan-500 outline-none" />
                          </div>
                          <div className="md:col-span-4 flex justify-end">
                            <button type="button" onClick={()=>removeIrrigationEvent(idx)} className="text-red-600 text-sm font-semibold hover:underline">Remove</button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </fieldset>

            <fieldset className="border-2 border-green-200 rounded-xl p-4 bg-green-50">
              <legend className="flex items-center justify-between px-3 py-1 text-sm font-bold text-green-700 bg-white rounded-full border-2 border-green-200">
                <span>⭐ Quality Metrics</span>
                <button type="button" onClick={()=>setShowQuality(!showQuality)} className="flex items-center gap-1 text-green-700"><ChevronDown className={`w-4 h-4 transition-transform ${showQuality ? 'rotate-180' : ''}`} /> {showQuality ? 'Hide' : 'Show'}</button>
              </legend>
              {showQuality && (
                <div className="grid md:grid-cols-3 gap-4 mt-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Quality Grade</label>
                    <select value={qualityGrade} onChange={e=>setQualityGrade(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none">
                      <option value="">Select...</option>
                      <option value="Premium">Premium</option>
                      <option value="Grade A">Grade A</option>
                      <option value="Grade B">Grade B</option>
                      <option value="Standard">Standard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Moisture Content (%)</label>
                    <input type="number" step="0.1" value={moistureContent} onChange={e=>setMoistureContent(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Quality Notes</label>
                    <input type="text" value={qualityNotes} onChange={e=>setQualityNotes(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none" />
                  </div>
                </div>
              )}
            </fieldset>

            <fieldset className="border-2 border-slate-200 rounded-xl p-4 bg-slate-50">
              <legend className="flex items-center justify-between px-3 py-1 text-sm font-bold text-slate-700 bg-white rounded-full border-2 border-slate-200">
                <span>📝 Additional Notes</span>
                <button type="button" onClick={()=>setShowNotes(!showNotes)} className="flex items-center gap-1 text-slate-700"><ChevronDown className={`w-4 h-4 transition-transform ${showNotes ? 'rotate-180' : ''}`} /> {showNotes ? 'Hide' : 'Show'}</button>
              </legend>
              {showNotes && (
                <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={4} placeholder="Share your farming story, challenges faced, lessons learned..." className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-slate-500 focus:ring-2 focus:ring-slate-200 outline-none resize-none mt-3" />
              )}
            </fieldset>

            <fieldset className="border-2 border-slate-200 rounded-xl p-4 bg-white">
              <legend className="flex items-center justify-between px-3 py-1 text-sm font-bold text-slate-700 bg-white rounded-full border-2 border-slate-200">
                <span>🖼️ Cover Image</span>
                <button type="button" onClick={()=>setShowMedia(!showMedia)} className="flex items-center gap-1 text-slate-700"><ChevronDown className={`w-4 h-4 transition-transform ${showMedia ? 'rotate-180' : ''}`} /> {showMedia ? 'Hide' : 'Show'}</button>
              </legend>
              {showMedia && (
                <>
                  {coverImageUrl && (
                    <div className="mb-3 mt-3">
                      <img src={coverImageUrl} alt="Cover" className="w-full h-40 object-cover rounded-lg border" />
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 cursor-pointer hover:bg-slate-100">
                      <Upload className="w-4 h-4" />
                      <span className="text-sm font-semibold">Choose Image</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e)=> setCoverImageFile(e.target.files?.[0] || null)} />
                    </label>
                    {id ? (
                      <button type="button" onClick={handleUploadCover} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-50" disabled={!coverImageFile}>
                        <ImageIcon className="w-4 h-4" /> Upload Cover
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500">Save the post first to upload a cover image.</span>
                    )}
                  </div>
                </>
              )}
            </fieldset>

            <div className="flex items-center gap-3 pt-4">
              <button type="submit" className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-bold hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg">
                {id ? 'Update Post' : 'Publish Post'}
              </button>
              <button type="button" onClick={()=>navigate('/farmer-blog')} className="px-6 py-3 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>

      {showAIModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-t-2xl">
              <h3 className="text-white font-black">AI Fill from Text</h3>
              <button onClick={()=>setShowAIModal(false)} className="p-2 hover:bg-white/20 rounded-lg">✕</button>
            </div>
            <div className="p-6 space-y-3">
              <p className="text-sm text-slate-700">Paste your story or details. The AI will extract crop, yields, land, watering, and processing fields for you to review.</p>
              <textarea value={aiInput} onChange={(e)=>setAiInput(e.target.value)} rows={8} className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none" placeholder="e.g., We harvested 520 kg of Arabica in January 2025 from parcel A (11.23,78.45) at 950m elevation..." />
              <div className="flex items-center justify-end gap-3 pt-2">
                <button onClick={()=>setShowAIModal(false)} className="px-6 py-2 rounded-xl bg-slate-200 text-slate-900 font-bold hover:bg-slate-300">Cancel</button>
                <button onClick={runAIParse} disabled={aiLoading} className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 flex items-center gap-2">
                  <Wand2 className="w-4 h-4" /> {aiLoading ? 'Analyzing...' : 'Fill with AI'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerBlogEditorPage;
