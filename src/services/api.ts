/**
 * 🏔️ KOLLIHILLS - Main API Service
 * Direct browser API (no Python server needed)
 * Combines Supabase, VeChain, and all backend functionality
 */

import { 
  productService, 
  blockchainTransactionService, 
  qrCodeService, 
  blogPostService, 
  farmerHistoryService,
  blogMediaService,
  statsService,
  healthService,
  supabase
} from './supabase'
import { vechainService } from './vechain'
import { authService } from './auth'
import QRCode from 'qrcode'

// Re-export auth service
export { authService }

// Types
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
  weight: number | string
  price: number | string
  qualityGrade: string
  organicCert: string
  farmLatitude?: string
  farmLongitude?: string
  elevationM?: string
  soilType?: string
  microclimate?: string
  landParcelId?: string
  geoJson?: string
}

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
  qr_content?: string
  qr_signature?: string
  qr_generated_at?: string
}

export interface SystemStats {
  total_products: number
  total_blockchain_transactions: number
  recent_products: number
  blockchain_network: string
  system_status: string
  database: string
  storage: string
}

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
}

export interface FarmerReview {
  id: string
  farmer_id: string
  product_batch_id?: string
  rating: number
  title?: string
  review_text: string
  reviewer_role?: string
  created_at: string
}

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
  cover_image_url?: string
  crop_name?: string
  yield_amount_kg?: number
  yield_month?: string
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
  photos_urls?: string[]
  tags?: string[]
  created_at: string
  updated_at?: string
}

// ============================================
// QR CODE GENERATION
// ============================================

/**
 * Generate SHA-256 hash
 */
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message)
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Generate QR code with product data
 */
async function generateQRCode(batchId: string, productData: {
  blockchain_hash?: string
  vechain_block_id?: string
  product_name?: string
  product_type?: string
}): Promise<{ qr_content: string; qr_signature: string; qr_data_url: string }> {
  // Create permanent signature
  const signatureData = `${batchId}${productData.blockchain_hash || ''}${productData.vechain_block_id || ''}`
  const permanentSignature = (await sha256(signatureData)).substring(0, 16)

  // Create verification URL
  const verificationUrl = `${window.location.origin}/verify?batch=${batchId}&hash=${productData.blockchain_hash || ''}&sig=${permanentSignature}`

  // Generate QR code as data URL
  const qrDataUrl = await QRCode.toDataURL(verificationUrl, {
    width: 300,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff'
    }
  })

  return {
    qr_content: verificationUrl,
    qr_signature: permanentSignature,
    qr_data_url: qrDataUrl
  }
}

/**
 * Generate batch ID
 */
function generateBatchId(): string {
  const date = new Date()
  const dateStr = date.toISOString().split('T')[0].replace(/-/g, '')
  const uuid = crypto.randomUUID().split('-')[0].toUpperCase()
  return `KOLLIHILLS-${dateStr}-${uuid}`
}

// ============================================
// PRODUCT API
// ============================================

