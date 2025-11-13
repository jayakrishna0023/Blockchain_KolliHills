     import axios from 'axios'

const API_BASE_URL = 'http://localhost:8005'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // Keep API responsive; fail fast in offline mode
  timeout: 7000,
})

// Product Types
export interface Product {
  id: number
  batch_id: string
  product_name: string
  product_type: string
  harvest_location: string
  harvest_date: string
  harvesting_method: string
  farm_name: string
  farmer_name: string
  // New authenticity + linkage fields
  farmer_id?: string
  farm_latitude?: number
  farm_longitude?: number
  elevation_m?: number
  soil_type?: string
  microclimate?: string
  land_parcel_id?: string
  geo_json?: any
  processing_facility: string
  processing_date: string
  expiry_date: string
  weight: number
  price: number
  quality_grade: string
  organic_cert: string
  blockchain_hash: string
  block_number: number
  vechain_block_id: string
  gas_used: number
  created_at: string
  qr_code_url: string
}

export interface ProductCreate {
  product_name: string
  product_type: string
  harvest_location: string
  harvest_date: string
  harvesting_method: string
  farm_name: string
  farmer_name: string
  farmer_id?: string
  processing_facility: string
  processing_date: string
  expiry_date: string
  weight: number
  price: number
  quality_grade: string
  organic_cert: string
  // Extended authenticity fields (optional)
  farm_latitude?: number
  farm_longitude?: number
  elevation_m?: number
  soil_type?: string
  microclimate?: string
  land_parcel_id?: string
  geo_json?: any
}

// Frontend form interface that matches the UI
export interface ProductFormData {
  productName: string
  productType: string
  farmLocation: string
  harvestDate: string
  harvestingMethod: string
  farmName: string
  farmerName: string
  farmerId?: string
  processingFacility: string
  processingDate: string
  expiryDate: string
  weight: number
  price: number
  qualityGrade: string
  organicCert: string
  // New authenticity land detail fields
  farmLatitude?: string // capture as string then parse
  farmLongitude?: string
  elevationM?: string
  soilType?: string
  microclimate?: string
  landParcelId?: string
  geoJson?: string
  // Advanced quality & testing
  moistureContent?: string
  phLevel?: string
  nutritionalData?: string // JSON string
  pesticideTestResult?: string
  pesticideTestDate?: string
  heavyMetalsTest?: string
  labTestReportUrl?: string
  microbialTest?: string
  // Storage & logistics
  storageConditions?: string
  packagingType?: string
  packagingDate?: string
  shelfLifeDays?: string
  storageTemperature?: string
  coldChainRequired?: boolean
  // Traceability
  traceabilityCode?: string
  foodSafetyCert?: string
  exportLicense?: string
  fssaiLicense?: string
  // Sustainability
  sustainabilityScore?: string
  carbonFootprintKg?: string
  waterUsageLiters?: string
  biodiversityImpactScore?: string
  renewableEnergyUsed?: string
  wasteRecycledPct?: string
  // Social impact
  fairTradeCertified?: boolean
  fairPricePremiumPct?: string
  workersEmployed?: string
  womenWorkersPct?: string
  socialImpactScore?: string
  communityInvestmentInr?: string
}

// Farmer profile & reviews (frontend interfaces)
export interface FarmerProfilePublic {
  farmer_id: string
  full_name: string
  bio?: string
  years_experience?: number
  certifications?: string[]
  farm_latitude?: number
  farm_longitude?: number
  elevation_m?: number
  average_rating?: number
  total_reviews?: number
  land_coordinates?: any
}

export interface FarmerReviewCreate {
  farmer_id: string
  product_batch_id?: string
  rating: number
  title?: string
  review_text: string
}

export interface FarmerReview extends FarmerReviewCreate {
  id: number
  reviewer_role?: string
  created_at: string
}

export interface BlockchainTransaction {
  transaction_hash: string
  block_number: number
  batch_id: string
  transaction_type: string
  gas_used: number
  timestamp: string
  explorer_url: string
}

export interface SystemStats {
  total_products: number
  total_blockchain_transactions: number
  recent_products: number
  blockchain_network: string
  system_status: string
}

