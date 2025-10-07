import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import HomePage from './pages/HomePage'
import DataEntryPage from './pages/DataEntryPage'
import AdminPanelPage from './pages/AdminPanelPage'
import ProductVerifyPage from './pages/ProductVerifyPage'
import VeChainBlockVerifyPage from './pages/VeChainBlockVerifyPage'

function App() {
  console.log('🚀 KOLLIHILLS Blockchain App initializing...')
  
  return (
    <Router>
      <div className="min-h-screen bg-space-black relative overflow-hidden">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/data-entry" element={<DataEntryPage />} />
          <Route path="/admin" element={<AdminPanelPage />} />
          <Route path="/verify" element={<ProductVerifyPage />} />
          <Route path="/vechain/block/:blockId" element={<VeChainBlockVerifyPage />} />
        </Routes>
        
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