export const productAPI = {
  /**
   * Transform frontend form data to backend format
   */
  transformFormData(formData: ProductFormData) {
    let geoJsonParsed: any = undefined
    if (formData.geoJson) {
      try { geoJsonParsed = JSON.parse(formData.geoJson) } catch { geoJsonParsed = formData.geoJson }
    }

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
      weight: typeof formData.weight === 'string' ? (formData.weight === '' ? 0 : parseFloat(formData.weight)) : formData.weight,
      price: typeof formData.price === 'string' ? (formData.price === '' ? 0 : parseFloat(formData.price)) : formData.price,
      quality_grade: formData.qualityGrade,
      organic_cert: formData.organicCert,
      farm_latitude: formData.farmLatitude ? parseFloat(formData.farmLatitude) : undefined,
      farm_longitude: formData.farmLongitude ? parseFloat(formData.farmLongitude) : undefined,
      elevation_m: formData.elevationM ? parseInt(formData.elevationM) : undefined,
      soil_type: formData.soilType,
      microclimate: formData.microclimate,
      land_parcel_id: formData.landParcelId,
      geo_json: geoJsonParsed
    }
  },

  /**
   * Create new product with blockchain registration
   */
  async createFromForm(formData: ProductFormData): Promise<Product> {
    const backendData = this.transformFormData(formData)
    return this.create(backendData)
  },

  /**
   * Create new product
   */
  async create(productData: any): Promise<Product> {
    // Generate batch ID
    const batchId = generateBatchId()

    // Register on blockchain
    const blockchainResult = await vechainService.registerProduct({
      batch_id: batchId,
      product_name: productData.product_name,
      manufacturing_date: productData.harvest_date,
      expiry_date: productData.expiry_date,
      company_name: 'KOLLIHILLS'
    })

    // Generate QR code
    const qrResult = await generateQRCode(batchId, {
      blockchain_hash: blockchainResult.blockchain_hash,
      vechain_block_id: blockchainResult.vechain_block_id,
      product_name: productData.product_name,
      product_type: productData.product_type
    })

    // Upload QR code image to Supabase Storage
    let qrStorageUrl = ''
    try {
      // Convert data URL to Blob
      const response = await fetch(qrResult.qr_data_url)
      const blob = await response.blob()
      qrStorageUrl = await qrCodeService.upload(batchId, blob)
      console.log('✅ QR code uploaded to storage:', qrStorageUrl)
    } catch (err) {
      console.warn('⚠️ QR code upload failed, using data URL:', err)
      qrStorageUrl = qrResult.qr_data_url // Fallback to data URL
    }

    // Prepare product data for database
    const dbProductData = {
      batch_id: batchId,
      ...productData,
      blockchain_hash: blockchainResult.blockchain_hash,
      block_number: blockchainResult.block_number,
      vechain_block_id: blockchainResult.vechain_block_id,
      gas_used: blockchainResult.gas_used,
      qr_code_url: qrStorageUrl || `/verify?batch=${batchId}`,
      qr_content: qrResult.qr_content,
      qr_signature: qrResult.qr_signature,
      qr_generated_at: new Date().toISOString()
    }

    // Save to Supabase
    const createdProduct = await productService.create(dbProductData)

    // Save QR metadata to qr_codes table
    try {
      await qrCodeService.storeMetadata(batchId, {
        qr_content: qrResult.qr_content,
        qr_signature: qrResult.qr_signature,
        storage_url: qrStorageUrl
      })
      console.log('✅ QR metadata saved to database')
    } catch (err) {
      console.warn('⚠️ QR metadata save failed:', err)
    }

    // Save blockchain transaction
    await blockchainTransactionService.create({
      batch_id: batchId,
      transaction_hash: blockchainResult.blockchain_hash,
      vechain_block: blockchainResult.block_number,
      status: 'confirmed',
      gas_used: blockchainResult.gas_used,
      network: 'VeChain TestNet',
      explorer_url: blockchainResult.explorer_url
    })

    return createdProduct as Product
  },

  /**
   * Get all products
   */
  async getAll(): Promise<Product[]> {
    console.log('📦 Fetching all products from Supabase...')
    const products = await productService.getAll() as Product[]
    console.log('✅ Products fetched:', products?.length || 0)
    return products
  },

  /**
   * Get product by batch ID
   */
  async getByBatchId(batchId: string): Promise<Product | null> {
    return await productService.getByBatchId(batchId) as Product | null
  },

  /**
   * Verify product
   */
  async verify(batchId: string): Promise<any> {
    const product = await productService.getByBatchId(batchId)
    if (!product) {
      throw new Error('Product not found')
    }

    const blockchainVerification = await vechainService.verifyProduct(batchId)

    // Try to get QR code URL - fallback to product.qr_code_url if storage fails
    let qrImageUrl = product.qr_code_url || qrCodeService.getPublicUrl(batchId)
    
    // If qr_code_url looks like a data URL or full URL, use it
    if (product.qr_code_url && (
      product.qr_code_url.startsWith('data:') || 
      product.qr_code_url.startsWith('http')
    )) {
      qrImageUrl = product.qr_code_url
    }

    return {
      verification_status: 'verified',
      product: {
        batch_id: product.batch_id,
        product_name: product.product_name,
        product_type: product.product_type,
        harvest_location: product.harvest_location,
        harvest_date: product.harvest_date,
        farm_name: product.farm_name,
        farmer_name: product.farmer_name,
        quality_grade: product.quality_grade,
        organic_cert: product.organic_cert
      },
      blockchain: {
        transaction_hash: product.blockchain_hash,
        vechain_block_number: product.block_number,
        vechain_block_id: product.vechain_block_id,
        explorer_url: `https://explore-testnet.vechain.org/blocks/${product.vechain_block_id}`,
        network: 'VeChain TestNet',
        verified: blockchainVerification.verified
      },
      qr_code: {
        image_url: qrImageUrl,
        signature: product.qr_signature,
        generated_at: product.qr_generated_at
      }
    }
  }
}