// Yield entry recorded by farmers (frontend representation)
export interface YieldEntry {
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

export interface BlogPost {
  id: string
  farmer_id: string
  title?: string
  content?: string
  is_public?: boolean
  crop_name?: string
  crop_variety?: string
  seed_type?: string
  is_organic?: boolean
  yield_amount_kg?: number
  yield_month?: string
  harvest_date?: string
  harvest_method?: string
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
  fertilizer_type?: string
  pest_control_method?: string
  practices?: string[]
  certifications?: string[]
  buyer_name?: string
  sale_price_inr?: number
  sale_price_unit?: string
  sale_quantity_kg?: number
  sale_date?: string
  destination_market?: string
  photos_urls?: string[]
  tags?: string[]
  cover_image_url?: string
  land_details?: {
    soil_depth_cm?: number
    slope?: string
    drainage?: string
    soil_ph?: number
    soil_moisture_pct?: number
  }
  irrigation_events?: Array<{
    date?: string
    method?: string
    volume_liters?: number
    notes?: string
  }>
  processing_steps?: Array<{
    step?: string
    date?: string
    details?: string
    duration_hours?: number
  }>
  created_at: string
  updated_at?: string
}

// API Functions
export const productAPI = {
  // Transform frontend form data to backend format
  transformFormData: (formData: ProductFormData): ProductCreate => {
    const geoJsonParsed = (() => {
      if (!formData.geoJson) return undefined
      try { return JSON.parse(formData.geoJson) } catch { return formData.geoJson }
    })()
    const nutritionalParsed = (() => {
      if (!formData.nutritionalData) return undefined
      try { return JSON.parse(formData.nutritionalData) } catch { return formData.nutritionalData }
    })()
    return {
      product_name: formData.productName,
      product_type: formData.productType,
      harvest_location: formData.farmLocation,
      harvest_date: formData.harvestDate,
      harvesting_method: formData.harvestingMethod,
      farm_name: formData.farmName,
      farmer_name: formData.farmerName,
      farmer_id: formData.farmerId,
      processing_facility: formData.processingFacility,
      processing_date: formData.processingDate,
      expiry_date: formData.expiryDate,
      weight: formData.weight,
      price: formData.price,
      quality_grade: formData.qualityGrade,
      organic_cert: formData.organicCert,
      farm_latitude: formData.farmLatitude ? parseFloat(formData.farmLatitude) : undefined,
      farm_longitude: formData.farmLongitude ? parseFloat(formData.farmLongitude) : undefined,
      elevation_m: formData.elevationM ? parseInt(formData.elevationM) : undefined,
      soil_type: formData.soilType,
      microclimate: formData.microclimate,
      land_parcel_id: formData.landParcelId,
      geo_json: geoJsonParsed,
      // Advanced fields (optional)
      moisture_content: formData.moistureContent ? parseFloat(formData.moistureContent) : undefined,
      ph_level: formData.phLevel ? parseFloat(formData.phLevel) : undefined,
      nutritional_data: nutritionalParsed,
      pesticide_test_result: formData.pesticideTestResult,
      heavy_metals_test: formData.heavyMetalsTest,
      lab_test_report_url: formData.labTestReportUrl,
      storage_conditions: formData.storageConditions,
      packaging_type: formData.packagingType,
      shelf_life_days: formData.shelfLifeDays ? parseInt(formData.shelfLifeDays) : undefined,
      cold_chain_required: formData.coldChainRequired,
      traceability_code: formData.traceabilityCode,
      food_safety_cert: formData.foodSafetyCert,
      sustainability_score: formData.sustainabilityScore ? parseFloat(formData.sustainabilityScore) : undefined,
      carbon_footprint_kg: formData.carbonFootprintKg ? parseFloat(formData.carbonFootprintKg) : undefined,
      water_usage_liters: formData.waterUsageLiters ? parseFloat(formData.waterUsageLiters) : undefined,
      fair_trade_certified: formData.fairTradeCertified,
      workers_employed: formData.workersEmployed ? parseInt(formData.workersEmployed) : undefined,
      social_impact_score: formData.socialImpactScore ? parseFloat(formData.socialImpactScore) : undefined,
    } as any
  },

  // Create new product from form data
  createFromForm: async (formData: ProductFormData): Promise<Product> => {
    const backendData = productAPI.transformFormData(formData)
    const response = await api.post('/api/products', backendData)
    return response.data
  },

  // Create new product
  create: async (productData: ProductCreate): Promise<Product> => {
    const response = await api.post('/api/products', productData)
    return response.data
  },

  // Get all products
  getAll: async (): Promise<Product[]> => {
    const response = await api.get('/api/products')
    return response.data
  },

  // Get product by batch ID
  getByBatchId: async (batchId: string): Promise<Product> => {
    const response = await api.get(`/api/products/${batchId}`)
    return response.data
  },

  // Verify product (for verification page)
  verify: async (batchId: string): Promise<any> => {
    const response = await api.get(`/verify/${batchId}`)
    return response.data
  },
}

export const blockchainAPI = {
  // Get blockchain transaction
  getTransaction: async (batchId: string): Promise<BlockchainTransaction> => {
    const response = await api.get(`/api/blockchain/${batchId}`)
    return response.data
  },
}

export const qrAPI = {
  // Get QR code URL
  getQRCodeUrl: (batchId: string): string => {
    return `${API_BASE_URL}/api/qr/${batchId}/image`
  },

  // Get QR code metadata
  getQRMetadata: async (batchId: string): Promise<any> => {
    const response = await api.get(`/api/qr/${batchId}`)
    return response.data
  },

  // Download QR code
  downloadQRCode: async (batchId: string): Promise<Blob> => {
    const response = await api.get(`/api/qr/${batchId}/image`, {
      responseType: 'blob',
    })
    return response.data
  },
}

export const systemAPI = {
  // Get system statistics
  getStats: async (): Promise<SystemStats> => {
    const response = await api.get('/api/stats')
    return response.data
  },

  // Health check
  healthCheck: async (): Promise<{ status: string; service: string }> => {
    const response = await api.get('/health')
    return response.data
  },
}

// Farmer profile & review APIs (placeholders - backend must implement endpoints)
export const farmerAPI = {
  getProfile: async (farmerId: string): Promise<FarmerProfilePublic> => {
    const response = await api.get(`/api/farmers/${farmerId}`)
    return response.data
  },
  getReviews: async (farmerId: string): Promise<FarmerReview[]> => {
    const response = await api.get(`/api/farmers/${farmerId}/reviews`)
    return response.data
  },
  getHistory: async (farmerId: string): Promise<any | null> => {
    try {
      const response = await api.get(`/api/farmers/${farmerId}/history`)
      return response.data?.history || null
    } catch {
      try {
        const raw = localStorage.getItem(`farmer_history:${farmerId}`)
        return raw ? JSON.parse(raw) : null
      } catch { return null }
    }
  },
  upsertHistory: async (farmerId: string, history: any): Promise<any> => {
    try {
      const response = await api.put(`/api/farmers/${farmerId}/history`, history)
      return response.data.history
    } catch (e) {
      // Fallback: persist locally
      try { localStorage.setItem(`farmer_history:${farmerId}`, JSON.stringify(history)) } catch {}
      return history
    }
  },
  appendTimelineEvent: async (farmerId: string, event: {date: string; event: string; details?: string}): Promise<any> => {
    try {
      const response = await api.post(`/api/farmers/${farmerId}/history/timeline`, event)
      return response.data.history
    } catch {
      // Local fallback
      try {
        const key = `farmer_history:${farmerId}`
        const raw = localStorage.getItem(key)
        const obj = raw ? JSON.parse(raw) : { timeline: [] }
        obj.timeline = obj.timeline || []
        obj.timeline.push(event)
        localStorage.setItem(key, JSON.stringify(obj))
        return obj
      } catch { return null }
    }
  },
  // Get yields for a farmer. Falls back to localStorage if backend not available.
  getYields: async (farmerId: string): Promise<YieldEntry[]> => {
    try {
      const response = await api.get(`/api/farmers/${farmerId}/yields`)
      return response.data
    } catch (err) {
      // localStorage fallback
      try {
        const raw = localStorage.getItem(`farmer_yields:${farmerId}`)
        return raw ? JSON.parse(raw) : []
      } catch { return [] }
    }
  },
  // Create a yield entry (tries backend then falls back to localStorage)
  createYield: async (entry: YieldEntry): Promise<YieldEntry> => {
    try {
      const response = await api.post(`/api/farmers/${entry.farmer_id}/yields`, entry)
      return response.data
    } catch (err) {
      try {
        const key = `farmer_yields:${entry.farmer_id}`
        const prev = localStorage.getItem(key)
        const list = prev ? JSON.parse(prev) : []
        list.unshift(entry)
        localStorage.setItem(key, JSON.stringify(list))
      } catch {}
      return entry
    }
  },
  // Update a yield entry
  updateYield: async (farmerId: string, yieldId: string, updates: Partial<YieldEntry>): Promise<YieldEntry> => {
    try {
      const response = await api.put(`/api/farmers/${farmerId}/yields/${yieldId}`, updates)
      return response.data
    } catch (err) {
      // localStorage fallback
      try {
        const key = `farmer_yields:${farmerId}`
        const raw = localStorage.getItem(key)
        const list: YieldEntry[] = raw ? JSON.parse(raw) : []
        const idx = list.findIndex(y => y.id === yieldId)
        if (idx !== -1) {
          list[idx] = { ...list[idx], ...updates, updated_at: new Date().toISOString() }
          localStorage.setItem(key, JSON.stringify(list))
          return list[idx]
        }
      } catch {}
      throw new Error('Could not update yield')
    }
  },
  // Delete a yield entry
  deleteYield: async (farmerId: string, yieldId: string): Promise<void> => {
    try {
      await api.delete(`/api/farmers/${farmerId}/yields/${yieldId}`)
    } catch (err) {
      // localStorage fallback
      try {
        const key = `farmer_yields:${farmerId}`
        const raw = localStorage.getItem(key)
        const list: YieldEntry[] = raw ? JSON.parse(raw) : []
        const filtered = list.filter(y => y.id !== yieldId)
        localStorage.setItem(key, JSON.stringify(filtered))
      } catch {}
    }
  }
}

// Farmer Data API (aliases Blog API with data-first endpoints and graceful fallback)
export type FarmerData = BlogPost

export const farmerDataAPI = {
  listByFarmer: async (farmerId: string, publicOnly = false): Promise<FarmerData[]> => {
    try {
      const res = await api.get(`/api/farmers/${farmerId}/data`, { params: { public_only: publicOnly } })
      return res.data
    } catch (e1) {
      try {
        const response = await api.get(`/api/farmers/${farmerId}/blog`, { params: { public_only: publicOnly } })
        return response.data
      } catch (e2) {
        // Local fallback
        try {
          localStorage.setItem('fd_offline', '1')
        } catch {}
        try {
          const raw = localStorage.getItem(`farmer_data:${farmerId}`)
          return raw ? JSON.parse(raw) : []
        } catch {
          return []
        }
      }
    }
  },
  getById: async (farmerId: string, recordId: string): Promise<FarmerData> => {
    try {
      const res = await api.get(`/api/farmers/${farmerId}/data/${recordId}`)
      return res.data
    } catch (e1) {
      try {
        const response = await api.get(`/api/farmers/${farmerId}/blog/${recordId}`)
        return response.data
      } catch (e2) {
        try {
          localStorage.setItem('fd_offline', '1')
        } catch {}
        const raw = localStorage.getItem(`farmer_data:${farmerId}`)
        const list: FarmerData[] = raw ? JSON.parse(raw) : []
        const found = list.find(r => r.id === recordId)
        if (!found) throw new Error('Record not found')
        return found
      }
    }
  },
  create: async (farmerId: string, data: Partial<FarmerData>): Promise<FarmerData> => {
    const withOwner = { ...data, farmer_id: farmerId }
    try {
      const res = await api.post(`/api/farmers/${farmerId}/data`, withOwner)
      return res.data
    } catch (e1) {
      try {
        const response = await api.post(`/api/farmers/${farmerId}/blog`, withOwner)
        return response.data
      } catch (e2) {
        // Local fallback
        try { localStorage.setItem('fd_offline', '1') } catch {}
        const key = `farmer_data:${farmerId}`
        const raw = localStorage.getItem(key)
        const list: FarmerData[] = raw ? JSON.parse(raw) : []
        const now = new Date().toISOString()
        const id = (Date.now().toString(36) + Math.random().toString(36).slice(2))
        const record: FarmerData = {
          id,
          title: withOwner.title || '',
          content: withOwner.content || '',
          ...withOwner,
          farmer_id: farmerId,
          created_at: now,
          updated_at: now,
        } as any
        list.unshift(record)
        localStorage.setItem(key, JSON.stringify(list))
        return record
      }
    }
  },
  update: async (farmerId: string, recordId: string, updates: Partial<FarmerData>): Promise<FarmerData> => {
    try {
      const res = await api.put(`/api/farmers/${farmerId}/data/${recordId}`, updates)
      return res.data
    } catch (e1) {
      try {
        const response = await api.put(`/api/farmers/${farmerId}/blog/${recordId}`, updates)
        return response.data
      } catch (e2) {
        try { localStorage.setItem('fd_offline', '1') } catch {}
        const key = `farmer_data:${farmerId}`
        const raw = localStorage.getItem(key)
        const list: FarmerData[] = raw ? JSON.parse(raw) : []
        const idx = list.findIndex(r => r.id === recordId)
        if (idx === -1) throw new Error('Record not found')
        const now = new Date().toISOString()
        list[idx] = { ...list[idx], ...updates, updated_at: now } as any
        localStorage.setItem(key, JSON.stringify(list))
        return list[idx]
      }
    }
  },
  remove: async (farmerId: string, recordId: string): Promise<void> => {
    try {
      await api.delete(`/api/farmers/${farmerId}/data/${recordId}`)
    } catch (e1) {
      try {
        await api.delete(`/api/farmers/${farmerId}/blog/${recordId}`)
      } catch (e2) {
        try { localStorage.setItem('fd_offline', '1') } catch {}
        const key = `farmer_data:${farmerId}`
        const raw = localStorage.getItem(key)
        const list: FarmerData[] = raw ? JSON.parse(raw) : []
        const filtered = list.filter(r => r.id !== recordId)
        localStorage.setItem(key, JSON.stringify(filtered))
      }
    }
  },
  listPublic: async (limit = 50): Promise<FarmerData[]> => {
    try {
      const res = await api.get('/api/farmer-data/public', { params: { limit } })
      return res.data
    } catch (e1) {
      try {
        const response = await api.get('/api/blog/public', { params: { limit } })
        return response.data
      } catch (e2) {
        // Aggregate from localStorage
        try { localStorage.setItem('fd_offline', '1') } catch {}
        const out: FarmerData[] = []
        try {
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i)!
            if (k && k.startsWith('farmer_data:')) {
              const list: FarmerData[] = JSON.parse(localStorage.getItem(k) || '[]')
              out.push(...list.filter(x => x.is_public))
            }
          }
        } catch {}
        return out.slice(0, limit)
      }
    }
  },
  uploadMedia: async (farmerId: string, recordId: string, file: File): Promise<{url: string}> => {
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await api.post(`/api/farmers/${farmerId}/data/${recordId}/media`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
      return res.data
    } catch {
      const response = await api.post(`/api/farmers/${farmerId}/blog/${recordId}/media`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
      return response.data
    }
  },
  aiParse: async (text: string): Promise<{data: Partial<FarmerData>}> => {
    try {
      const res = await api.post('/api/ai/farmer-data/parse', { text })
      return res.data
    } catch {
      const response = await api.post('/api/ai/blog/parse', { text })
      return response.data
    }
  },
}

