import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect, lazy, Suspense } from 'react'
import { authService } from './services/auth'
import ProtectedRoute from './components/ProtectedRoute'
import RouteProgress from './components/RouteProgress'

// PRODUCTION OPTIMIZED: Code splitting for faster initial load
// Public pages - Load immediately
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import ProductVerifyPage from './pages/ProductVerifyPage'
import AboutPage from './pages/AboutPage'

// Protected pages - Lazy load (only load when needed)
const RoleDashboard = lazy(() => import('./pages/RoleDashboard'))
const DataEntryPage = lazy(() => import('./pages/DataEntryPage'))
const AdminPanelPage = lazy(() => import('./pages/AdminPanelPage'))
const AdminProductsPage = lazy(() => import('./pages/AdminProductsPage'))
const AdminProductDetailPage = lazy(() => import('./pages/AdminProductDetailPage'))
const VeChainBlockVerifyPage = lazy(() => import('./pages/VeChainBlockVerifyPage'))
const AccessDeniedPage = lazy(() => import('./pages/AccessDeniedPage'))
const FarmerProfilePage = lazy(() => import('./pages/FarmerProfilePage'))
const FarmerYieldsPage = lazy(() => import('./pages/FarmerYieldsPage'))
const FarmerYieldsGalleryPage = lazy(() => import('./pages/FarmerYieldsGalleryPage'))
const FarmerBlogPage = lazy(() => import('./pages/FarmerBlogPage'))
const FarmerStoriesPage = lazy(() => import('./pages/FarmerStoriesPage'))
const FarmerBlogEditorPage = lazy(() => import('./pages/FarmerBlogEditorPage'))
const FarmerDataPage = lazy(() => import('./pages/FarmerDataPage'))
const FarmerDataEditorPage = lazy(() => import('./pages/FarmerDataEditorPage'))

// Loading component for suspense
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-slate-600 font-semibold text-lg">Loading...</p>
    </div>
  </div>
)

function App() {
  console.log('🚀 KOLLIHILLS Blockchain App initializing...')

  // Check authentication on mount
  useEffect(() => {
    const token = authService.getToken();
    const user = authService.getCurrentUser();
    
    if (token && user) {
      console.log('✅ User authenticated:', user.email, '| Role:', user.role);
    } else {
      console.log('⚠️ No active session - showing public landing page');
    }
  }, []);
  
  return (
    <Router>
      <div className="min-h-screen bg-white text-gray-900">
        <RouteProgress />
        <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/verify" element={<ProductVerifyPage />} />
          <Route path="/product-verify" element={<ProductVerifyPage />} />
          <Route path="/vechain/block/:blockId" element={<VeChainBlockVerifyPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/farmers/:farmerId" element={<FarmerProfilePage />} />
          <Route path="/farmers/:farmerId/yields" element={<FarmerYieldsPage />} />
          <Route path="/farmer-blog" element={<FarmerBlogPage />} />
          <Route 
            path="/farmer/blog/new" 
            element={
              <ProtectedRoute requiredRoles={["farmer"]}>
                <FarmerBlogEditorPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/farmer/blog/:id/edit" 
            element={
              <ProtectedRoute requiredRoles={["farmer"]}>
                <FarmerBlogEditorPage />
              </ProtectedRoute>
            } 
          />
          <Route path="/farmer-stories" element={<FarmerStoriesPage />} />
          <Route path="/yields-gallery" element={<FarmerYieldsGalleryPage />} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />
          {/* New Farmer Data routes */}
          <Route 
            path="/farmer-data" 
            element={
              <ProtectedRoute requiredRoles={["farmer"]}>
                <FarmerDataPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/farmer/data/new" 
            element={
              <ProtectedRoute requiredRoles={["farmer"]}>
                <FarmerDataEditorPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/farmer/data/:id/edit" 
            element={
              <ProtectedRoute requiredRoles={["farmer"]}>
                <FarmerDataEditorPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Protected Routes - Require Authentication */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <RoleDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/data-entry" 
            element={
              <ProtectedRoute requiredRoles={["farmer","admin"]}>
                <DataEntryPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requiredRoles={["farmer","admin"]}>
                <AdminPanelPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/products" 
            element={
              <ProtectedRoute requiredRoles={["farmer","admin"]}>
                <AdminProductsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/products/:batchId" 
            element={
              <ProtectedRoute requiredRoles={["admin"]}>
                <AdminProductDetailPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Catch all - redirect to landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
        
        {/* 🌟 Modern Toast Notifications */}
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.9), rgba(59, 130, 246, 0.9))',
              color: '#fff',
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.2)',
              backdropFilter: 'blur(20px)',
              fontWeight: '600',
              fontSize: '14px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
              zIndex: 9999,
            },
            success: {
              style: {
                background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.9), rgba(57, 255, 20, 0.9))',
                boxShadow: '0 0 30px rgba(0, 255, 136, 0.3)',
              },
            },
            error: {
              style: {
                background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.9), rgba(220, 38, 127, 0.9))',
                boxShadow: '0 0 30px rgba(239, 68, 68, 0.3)',
              },
            },
            loading: {
              style: {
                background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.9), rgba(255, 215, 0, 0.9))',
                boxShadow: '0 0 30px rgba(255, 107, 53, 0.3)',
              },
            },
          }}
        />
      </div>
    </Router>
  )
}

export default App