// ============================================
// QR API
// ============================================

export const qrAPI = {
  /**
   * Get QR code URL
   */
  getQRCodeUrl(batchId: string): string {
    return qrCodeService.getPublicUrl(batchId)
  },

  /**
   * Get QR metadata
   */
  async getQRMetadata(batchId: string): Promise<any> {
    const product = await productService.getByBatchId(batchId)
    if (!product) {
      throw new Error('Product not found')
    }

    return {
      batch_id: batchId,
      verification_url: product.qr_content || `${window.location.origin}/verify?batch=${batchId}`,
      qr_code_url: `/verify?batch=${batchId}`,
      qr_image_url: qrCodeService.getPublicUrl(batchId),
      qr_content: {
        batch_id: batchId,
        product_name: product.product_name,
        product_type: product.product_type,
        blockchain_hash: product.blockchain_hash,
        block_number: product.block_number,
        vechain_block_id: product.vechain_block_id,
        signature: product.qr_signature
      },
      status: 'available',
      blockchain_verified: true
    }
  },

  /**
   * Download QR code as blob
   */
  async downloadQRCode(batchId: string): Promise<Blob> {
    const product = await productService.getByBatchId(batchId)
    if (!product) {
      throw new Error('Product not found')
    }

    const qrResult = await generateQRCode(batchId, {
      blockchain_hash: product.blockchain_hash,
      vechain_block_id: product.vechain_block_id,
      product_name: product.product_name,
      product_type: product.product_type
    })

    // Convert data URL to blob
    const response = await fetch(qrResult.qr_data_url)
    return await response.blob()
  }
}

// ============================================
// BLOCKCHAIN API
// ============================================

export const blockchainAPI = {
  /**
   * Get blockchain transaction for a product
   */
  async getTransaction(batchId: string) {
    const transactions = await blockchainTransactionService.getByBatchId(batchId)
    return transactions[0] || null
  },

  /**
   * Get blockchain network status
   */
  async getStatus() {
    return await vechainService.getNetworkStatus()
  },

  /**
   * Get wallet funding status
   */
  async getWalletStatus() {
    return await vechainService.checkWalletFunding()
  }
}

// ============================================
// SYSTEM API
// ============================================

export const systemAPI = {
  /**
   * Get system statistics
   */
  async getStats(): Promise<SystemStats> {
    return await statsService.getStats()
  },

  /**
   * Health check
   */
  async healthCheck() {
    const dbHealth = await healthService.check()
    const blockchainStatus = await vechainService.getNetworkStatus()

    return {
      status: dbHealth.status === 'healthy' ? 'healthy' : 'degraded',
      service: 'KOLLIHILLS Hill Products Blockchain Backend',
      version: '3.0.0-js',
      database: dbHealth,
      blockchain: {
        status: blockchainStatus.status,
        network: blockchainStatus.network,
        latest_block: blockchainStatus.latest_block
      },
      features: [
        'VeChain Integration',
        'Blockchain Storage',
        'Hill Products Tracking',
        'QR Generation',
        'Supabase Database',
        'Supabase Storage',
        'No Python Server Required'
      ]
    }
  }
}