export const blogAPI = {
  listByFarmer: async (farmerId: string, publicOnly = false): Promise<BlogPost[]> => {
    const response = await api.get(`/api/farmers/${farmerId}/blog`, { params: { public_only: publicOnly } })
    return response.data
  },
  getById: async (farmerId: string, postId: string): Promise<BlogPost> => {
    const response = await api.get(`/api/farmers/${farmerId}/blog/${postId}`)
    return response.data
  },
  create: async (farmerId: string, post: Partial<BlogPost>): Promise<BlogPost> => {
    const response = await api.post(`/api/farmers/${farmerId}/blog`, post)
    return response.data
  },
  update: async (farmerId: string, postId: string, updates: Partial<BlogPost>): Promise<BlogPost> => {
    const response = await api.put(`/api/farmers/${farmerId}/blog/${postId}`, updates)
    return response.data
  },
  remove: async (farmerId: string, postId: string): Promise<void> => {
    await api.delete(`/api/farmers/${farmerId}/blog/${postId}`)
  },
  listPublic: async (limit = 50): Promise<BlogPost[]> => {
    const response = await api.get('/api/blog/public', { params: { limit } })
    return response.data
  },
  uploadMedia: async (farmerId: string, postId: string, file: File): Promise<{url: string}> => {
    const form = new FormData()
    form.append('file', file)
    const response = await api.post(`/api/farmers/${farmerId}/blog/${postId}/media`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },
  aiParse: async (text: string): Promise<{data: Partial<BlogPost>}> => {
    const response = await api.post('/api/ai/blog/parse', { text })
    return response.data
  },
}

export const reviewAPI = {
  create: async (data: FarmerReviewCreate): Promise<FarmerReview> => {
    const response = await api.post('/api/reviews', data)
    return response.data
  },
}

export default api
