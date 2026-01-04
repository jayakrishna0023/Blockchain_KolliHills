/**
 * 🏔️ KOLLIHILLS - Supabase Service
 * Direct browser connection to Supabase (no Python server needed)
 * Handles database operations and file storage
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Supabase configuration - loaded from environment variables
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://anpizcfnqdkxulzxdaid.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFucGl6Y2ZucWRreHVsenhkYWlkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1ODgzODYsImV4cCI6MjA3NTE2NDM4Nn0.pHpbrbeiKigpZzqnRRf_D5P1uSRlvCDf4LgoP69ZMLg'

// Create Supabase client
export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Storage bucket names
const QR_BUCKET = 'qr-codes'
const BLOG_MEDIA_BUCKET = 'farmer-blog-media'

// Types
export interface Product {
  id?: number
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
  blockchain_hash?: string
  block_number?: number
  vechain_block_id?: string
  gas_used?: number
  qr_code_url?: string
  qr_content?: string
  qr_signature?: string
  qr_generated_at?: string
  created_at?: string
}

export interface User {
  id: string
  email: string
  password_hash: string
  full_name: string
  role: 'consumer' | 'farmer' | 'admin' | 'distributor'
  phone?: string
  location?: string
  profile_image_url?: string
  is_verified: boolean
  is_active: boolean
  last_login?: string
  created_at?: string
}

export interface UserSession {
  id?: string
  user_id: string
  token: string
  expires_at: string
  ip_address?: string
  created_at?: string
}

export interface FarmerProfile {
  id?: string
  user_id: string
  farm_name: string
  farm_location: string
  tribal_community?: string
  farm_size_acres?: number
  organic_certified: boolean
  specialization?: string[]
  created_at?: string
}

export interface BlockchainTransaction {
  id?: number
  batch_id: string
  transaction_hash: string
  vechain_block: number
  status: string
  gas_used: number
  network: string
  explorer_url?: string
  created_at?: string
}

export interface BlogPost {
  id?: string
  farmer_id: string
  title?: string
  content?: string
  is_public?: boolean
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
  created_at?: string
  updated_at?: string
}

export interface FarmerHistory {
  farmer_id: string
  biography?: string
  region?: string
  since?: number
  land?: Record<string, any>
  previous_yields?: any[]
  inputs_used?: any[]
  weather_logs?: any[]
  timeline?: any[]
  updated_at?: string
}

// ============================================
// PRODUCT OPERATIONS
// ============================================

export const productService = {
  // Create a new product
  async create(product: Omit<Product, 'id' | 'created_at'>): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single()

    if (error) throw new Error(`Failed to create product: ${error.message}`)
    return data
  },

  // Get product by batch ID
  async getByBatchId(batchId: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('batch_id', batchId)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get product: ${error.message}`)
    }
    return data
  },

  // Get all products with pagination
  async getAll(limit: number = 100, offset: number = 0): Promise<Product[]> {
    console.log('🔍 Supabase: Querying products table...')
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('❌ Supabase products query error:', error.message, error.code)
      throw new Error(`Failed to get products: ${error.message}`)
    }
    console.log('✅ Supabase: Products retrieved:', data?.length || 0)
    return data || []
  },

  // Update product
  async update(batchId: string, updates: Partial<Product>): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('batch_id', batchId)
      .select()
      .single()

    if (error) throw new Error(`Failed to update product: ${error.message}`)
    return data
  },

  // Get product by VeChain block ID
  async getByVeChainBlock(blockId: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('vechain_block_id', blockId)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Failed to get product: ${error.message}`)
    }
    return data
  },

  // Get product count
  async getCount(): Promise<number> {
    const { count, error } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })

    if (error) throw new Error(`Failed to get product count: ${error.message}`)
    return count || 0
  },

  // Get recent products count (last 7 days)
  async getRecentCount(): Promise<number> {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const { count, error } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', sevenDaysAgo.toISOString())

    if (error) throw new Error(`Failed to get recent product count: ${error.message}`)
    return count || 0
  }
}

// ============================================
// BLOCKCHAIN TRANSACTION OPERATIONS
// ============================================

export const blockchainTransactionService = {
  // Create blockchain transaction record
  async create(tx: Omit<BlockchainTransaction, 'id' | 'created_at'>): Promise<BlockchainTransaction> {
    const { data, error } = await supabase
      .from('blockchain_transactions')
      .insert(tx)
      .select()
      .single()

    if (error) throw new Error(`Failed to create blockchain transaction: ${error.message}`)
    return data
  },

  // Get transactions for a batch
  async getByBatchId(batchId: string): Promise<BlockchainTransaction[]> {
    const { data, error } = await supabase
      .from('blockchain_transactions')
      .select('*')
      .eq('batch_id', batchId)

    if (error) throw new Error(`Failed to get transactions: ${error.message}`)
    return data || []
  },

  // Get transaction count
  async getCount(): Promise<number> {
    const { count, error } = await supabase
      .from('blockchain_transactions')
      .select('*', { count: 'exact', head: true })

    if (error) throw new Error(`Failed to get transaction count: ${error.message}`)
    return count || 0
  }
}

// ============================================
// QR CODE STORAGE OPERATIONS
// ============================================

export const qrCodeService = {
  // Upload QR code image
  async upload(batchId: string, imageBlob: Blob): Promise<string> {
    const filePath = `qr-codes/${batchId}.png`
    
    const { error } = await supabase.storage
      .from(QR_BUCKET)
      .upload(filePath, imageBlob, {
        contentType: 'image/png',
        upsert: true
      })

    if (error && !error.message.includes('already exists')) {
      throw new Error(`Failed to upload QR code: ${error.message}`)
    }

    return this.getPublicUrl(batchId)
  },

  // Get public URL for QR code
  getPublicUrl(batchId: string): string {
    const { data } = supabase.storage
      .from(QR_BUCKET)
      .getPublicUrl(`qr-codes/${batchId}.png`)

    return data.publicUrl
  },

  // Store QR metadata
  async storeMetadata(batchId: string, metadata: { qr_content: string; qr_signature: string; storage_url: string }): Promise<void> {
    const qrData = {
      batch_id: batchId,
      qr_content: metadata.qr_content,
      qr_signature: metadata.qr_signature,
      storage_url: metadata.storage_url,
      generated_at: new Date().toISOString()
    }

    // Check if exists
    const { data: existing } = await supabase
      .from('qr_codes')
      .select('batch_id')
      .eq('batch_id', batchId)
      .single()

    if (existing) {
      await supabase.from('qr_codes').update(qrData).eq('batch_id', batchId)
    } else {
      await supabase.from('qr_codes').insert(qrData)
    }
  },

  // Get QR metadata
  async getMetadata(batchId: string): Promise<any | null> {
    const { data, error } = await supabase
      .from('qr_codes')
      .select('*')
      .eq('batch_id', batchId)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error('Error getting QR metadata:', error)
    }
    return data
  }
}

// ============================================
// BLOG MEDIA STORAGE
// ============================================

export const blogMediaService = {
  // Upload blog media
  async upload(farmerId: string, file: File): Promise<string> {
    const now = new Date()
    const safeName = file.name.replace(/\s/g, '_')
    const path = `blog/${farmerId}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${Date.now()}_${safeName}`

    const { error } = await supabase.storage
      .from(BLOG_MEDIA_BUCKET)
      .upload(path, file, {
        contentType: file.type || 'application/octet-stream'
      })

    if (error) throw new Error(`Failed to upload media: ${error.message}`)

    const { data } = supabase.storage
      .from(BLOG_MEDIA_BUCKET)
      .getPublicUrl(path)

    return data.publicUrl
  }
}

// ============================================
// FARMER BLOG POSTS
// ============================================

export const blogPostService = {
  // Get posts for a farmer
  async getByFarmer(farmerId: string, publicOnly: boolean = false): Promise<BlogPost[]> {
    let query = supabase
      .from('farmer_blog_posts')
      .select('*')
      .eq('farmer_id', farmerId)
      .order('created_at', { ascending: false })

    if (publicOnly) {
      query = query.eq('is_public', true)
    }

    const { data, error } = await query
    if (error) throw new Error(`Failed to get blog posts: ${error.message}`)
    return data || []
  },

  // Get public posts
  async getPublic(limit: number = 50): Promise<BlogPost[]> {
    const { data, error } = await supabase
      .from('farmer_blog_posts')
      .select('*')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw new Error(`Failed to get public posts: ${error.message}`)
    return data || []
  },

  // Create post
  async create(post: Omit<BlogPost, 'id' | 'created_at' | 'updated_at'>): Promise<BlogPost> {
    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from('farmer_blog_posts')
      .insert({ ...post, created_at: now, updated_at: now })
      .select()
      .single()

    if (error) throw new Error(`Failed to create blog post: ${error.message}`)
    return data
  },

  // Update post
  async update(farmerId: string, postId: string, updates: Partial<BlogPost>): Promise<BlogPost> {
    const { data, error } = await supabase
      .from('farmer_blog_posts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', postId)
      .eq('farmer_id', farmerId)
      .select()
      .single()

    if (error) throw new Error(`Failed to update blog post: ${error.message}`)
    return data
  },

  // Delete post
  async delete(farmerId: string, postId: string): Promise<void> {
    const { error } = await supabase
      .from('farmer_blog_posts')
      .delete()
      .eq('id', postId)
      .eq('farmer_id', farmerId)

    if (error) throw new Error(`Failed to delete blog post: ${error.message}`)
  }
}

// ============================================
// FARMER HISTORY
// ============================================

export const farmerHistoryService = {
  // Get farmer history
  async get(farmerId: string): Promise<FarmerHistory | null> {
    const { data, error } = await supabase
      .from('farmer_history')
      .select('*')
      .eq('farmer_id', farmerId)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error('Error getting farmer history:', error)
    }
    return data
  },

  // Upsert farmer history
  async upsert(farmerId: string, history: Partial<FarmerHistory>): Promise<FarmerHistory> {
    const payload = {
      farmer_id: farmerId,
      ...history,
      updated_at: new Date().toISOString()
    }

    // Check if exists
    const { data: existing } = await supabase
      .from('farmer_history')
      .select('farmer_id')
      .eq('farmer_id', farmerId)
      .single()

    if (existing) {
      const { data, error } = await supabase
        .from('farmer_history')
        .update(payload)
        .eq('farmer_id', farmerId)
        .select()
        .single()

      if (error) throw new Error(`Failed to update farmer history: ${error.message}`)
      return data
    } else {
      const { data, error } = await supabase
        .from('farmer_history')
        .insert(payload)
        .select()
        .single()

      if (error) throw new Error(`Failed to create farmer history: ${error.message}`)
      return data
    }
  },

  // Append timeline event
  async appendTimelineEvent(farmerId: string, event: { date: string; event: string; details?: string }): Promise<FarmerHistory> {
    const current = await this.get(farmerId)
    const timeline = current?.timeline || []
    timeline.push(event)

    return this.upsert(farmerId, { timeline })
  }
}

// ============================================
// SYSTEM STATS
// ============================================

export const statsService = {
  async getStats(): Promise<{
    total_products: number
    total_blockchain_transactions: number
    recent_products: number
    blockchain_network: string
    system_status: string
    database: string
    storage: string
  }> {
    const [totalProducts, totalTransactions, recentProducts] = await Promise.all([
      productService.getCount(),
      blockchainTransactionService.getCount(),
      productService.getRecentCount()
    ])

    return {
      total_products: totalProducts,
      total_blockchain_transactions: totalTransactions,
      recent_products: recentProducts,
      blockchain_network: 'VeChain TestNet',
      system_status: 'operational',
      database: 'Supabase PostgreSQL',
      storage: 'Supabase Storage'
    }
  }
}

// ============================================
// HEALTH CHECK
// ============================================

export const healthService = {
  async check(): Promise<{ status: string; database: string; storage: string; timestamp: string }> {
    try {
      // Test database
      await supabase.from('products').select('id').limit(1)
      
      // Test storage
      await supabase.storage.listBuckets()

      return {
        status: 'healthy',
        database: 'connected',
        storage: 'connected',
        timestamp: new Date().toISOString()
      }
    } catch (error: any) {
      return {
        status: 'unhealthy',
        database: 'error',
        storage: 'error',
        timestamp: new Date().toISOString()
      }
    }
  }
}

export default supabase
