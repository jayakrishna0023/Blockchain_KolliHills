import axios from 'axios'

const API_BASE_URL = 'http://localhost:8005'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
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
  processing_facility: string
  processing_date: string
  expiry_date: string
  weight: number
  price: number
  quality_grade: string
  organic_cert: string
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
  processingFacility: string
  processingDate: string
  expiryDate: string
  weight: number
  price: number
  qualityGrade: string
  organicCert: string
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

// API Functions
export const productAPI = {
  // Transform frontend form data to backend format
  transformFormData: (formData: ProductFormData): ProductCreate => {
    return {
      product_name: formData.productName,
      product_type: formData.productType,
      harvest_location: formData.farmLocation,
      harvest_date: formData.harvestDate,
      harvesting_method: formData.harvestingMethod,
      farm_name: formData.farmName,
      farmer_name: formData.farmerName,
      processing_facility: formData.processingFacility,
      processing_date: formData.processingDate,
      expiry_date: formData.expiryDate,
      weight: formData.weight,
      price: formData.price,
      quality_grade: formData.qualityGrade,
      organic_cert: formData.organicCert,
    }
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

export default api
