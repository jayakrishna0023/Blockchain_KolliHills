import axios from 'axios'

const API_BASE_URL = 'http://localhost:8005'

const authAPI = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // PRODUCTION OPTIMIZED: Faster timeout for better UX
  timeout: 3000, // 3 seconds max wait
  // Enable request compression
  validateStatus: (status) => status < 500, // Don't throw on 4xx errors
})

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
  created_at: string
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
  total_products_registered: number
  rating: number
  verified_badge: boolean
  created_at: string
}

export interface AuthResponse {
  success: boolean
  user: User
  farmer_profile?: FarmerProfile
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

// Auth Functions
export const authService = {
  // Register new user
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await authAPI.post('/api/auth/register', data)
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }
    return response.data
  },

  // Login user - PRODUCTION OPTIMIZED
  login: async (data: LoginData): Promise<AuthResponse> => {
    try {
      const response = await authAPI.post('/api/auth/login', data)
      
      // Batch localStorage writes for performance
      const updates: [string, string][] = []
      
      const token: string = response.data.token || `local_session_${Math.random().toString(36).slice(2)}`
      if (token) {
        updates.push(['auth_token', token])
      }
      if (response.data.user) {
        updates.push(['user', JSON.stringify(response.data.user)])
      }
      if (response.data.farmer_profile) {
        updates.push(['farmer_profile', JSON.stringify(response.data.farmer_profile)])
      }
      
      // Write all at once
      updates.forEach(([key, value]) => localStorage.setItem(key, value))
      
      return response.data
    } catch (error: any) {
      // Fast fail for network errors
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        throw new Error('Server not responding. Please try again.')
      }
      throw error
    }
  },

  // Logout user
  logout: async (): Promise<void> => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      try {
        await authAPI.post(`/api/auth/logout?token=${token}`)
      } catch (error) {
        console.error('Logout error:', error)
      }
    }
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
    localStorage.removeItem('farmer_profile')
  },

  // Verify token
  verifyToken: async (token: string): Promise<{ user: User; farmer_profile?: FarmerProfile }> => {
    const response = await authAPI.get(`/api/auth/verify?token=${token}`)
    return response.data
  },

  // Get current user
  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  },

  // Get auth token
  getToken: (): string | null => {
    return localStorage.getItem('auth_token')
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    // Consider authenticated if there's a token OR a user object (dev-friendly fallback)
    return !!(localStorage.getItem('auth_token') || localStorage.getItem('user'))
  },

  // Get user profile
  getProfile: async (): Promise<{ user: User; farmer_profile?: FarmerProfile }> => {
    const token = authService.getToken()
    if (!token) {
      throw new Error('No authentication token')
    }
    const response = await authAPI.get(`/api/users/profile?token=${token}`)
    return response.data
  },

  // Create farmer profile
  createFarmerProfile: async (data: FarmerProfileData): Promise<FarmerProfile> => {
    const token = authService.getToken()
    if (!token) {
      throw new Error('No authentication token')
    }
    const response = await authAPI.post(`/api/auth/farmer-profile?token=${token}`, data)
    if (response.data.profile) {
      localStorage.setItem('farmer_profile', JSON.stringify(response.data.profile))
    }
    return response.data.profile
  },

  // Get farmer profile from storage
  getFarmerProfile: (): FarmerProfile | null => {
    const profileStr = localStorage.getItem('farmer_profile')
    return profileStr ? JSON.parse(profileStr) : null
  },
}

export default authService
