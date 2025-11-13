import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save, Wand2, Sprout, Leaf, MapPin, Package, Droplets } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { farmerDataAPI, FarmerData } from '../services/api-simple';
import { authService } from '../services/auth';

const defaultForm: Partial<FarmerData> = {
  title: '',
  content: '',
  crop_name: '',
  yield_amount_kg: 0,
  yield_month: '',
  land_parcel_id: '',
  land_details: {
    soil_ph: undefined,
    soil_moisture_pct: undefined,
  },
  irrigation_events: [],
  processing_method: '',
  storage_temperature: '',
  quality_grade: '',
};

const FarmerDataEditorPage: React.FC = () => {
  const { id } = useParams();
  const isEdit = Boolean(id && id !== 'new');
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [form, setForm] = useState<Partial<FarmerData>>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setCurrentUser(user);
    const stableId = (user as any).farmer_id || user.id || user.email;
    if (isEdit && id) {
      loadRecord(stableId, id);
    } else {
      setLoading(false);
    }
  }, [id]);

  const loadRecord = async (farmerId: string, recordId: string) => {
    setLoading(true);
    try {
      const data = await farmerDataAPI.getById(farmerId, recordId);
      setForm({ ...defaultForm, ...data });
    } catch (e) {
      console.error(e);
      toast.error('Failed to load record');
    } finally { setLoading(false); }
  };

  const stableId = useMemo(() => (currentUser?.farmer_id || currentUser?.id || currentUser?.email), [currentUser]);

  const handleChange = (field: keyof FarmerData | 'land_details.soil_ph' | 'land_details.soil_moisture_pct', value: any) => {
    if (field === 'land_details.soil_ph') {
      setForm(prev => ({
        ...prev,
        land_details: { ...(prev as any).land_details, soil_ph: value ? Number(value) : undefined },
      }));
      return;
    }
    if (field === 'land_details.soil_moisture_pct') {
      setForm(prev => ({
        ...prev,
        land_details: { ...(prev as any).land_details, soil_moisture_pct: value ? Number(value) : undefined },
      }));
      return;
    }
    setForm(prev => ({ ...prev, [field]: value } as any));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stableId) return;
    setSaving(true);
    try {
      if (isEdit && id) {
        await farmerDataAPI.update(stableId, id, form);
        toast.success('Record updated');
      } else {
        const created = await farmerDataAPI.create(stableId, form);
        // Optional: upload cover if selected
        if (coverFile && created?.id) {
          try {
            const up = await farmerDataAPI.uploadMedia(stableId, created.id, coverFile);
            await farmerDataAPI.update(stableId, created.id, { cover_image_url: (up as any).url || (up as any) });
          } catch (err) {
            console.warn('Cover upload failed (ignored):', err);
          }
        }
        toast.success('Record created');
      }
      navigate(`/farmer-data`);
    } catch (e) {
      console.error(e);
      toast.error('Failed to save record');
    } finally { setSaving(false); }
  };

  const handleAIParse = async () => {
    if (!aiInput.trim()) return;
    try {
      const result = await farmerDataAPI.aiParse(aiInput);
      const parsed = (result as any)?.data || result;
      setForm(prev => ({ ...prev, ...parsed }));
      toast.success('AI filled fields');
      setAiModalOpen(false);
    } catch (e) {
      console.error(e);
      toast.error('AI parse failed');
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

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
        <SiteHeader />
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-xl border-2 border-purple-200">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Leaf className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-4">Farmer Login Required</h2>
            <p className="text-lg text-slate-600 mb-8">Please login to create or edit your farm data record.</p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/login" className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-black rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg">Login as Farmer</Link>
              <Link to="/" className="px-8 py-3 bg-slate-200 text-slate-900 rounded-xl font-bold hover:bg-slate-300 transition-all">Go Home</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Connectivity warning banner if backend unreachable (local fallback active) */}
        {(() => {
          let offline = false;
          try { offline = !!localStorage.getItem('fd_offline'); } catch {}
          return offline ? (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold">
              Backend not reachable. Working in offline mode. Your data is saved locally and will sync when backend is available.
            </div>
          ) : null;
        })()}
        <div className="flex items-center justify-between mb-6">
          <Link to="/farmer-data" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to My Data
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={() => setAiModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-black font-semibold hover:from-purple-700 hover:to-pink-700 transition-all">
              <Wand2 className="w-4 h-4" />
              AI Fill
            </button>
            <button form="fd-form" type="submit" disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold hover:from-emerald-700 hover:to-teal-700 transition-all disabled:opacity-60">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        <form id="fd-form" onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <Sprout className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-extrabold text-slate-900">Crop & Yield</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Crop Name</label>
                  <input value={form.crop_name || ''} onChange={(e) => handleChange('crop_name', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Turmeric" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Variety</label>
                    <input value={(form as any).crop_variety || ''} onChange={(e) => handleChange('crop_variety' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Erode Turmeric" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Seed Type</label>
                    <select value={(form as any).seed_type || ''} onChange={(e) => handleChange('seed_type' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none">
                      <option value="">Select</option>
                      <option value="Heirloom">Heirloom</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Local">Local</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Yield (kg)</label>
                    <input type="number" value={form.yield_amount_kg ?? 0} onChange={(e) => handleChange('yield_amount_kg', Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Month</label>
                    <input value={form.yield_month || ''} onChange={(e) => handleChange('yield_month', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Sep 2025" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Quality Grade</label>
                  <input value={form.quality_grade || ''} onChange={(e) => handleChange('quality_grade', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Premium, Grade A" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Organic</label>
                    <select value={String((form as any).is_organic ?? '')} onChange={(e) => handleChange('is_organic' as any, e.target.value === 'true')} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none">
                      <option value="">Unknown</option>
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-1">Certifications (comma)</label>
                    <input value={(form as any).certifications?.join?.(', ') || ''} onChange={(e) => handleChange('certifications' as any, e.target.value.split(',').map(s => s.trim()).filter(Boolean))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Organic India, Fair Trade" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-extrabold text-slate-900">Land</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Land Parcel ID</label>
                  <input value={form.land_parcel_id || ''} onChange={(e) => handleChange('land_parcel_id', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. KH-12-A" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Soil pH</label>
                    <input value={(form as any).land_details?.soil_ph ?? ''} onChange={(e) => handleChange('land_details.soil_ph', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. 6.8" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Soil Moisture (%)</label>
                    <input value={(form as any).land_details?.soil_moisture_pct ?? ''} onChange={(e) => handleChange('land_details.soil_moisture_pct', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. 22" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Harvest Method</label>
                    <input value={(form as any).harvest_method || ''} onChange={(e) => handleChange('harvest_method' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Hand picked" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Soil Type</label>
                    <input value={(form as any).soil_type || ''} onChange={(e) => handleChange('soil_type' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Loamy" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <Droplets className="w-5 h-5 text-cyan-600" />
                <h3 className="text-lg font-extrabold text-slate-900">Irrigation</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Events (comma separated)</label>
                  <input value={(form.irrigation_events as any)?.map?.((x: any) => x?.date || x)?.join?.(', ') || ''} onChange={(e) => handleChange('irrigation_events', e.target.value.split(',').map(s => s.trim()).filter(Boolean).map(d => ({ date: d })))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. 2025-03-01, 2025-03-14" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Fertilizer</label>
                    <input value={(form as any).fertilizer_type || ''} onChange={(e) => handleChange('fertilizer_type' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Vermicompost" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Pest Control</label>
                    <input value={(form as any).pest_control_method || ''} onChange={(e) => handleChange('pest_control_method' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Neem spray" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Practices (comma)</label>
                  <input value={(form as any).practices?.join?.(', ') || ''} onChange={(e) => handleChange('practices' as any, e.target.value.split(',').map(s => s.trim()).filter(Boolean))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Mulching, Intercropping" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-extrabold text-slate-900">Processing & Storage</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Processing Method</label>
                  <input value={form.processing_method || ''} onChange={(e) => handleChange('processing_method', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Sun-dried" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Storage Temperature</label>
                  <input value={form.storage_temperature || ''} onChange={(e) => handleChange('storage_temperature', e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. 15°C" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Sale Price</label>
                    <input type="number" value={(form as any).sale_price_inr ?? ''} onChange={(e) => handleChange('sale_price_inr' as any, Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="INR" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Unit</label>
                    <select value={(form as any).sale_price_unit || 'kg'} onChange={(e) => handleChange('sale_price_unit' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none">
                      <option value="kg">kg</option>
                      <option value="ton">ton</option>
                      <option value="piece">piece</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Quantity (kg)</label>
                    <input type="number" value={(form as any).sale_quantity_kg ?? ''} onChange={(e) => handleChange('sale_quantity_kg' as any, Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Buyer</label>
                    <input value={(form as any).buyer_name || ''} onChange={(e) => handleChange('buyer_name' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Local Market" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Market</label>
                    <input value={(form as any).destination_market || ''} onChange={(e) => handleChange('destination_market' as any, e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. Namakkal" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
              <Leaf className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-extrabold text-slate-900">Notes</h3>
            </div>
            <textarea value={form.content || ''} onChange={(e) => handleChange('content', e.target.value)} className="w-full min-h-[140px] px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="Any additional notes..." />
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
              <Leaf className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-extrabold text-slate-900">Media</h3>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Cover Image</label>
                <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="block w-full text-sm text-slate-700" />
              </div>
              {((form as any).cover_image_url) && (
                <div className="mt-2">
                  <img src={(form as any).cover_image_url} alt="cover" className="w-full max-h-64 object-cover rounded-xl border" />
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Tags (comma)</label>
                <input value={(form as any).tags?.join?.(', ') || ''} onChange={(e) => handleChange('tags' as any, e.target.value.split(',').map(s => s.trim()).filter(Boolean))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none" placeholder="e.g. turmeric, organic, kolli hills" />
              </div>
              <div className="flex items-center gap-3">
                <label className="text-sm font-bold text-slate-700">Public</label>
                <select value={String((form as any).is_public ?? 'true')} onChange={(e) => handleChange('is_public' as any, e.target.value === 'true')} className="px-3 py-2 rounded-xl border border-slate-200">
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => navigate('/farmer-data')} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold hover:from-emerald-700 hover:to-teal-700 transition-all disabled:opacity-60">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>

        {aiModalOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl border-2 border-purple-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-purple-600" />
                  <h3 className="text-lg font-extrabold text-slate-900">AI Fill from Text</h3>
                </div>
                <button onClick={() => setAiModalOpen(false)} className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Close</button>
              </div>
              <textarea value={aiInput} onChange={(e) => setAiInput(e.target.value)} placeholder="Paste any notes about your harvest. We'll extract fields like crop, yield, month, irrigation, processing, quality, etc." className="w-full min-h-[160px] px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-200 focus:border-purple-500 outline-none mb-4" />
              <div className="flex items-center justify-end gap-3">
                <button onClick={() => setAiModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">Cancel</button>
                <button onClick={handleAIParse} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:from-purple-700 hover:to-pink-700 transition-all">
                  <Wand2 className="w-4 h-4" />
                  Fill Fields
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default FarmerDataEditorPage;
