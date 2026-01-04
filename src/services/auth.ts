/**
 * 🏔️ KOLLIHILLS - Authentication Service
 * Direct browser authentication using Supabase (no Python server needed)
 */

import { supabase } from './supabase'

// Password salt - must match the one used in database
const PASSWORD_SALT = 'KOLLIHILLS_SECURE_SALT_2025_BLOCKCHAIN'

// Token expiry in days
const TOKEN_EXPIRY_DAYS = 7

// Types
export interface User {
  id: string
  email: string
  full_name: string
  role: 'consumer' | 'farmer' | 'admin' | 'distributor'
  phone?: string
  location?: string
  profile_image_url?: string
  is_verified: boolean
  created_at?: string
}

export interface FarmerProfile {
  id: string
  user_id: string
  farm_name: string
  farm_location: string
  farm_size_acres?: number
  tribal_community?: string
  certification_number?: string
  organic_certified: boolean
  specialization?: string[]
  years_of_experience?: number
  total_products_registered?: number
  rating?: number
  verified_badge?: boolean
  created_at?: string
}

export interface AuthResponse {
  success: boolean
  user: User
  farmer_profile?: FarmerProfile | null
  token: string
  expires_at: string
}

export interface RegisterData {
  email: string
  password: string
  full_name: string
  role?: 'consumer' | 'farmer' | 'admin' | 'distributor'
  phone?: string
  location?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface FarmerProfileData {
  farm_name: string
  farm_location: string
  tribal_community?: string
  farm_size_acres?: number
  organic_certified: boolean
  specialization?: string[]
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Hash password using SHA-256 with salt (matches Python implementation)
 */
async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`${password}${PASSWORD_SALT}`)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Generate secure session token
 */
function generateToken(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Calculate token expiry date
 */
function getExpiryDate(): string {
  const expiry = new Date()
  expiry.setDate(expiry.getDate() + TOKEN_EXPIRY_DAYS)
  return expiry.toISOString()
}

// ============================================
// AUTHENTICATION SERVICE
// ============================================

export const authService = {
  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    // Check if user already exists
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', data.email)
      .single()

    if (existing) {
      throw new Error('User with this email already exists')
    }

    // Hash password
    const passwordHash = await hashPassword(data.password)

    // Create user
    const { data: user, error: createError } = await supabase
      .from('users')
      .insert({
        email: data.email,
        password_hash: passwordHash,
        full_name: data.full_name,
        role: data.role || 'consumer',
        phone: data.phone || null,
        location: data.location || null,
        is_verified: false,
        is_active: true
      })
      .select()
      .single()

    if (createError || !user) {
      throw new Error(`Failed to create user: ${createError?.message}`)
    }

    // Create session
    const token = generateToken()
    const expiresAt = getExpiryDate()

    await supabase.from('user_sessions').insert({
      user_id: user.id,
      token: token,
      expires_at: expiresAt
    })

    // Store in localStorage
    localStorage.setItem('auth_token', token)
    localStorage.setItem('user', JSON.stringify({
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      location: user.location,
      is_verified: user.is_verified
    }))

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        phone: user.phone,
        location: user.location,
        is_verified: user.is_verified
      },
      token: token,
      expires_at: expiresAt
    }
  },

  /**
   * Login user and create session
   */
  async login(data: LoginData): Promise<AuthResponse> {
    console.log('🔑 Login attempt for:', data.email)
    
    // Find user by email
    const { data: user, error: findError } = await supabase
      .from('users')
      .select('*')
      .eq('email', data.email)
      .single()

    console.log('📦 User lookup result:', user ? 'Found' : 'Not found', findError?.message || '')

    if (findError || !user) {
      console.error('❌ Login failed: User not found or error:', findError?.message)
      throw new Error('Invalid email or password')
    }

    // Check if user is active
    if (!user.is_active) {
      console.error('❌ Login failed: Account deactivated')
      throw new Error('Account is deactivated')
    }

    // Verify password
    const passwordHash = await hashPassword(data.password)
    console.log('🔐 Password verification:', passwordHash === user.password_hash ? 'MATCH' : 'MISMATCH')
    
    if (user.password_hash !== passwordHash) {
      console.error('❌ Login failed: Password mismatch')
      console.log('Expected hash:', user.password_hash?.substring(0, 20) + '...')
      console.log('Got hash:', passwordHash.substring(0, 20) + '...')
      throw new Error('Invalid email or password')
    }

    console.log('✅ Password verified, creating session...')
    
    // Create new session
    const token = generateToken()
    const expiresAt = getExpiryDate()

    const { error: sessionError } = await supabase.from('user_sessions').insert({
      user_id: user.id,
      token: token,
      expires_at: expiresAt
    })

    if (sessionError) {
      console.warn('⚠️ Session creation skipped (RLS policy):', sessionError.message)
      // This is expected with anon key - RLS blocks INSERT
      // We'll use localStorage-only sessions
    } else {
      console.log('✅ Session saved to database')
    }

    // Try to update last login (may fail due to RLS)
    const { error: updateError } = await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', user.id)
    
    if (updateError) {
      console.warn('⚠️ Last login update skipped (RLS policy):', updateError.message)
    }

    // Get farmer profile if applicable
    let farmerProfile: FarmerProfile | null = null
    if (user.role === 'farmer') {
      const { data: profile } = await supabase
        .from('farmer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()
      farmerProfile = profile
    }

    // Store in localStorage
    localStorage.setItem('auth_token', token)
    localStorage.setItem('user', JSON.stringify({
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      location: user.location,
      profile_image_url: user.profile_image_url,
      is_verified: user.is_verified
    }))
    if (farmerProfile) {
      localStorage.setItem('farmer_profile', JSON.stringify(farmerProfile))
    }

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        phone: user.phone,
        location: user.location,
        profile_image_url: user.profile_image_url,
        is_verified: user.is_verified,
        created_at: user.created_at
      },
      farmer_profile: farmerProfile,
      token: token,
      expires_at: expiresAt
    }
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    const token = localStorage.getItem('auth_token')
    if (token) {
      try {
        await supabase.from('user_sessions').delete().eq('token', token)
      } catch (error) {
        console.error('Logout error:', error)
      }
    }
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
    localStorage.removeItem('farmer_profile')
  },

  /**
   * Verify session token
   */
  async verifyToken(token: string): Promise<{ user: User; farmer_profile?: FarmerProfile | null } | null> {
    const { data: session } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('token', token)
      .single()

    if (!session) return null

    // Check if expired
    if (new Date() > new Date(session.expires_at)) {
      await supabase.from('user_sessions').delete().eq('token', token)
      return null
    }

    // Get user
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user_id)
      .single()

    if (!user || !user.is_active) return null

    // Get farmer profile if applicable
    let farmerProfile: FarmerProfile | null = null
    if (user.role === 'farmer') {
      const { data: profile } = await supabase
        .from('farmer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()
      farmerProfile = profile
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        phone: user.phone,
        location: user.location,
        profile_image_url: user.profile_image_url,
        is_verified: user.is_verified
      },
      farmer_profile: farmerProfile
    }
  },

  /**
   * Get current user from localStorage
   */
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  },

  /**
   * Get auth token
   */
  getToken(): string | null {
    return localStorage.getItem('auth_token')
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!(localStorage.getItem('auth_token') || localStorage.getItem('user'))
  },

  /**
   * Get user profile (refreshes from database)
   */
  async getProfile(): Promise<{ user: User; farmer_profile?: FarmerProfile | null }> {
    const token = this.getToken()
    if (!token) throw new Error('No authentication token')

    const result = await this.verifyToken(token)
    if (!result) throw new Error('Invalid or expired token')

    return result
  },

  /**
   * Create farmer profile
   */
  async createFarmerProfile(data: FarmerProfileData): Promise<FarmerProfile> {
    const user = this.getCurrentUser()
    if (!user) throw new Error('Not authenticated')

    const { data: profile, error } = await supabase
      .from('farmer_profiles')
      .insert({
        user_id: user.id,
        full_name: user.full_name, // Required field from user data
        farm_name: data.farm_name,
        farm_location: data.farm_location,
        tribal_community: data.tribal_community || null,
        farm_size_acres: data.farm_size_acres || null,
        organic_certified: data.organic_certified,
        specialization: data.specialization || []
      })
      .select()
      .single()

    if (error || !profile) {
      throw new Error(`Failed to create farmer profile: ${error?.message}`)
    }

    localStorage.setItem('farmer_profile', JSON.stringify(profile))
    return profile
  },

  /**
   * Get farmer profile from storage
   */
  getFarmerProfile(): FarmerProfile | null {
    const profileStr = localStorage.getItem('farmer_profile')
    return profileStr ? JSON.parse(profileStr) : null
  }
}

export default authService