// ============================================
// FARMER API
// ============================================

// In-memory store for farmer profiles (placeholder until Supabase tables are added)
const FARMER_PROFILES: Map<string, FarmerProfilePublic> = new Map()
const FARMER_REVIEWS: FarmerReview[] = []

export const farmerAPI = {
  /**
   * Get farmer profile
   */
  async getProfile(farmerId: string): Promise<FarmerProfilePublic> {
    // Try in-memory first
    let profile = FARMER_PROFILES.get(farmerId)
    if (profile) {
      const reviews = FARMER_REVIEWS.filter(r => r.farmer_id === farmerId)
      const avgRating = reviews.length > 0 
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
        : 0

      return {
        ...profile,
        average_rating: avgRating || undefined,
        total_reviews: reviews.length || undefined
      }
    }

    // Derive minimal profile
    const nameSlug = farmerId.split(':').pop() || farmerId
    const nameParts = nameSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

    profile = {
      farmer_id: farmerId,
      full_name: nameParts || 'Farmer',
      bio: 'Sustainable hillside producer practicing low-chemical, soil-friendly agriculture.',
      years_experience: 8,
      certifications: ['PGS Organic'],
      farm_latitude: 10.2833,
      farm_longitude: 78.2833,
      elevation_m: 1100
    }

    FARMER_PROFILES.set(farmerId, profile)
    return profile
  },

  /**
   * Get farmer reviews
   */
  async getReviews(farmerId: string): Promise<FarmerReview[]> {
    return FARMER_REVIEWS
      .filter(r => r.farmer_id === farmerId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  },

  /**
   * Get farmer history
   */
  async getHistory(farmerId: string): Promise<any | null> {
    try {
      const history = await farmerHistoryService.get(farmerId)
      return history
    } catch {
      const raw = localStorage.getItem(`farmer_history:${farmerId}`)
      return raw ? JSON.parse(raw) : null
    }
  },

  /**
   * Upsert farmer history
   */
  async upsertHistory(farmerId: string, history: any): Promise<any> {
    try {
      return await farmerHistoryService.upsert(farmerId, history)
    } catch {
      localStorage.setItem(`farmer_history:${farmerId}`, JSON.stringify(history))
      return history
    }
  },

  /**
   * Append timeline event
   */
  async appendTimelineEvent(farmerId: string, event: { date: string; event: string; details?: string }): Promise<any> {
    try {
      return await farmerHistoryService.appendTimelineEvent(farmerId, event)
    } catch {
      const key = `farmer_history:${farmerId}`
      const raw = localStorage.getItem(key)
      const obj = raw ? JSON.parse(raw) : { timeline: [] }
      obj.timeline = obj.timeline || []
      obj.timeline.push(event)
      localStorage.setItem(key, JSON.stringify(obj))
      return obj
    }
  },

  /**
   * Get yields for a farmer
   */
  async getYields(farmerId: string): Promise<YieldEntry[]> {
    try {
      const { data, error } = await supabase
        .from('farmer_yields')
        .select('*')
        .eq('farmer_id', farmerId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch {
      const raw = localStorage.getItem(`farmer_yields:${farmerId}`)
      return raw ? JSON.parse(raw) : []
    }
  },

  /**
   * Create yield entry
   */
  async createYield(entry: YieldEntry): Promise<YieldEntry> {
    try {
      const { data, error } = await supabase
        .from('farmer_yields')
        .insert(entry)
        .select()
        .single()

      if (error) throw error
      return data
    } catch {
      const key = `farmer_yields:${entry.farmer_id}`
      const raw = localStorage.getItem(key)
      const list = raw ? JSON.parse(raw) : []
      list.unshift(entry)
      localStorage.setItem(key, JSON.stringify(list))
      return entry
    }
  },

  /**
   * Update yield entry
   */
  async updateYield(farmerId: string, yieldId: string, updates: Partial<YieldEntry>): Promise<YieldEntry> {
    try {
      const { data, error } = await supabase
        .from('farmer_yields')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', yieldId)
        .eq('farmer_id', farmerId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch {
      const key = `farmer_yields:${farmerId}`
      const raw = localStorage.getItem(key)
      const list: YieldEntry[] = raw ? JSON.parse(raw) : []
      const idx = list.findIndex(y => y.id === yieldId)
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...updates, updated_at: new Date().toISOString() }
        localStorage.setItem(key, JSON.stringify(list))
        return list[idx]
      }
      throw new Error('Could not update yield')
    }
  },

  /**
   * Delete yield entry
   */
  async deleteYield(farmerId: string, yieldId: string): Promise<void> {
    try {
      await supabase
        .from('farmer_yields')
        .delete()
        .eq('id', yieldId)
        .eq('farmer_id', farmerId)
    } catch {
      const key = `farmer_yields:${farmerId}`
      const raw = localStorage.getItem(key)
      const list: YieldEntry[] = raw ? JSON.parse(raw) : []
      const filtered = list.filter(y => y.id !== yieldId)
      localStorage.setItem(key, JSON.stringify(filtered))
    }
  }
}

// ============================================
// BLOG API
// ============================================

export const blogAPI = {
  /**
   * List posts by farmer
   */
  async listByFarmer(farmerId: string, publicOnly: boolean = false): Promise<BlogPost[]> {
    return await blogPostService.getByFarmer(farmerId, publicOnly) as BlogPost[]
  },

  /**
   * Get post by ID
   */
  async getById(farmerId: string, postId: string): Promise<BlogPost> {
    const { data, error } = await supabase
      .from('farmer_blog_posts')
      .select('*')
      .eq('id', postId)
      .eq('farmer_id', farmerId)
      .single()

    if (error) throw new Error(`Post not found: ${error.message}`)
    return data
  },

  /**
   * Create post
   */
  async create(farmerId: string, post: Partial<BlogPost>): Promise<BlogPost> {
    return await blogPostService.create({ ...post, farmer_id: farmerId } as any) as BlogPost
  },

  /**
   * Update post
   */
  async update(farmerId: string, postId: string, updates: Partial<BlogPost>): Promise<BlogPost> {
    return await blogPostService.update(farmerId, postId, updates) as BlogPost
  },

  /**
   * Delete post
   */
  async remove(farmerId: string, postId: string): Promise<void> {
    await blogPostService.delete(farmerId, postId)
  },

  /**
   * List public posts
   */
  async listPublic(limit: number = 50): Promise<BlogPost[]> {
    return await blogPostService.getPublic(limit) as BlogPost[]
  },

  /**
   * Upload media
   */
  async uploadMedia(farmerId: string, _postId: string, file: File): Promise<{ url: string }> {
    const url = await blogMediaService.upload(farmerId, file)
    return { url }
  }
}

// ============================================
// REVIEW API
// ============================================

export const reviewAPI = {
  /**
   * Create review
   */
  async create(data: {
    farmer_id: string
    product_batch_id?: string
    rating: number
    title?: string
    review_text: string
  }): Promise<FarmerReview> {
    const newReview: FarmerReview = {
      ...data,
      id: crypto.randomUUID(),
      reviewer_role: 'consumer',
      created_at: new Date().toISOString()
    }

    FARMER_REVIEWS.push(newReview)
    return newReview
  }
}

// ============================================
// FARMER DATA API (aliases Blog API)
// ============================================

export type FarmerData = BlogPost

export const farmerDataAPI = {
  listByFarmer: blogAPI.listByFarmer,
  getById: blogAPI.getById,
  create: blogAPI.create,
  update: blogAPI.update,
  remove: blogAPI.remove,
  listPublic: blogAPI.listPublic,
  uploadMedia: blogAPI.uploadMedia
}

// Default export
export default {
  productAPI,
  qrAPI,
  blockchainAPI,
  systemAPI,
  farmerAPI,
  blogAPI,
  reviewAPI,
  farmerDataAPI,
  authService
}
