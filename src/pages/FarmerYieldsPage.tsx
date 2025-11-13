import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader'
import { farmerAPI } from '../services/api-simple'
import toast from 'react-hot-toast'
import { Leaf, Calendar, MapPin, Package, Thermometer, Edit2, Trash2, Save, X } from 'lucide-react'

interface YieldEntry {
  id: string
  farmer_id: string
  crop_name: string
  yield_amount_kg: number
  yield_month: string
  harvest_date?: string
  land_parcel_id?: string
  land_coordinates?: string
  elevation_m?: number
  soil_type?: string
  microclimate?: string
  processing_method?: string
  processing_facility?: string
  processing_date?: string
  processing_duration_days?: number
  storage_location?: string
  storage_conditions?: string
  storage_temperature?: string
  storage_duration_days?: number
  quality_grade?: string
  moisture_content?: number
  quality_notes?: string
  notes?: string
  photos_urls?: string[]
  created_at: string
  updated_at?: string
}

export default function FarmerYieldsPage(){
  const { farmerId } = useParams()
  const fid = farmerId || 'unknown'
  const [yields, setYields] = useState<YieldEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  // Form state - basic
  const [cropName, setCropName] = useState('')
  const [yieldAmount, setYieldAmount] = useState('')
  const [yieldMonth, setYieldMonth] = useState('')
  
  // Land details
  const [landParcelId, setLandParcelId] = useState('')
  const [landCoordinates, setLandCoordinates] = useState('')
  const [elevationM, setElevationM] = useState('')
  const [soilType, setSoilType] = useState('')
  const [microclimate, setMicroclimate] = useState('')
  
  // Processing
  const [processingMethod, setProcessingMethod] = useState('')
  const [processingFacility, setProcessingFacility] = useState('')
  const [processingDuration, setProcessingDuration] = useState('')
  
  // Storage
  const [storageLocation, setStorageLocation] = useState('')
  const [storageConditions, setStorageConditions] = useState('')
  const [storageTemperature, setStorageTemperature] = useState('')
  
  // Quality
  const [qualityGrade, setQualityGrade] = useState('')
  const [moistureContent, setMoistureContent] = useState('')
  const [qualityNotes, setQualityNotes] = useState('')
  
  // Notes
  const [notes, setNotes] = useState('')

  const storageKey = `farmer_yields:${fid}`

  useEffect(() => {
    loadYields()
  }, [farmerId])

  const loadYields = async () => {
    setLoading(true)
    try {
      const remote = await farmerAPI.getYields(fid)
      setYields(remote)
    } catch (err) {
      try {
        const raw = localStorage.getItem(storageKey)
        const list = raw ? JSON.parse(raw) : []
        setYields(list)
      } catch { setYields([]) }
    } finally { setLoading(false) }
  }

  const resetForm = () => {
    setCropName(''); setYieldAmount(''); setYieldMonth('')
    setLandParcelId(''); setLandCoordinates(''); setElevationM(''); setSoilType(''); setMicroclimate('')
    setProcessingMethod(''); setProcessingFacility(''); setProcessingDuration('')
    setStorageLocation(''); setStorageConditions(''); setStorageTemperature('')
    setQualityGrade(''); setMoistureContent(''); setQualityNotes('')
    setNotes('')
    setEditingId(null)
  }

  const loadFormFromYield = (y: YieldEntry) => {
    setCropName(y.crop_name)
    setYieldAmount(y.yield_amount_kg.toString())
    setYieldMonth(y.yield_month)
    setLandParcelId(y.land_parcel_id || '')
    setLandCoordinates(y.land_coordinates || '')
    setElevationM(y.elevation_m?.toString() || '')
    setSoilType(y.soil_type || '')
    setMicroclimate(y.microclimate || '')
    setProcessingMethod(y.processing_method || '')
    setProcessingFacility(y.processing_facility || '')
    setProcessingDuration(y.processing_duration_days?.toString() || '')
    setStorageLocation(y.storage_location || '')
    setStorageConditions(y.storage_conditions || '')
    setStorageTemperature(y.storage_temperature || '')
    setQualityGrade(y.quality_grade || '')
    setMoistureContent(y.moisture_content?.toString() || '')
    setQualityNotes(y.quality_notes || '')
    setNotes(y.notes || '')
    setEditingId(y.id)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cropName || !yieldAmount || !yieldMonth) { 
      toast.error('Crop name, amount and month are required'); 
      return 
    }

    const entry: YieldEntry = {
      id: editingId || `yield_${Date.now()}`,
      farmer_id: fid,
      crop_name: cropName,
      yield_amount_kg: parseFloat(yieldAmount),
      yield_month: yieldMonth,
      land_parcel_id: landParcelId || undefined,
      land_coordinates: landCoordinates || undefined,
      elevation_m: elevationM ? parseInt(elevationM) : undefined,
      soil_type: soilType || undefined,
      microclimate: microclimate || undefined,
      processing_method: processingMethod || undefined,
      processing_facility: processingFacility || undefined,
      processing_duration_days: processingDuration ? parseInt(processingDuration) : undefined,
      storage_location: storageLocation || undefined,
      storage_conditions: storageConditions || undefined,
      storage_temperature: storageTemperature || undefined,
      quality_grade: qualityGrade || undefined,
      moisture_content: moistureContent ? parseFloat(moistureContent) : undefined,
      quality_notes: qualityNotes || undefined,
      notes: notes || undefined,
      created_at: editingId ? (yields.find(y => y.id === editingId)?.created_at || new Date().toISOString()) : new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    try {
      if (editingId) {
        // Update existing
        await farmerAPI.updateYield(fid, editingId, entry)
        setYields(prev => prev.map(y => y.id === editingId ? entry : y))
        toast.success('Yield updated')
      } else {
        // Create new
        const created = await farmerAPI.createYield(entry)
        setYields(prev => [created, ...prev])
        toast.success('Yield added')
      }
      resetForm()
    } catch (err) {
      toast.error('Could not save yield')
    }
  }

  const handleDelete = async (yieldId: string) => {
    if (!confirm('Delete this yield record?')) return
    try {
      await farmerAPI.deleteYield(fid, yieldId)
      setYields(prev => prev.filter(y => y.id !== yieldId))
      toast.success('Yield deleted')
    } catch (err) {
      toast.error('Could not delete yield')
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-black text-emerald-900">
            <Leaf className="inline w-8 h-8 mr-2 mb-1"/>
            Farmer Yields Blog
          </h1>
          <div className="flex gap-2">
            <Link to={`/farmers/${encodeURIComponent(fid)}`} className="px-3 py-2 rounded-md border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100">
              Back to Profile
            </Link>
            <Link to="/" className="px-3 py-2 rounded-md border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50">
              Home
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-1 rounded-2xl border border-emerald-200 p-6 bg-white sticky top-6 self-start">
            <h2 className="font-black text-emerald-900 mb-4 flex items-center">
              <Package className="w-5 h-5 mr-2"/>
              {editingId ? 'Edit Yield' : 'Add New Yield'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Basic Info */}
              <fieldset className="border border-emerald-200 rounded-lg p-3 bg-emerald-50/30">
                <legend className="text-sm font-bold text-emerald-900 px-2">Basic Info</legend>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-semibold text-emerald-900 mb-1">Crop name *</label>
                    <input value={cropName} onChange={(e)=>setCropName(e.target.value)} className="input w-full text-sm border-emerald-200" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-emerald-900 mb-1">Yield amount (kg) *</label>
                    <input value={yieldAmount} onChange={(e)=>setYieldAmount(e.target.value)} type="number" step="0.01" className="input w-full text-sm border-emerald-200" required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-emerald-900 mb-1">Month / Season *</label>
                    <input value={yieldMonth} onChange={(e)=>setYieldMonth(e.target.value)} placeholder="e.g., Oct 2025" className="input w-full text-sm border-emerald-200" required />
                  </div>
                </div>
              </fieldset>

              {/* Land Details */}
              <fieldset className="border border-amber-200 rounded-lg p-3 bg-amber-50/30">
                <legend className="text-sm font-bold text-amber-900 px-2 flex items-center"><MapPin className="w-3 h-3 mr-1"/>Land Details</legend>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-semibold text-amber-900 mb-1">Land parcel ID</label>
                    <input value={landParcelId} onChange={(e)=>setLandParcelId(e.target.value)} className="input w-full text-sm border-amber-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-900 mb-1">Coordinates (lat, lng)</label>
                    <input value={landCoordinates} onChange={(e)=>setLandCoordinates(e.target.value)} placeholder="12.3456, 77.1234" className="input w-full text-sm border-amber-200" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-amber-900 mb-1">Elevation (m)</label>
                      <input value={elevationM} onChange={(e)=>setElevationM(e.target.value)} type="number" className="input w-full text-sm border-amber-200" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-amber-900 mb-1">Soil type</label>
                      <input value={soilType} onChange={(e)=>setSoilType(e.target.value)} className="input w-full text-sm border-amber-200" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-900 mb-1">Microclimate</label>
                    <input value={microclimate} onChange={(e)=>setMicroclimate(e.target.value)} className="input w-full text-sm border-amber-200" />
                  </div>
                </div>
              </fieldset>

              {/* Processing */}
              <fieldset className="border border-blue-200 rounded-lg p-3 bg-blue-50/30">
                <legend className="text-sm font-bold text-blue-900 px-2">Processing</legend>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-semibold text-blue-900 mb-1">Processing method</label>
                    <input value={processingMethod} onChange={(e)=>setProcessingMethod(e.target.value)} placeholder="sun-dried, fermented, etc" className="input w-full text-sm border-blue-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-blue-900 mb-1">Processing facility</label>
                    <input value={processingFacility} onChange={(e)=>setProcessingFacility(e.target.value)} className="input w-full text-sm border-blue-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-blue-900 mb-1">Processing duration (days)</label>
                    <input value={processingDuration} onChange={(e)=>setProcessingDuration(e.target.value)} type="number" className="input w-full text-sm border-blue-200" />
                  </div>
                </div>
              </fieldset>

              {/* Storage */}
              <fieldset className="border border-purple-200 rounded-lg p-3 bg-purple-50/30">
                <legend className="text-sm font-bold text-purple-900 px-2 flex items-center"><Thermometer className="w-3 h-3 mr-1"/>Storage</legend>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-semibold text-purple-900 mb-1">Storage location</label>
                    <input value={storageLocation} onChange={(e)=>setStorageLocation(e.target.value)} className="input w-full text-sm border-purple-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-purple-900 mb-1">Storage conditions</label>
                    <input value={storageConditions} onChange={(e)=>setStorageConditions(e.target.value)} placeholder="cool, dry, ventilated" className="input w-full text-sm border-purple-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-purple-900 mb-1">Storage temperature</label>
                    <input value={storageTemperature} onChange={(e)=>setStorageTemperature(e.target.value)} placeholder="15-25°C" className="input w-full text-sm border-purple-200" />
                  </div>
                </div>
              </fieldset>

              {/* Quality */}
              <fieldset className="border border-green-200 rounded-lg p-3 bg-green-50/30">
                <legend className="text-sm font-bold text-green-900 px-2">Quality</legend>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-semibold text-green-900 mb-1">Quality grade</label>
                    <select value={qualityGrade} onChange={(e)=>setQualityGrade(e.target.value)} className="select w-full text-sm border-green-200">
                      <option value="">Select...</option>
                      <option value="Premium">Premium</option>
                      <option value="Grade A">Grade A</option>
                      <option value="Grade B">Grade B</option>
                      <option value="Standard">Standard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-green-900 mb-1">Moisture content (%)</label>
                    <input value={moistureContent} onChange={(e)=>setMoistureContent(e.target.value)} type="number" step="0.01" className="input w-full text-sm border-green-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-green-900 mb-1">Quality notes</label>
                    <textarea value={qualityNotes} onChange={(e)=>setQualityNotes(e.target.value)} className="input w-full text-sm border-green-200 h-16" />
                  </div>
                </div>
              </fieldset>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-emerald-900 mb-1">Additional notes</label>
                <textarea value={notes} onChange={(e)=>setNotes(e.target.value)} className="input w-full border-emerald-200 h-20" placeholder="Any other details about this yield..." />
              </div>

              <div className="flex gap-2">
                <button className="btn btn-md bg-emerald-600 hover:bg-emerald-700 text-white flex-1" type="submit">
                  <Save className="w-4 h-4 mr-1"/>
                  {editingId ? 'Update' : 'Add'} Yield
                </button>
                {editingId && (
                  <button type="button" onClick={resetForm} className="btn btn-md border border-gray-300 hover:bg-gray-50 text-gray-900">
                    <X className="w-4 h-4"/>
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Yields List */}
          <div className="lg:col-span-2 rounded-2xl border border-emerald-200 p-6 bg-white">
            <h2 className="font-black text-emerald-900 mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2"/>
              Yield Records
            </h2>
            {loading && <div className="text-emerald-900/80">Loading…</div>}
            {!loading && yields.length === 0 && <div className="text-emerald-900/80">No yields recorded yet. Add your first yield using the form.</div>}
            <div className="space-y-4 mt-4">
              {yields.map((y) => (
                <div key={y.id} className="p-5 border border-emerald-200 rounded-xl bg-emerald-50/30 hover:bg-emerald-50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-black text-emerald-900 text-lg">{y.crop_name}</h3>
                        {y.quality_grade && (
                          <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-green-100 text-green-800 border border-green-200">
                            {y.quality_grade}
                          </span>
                        )}
                      </div>
                      <div className="text-emerald-900 font-semibold">
                        <span className="font-black">{y.yield_amount_kg} kg</span> • {y.yield_month}
                      </div>
                      <div className="text-emerald-900/70 text-sm mt-1">
                        Recorded {new Date(y.created_at).toLocaleDateString()}
                        {y.updated_at && y.updated_at !== y.created_at && (
                          <span> • Updated {new Date(y.updated_at).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => loadFormFromYield(y)} className="p-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100" title="Edit">
                        <Edit2 className="w-4 h-4"/>
                      </button>
                      <button onClick={() => handleDelete(y.id)} className="p-2 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100" title="Delete">
                        <Trash2 className="w-4 h-4"/>
                      </button>
                    </div>
                  </div>

                  {/* Expandable details */}
                  <div className="grid md:grid-cols-2 gap-3 text-sm">
                    {y.land_parcel_id && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-amber-900">Parcel ID</div>
                          <div className="text-amber-900/80">{y.land_parcel_id}</div>
                        </div>
                      </div>
                    )}
                    {y.land_coordinates && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-amber-900">Coordinates</div>
                          <div className="text-amber-900/80 font-mono text-xs">{y.land_coordinates}</div>
                        </div>
                      </div>
                    )}
                    {y.elevation_m && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-amber-900">Elevation</div>
                          <div className="text-amber-900/80">{y.elevation_m} m</div>
                        </div>
                      </div>
                    )}
                    {y.soil_type && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-amber-900">Soil</div>
                          <div className="text-amber-900/80">{y.soil_type}</div>
                        </div>
                      </div>
                    )}
                    {y.processing_method && (
                      <div className="flex items-start gap-2">
                        <Package className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-blue-900">Processing</div>
                          <div className="text-blue-900/80">{y.processing_method}</div>
                        </div>
                      </div>
                    )}
                    {y.processing_facility && (
                      <div className="flex items-start gap-2">
                        <Package className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-blue-900">Facility</div>
                          <div className="text-blue-900/80">{y.processing_facility}</div>
                        </div>
                      </div>
                    )}
                    {y.storage_location && (
                      <div className="flex items-start gap-2">
                        <Thermometer className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-purple-900">Storage</div>
                          <div className="text-purple-900/80">{y.storage_location}</div>
                        </div>
                      </div>
                    )}
                    {y.storage_conditions && (
                      <div className="flex items-start gap-2">
                        <Thermometer className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-purple-900">Conditions</div>
                          <div className="text-purple-900/80">{y.storage_conditions}</div>
                        </div>
                      </div>
                    )}
                    {y.moisture_content && (
                      <div className="flex items-start gap-2">
                        <Leaf className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0"/>
                        <div>
                          <div className="font-semibold text-green-900">Moisture</div>
                          <div className="text-green-900/80">{y.moisture_content}%</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {y.notes && (
                    <div className="mt-3 pt-3 border-t border-emerald-200">
                      <div className="text-sm font-semibold text-emerald-900 mb-1">Notes</div>
                      <div className="text-emerald-900/80 text-sm">{y.notes}</div>
                    </div>
                  )}

                  {y.quality_notes && (
                    <div className="mt-3 pt-3 border-t border-emerald-200">
                      <div className="text-sm font-semibold text-emerald-900 mb-1">Quality Notes</div>
                      <div className="text-emerald-900/80 text-sm">{y.quality_notes}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
